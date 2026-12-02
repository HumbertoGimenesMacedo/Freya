// Controlador da aba das séries: recebe os gestos do usuário, muda o estado, pede ao modelo o que falta e manda a
// visão desenhar. Fora da aba, ele para e não desenha; a aba é aberta pelo endereço (controlador/abas.ts).
import { amostrar, type Amostra } from "../modelo/amostragem";
import { EXEMPLOS, exemploPorId, expansaoDe, maiorDiferenca, type Exemplo } from "../modelo/exemplos";
import { FAMILIAS, NMAX, type Expansao, type Familia, type IdFamilia } from "../modelo/expansao";
import type { Cena, Destaque, ModoEspectro, Periodos, Vista } from "../visao/cena";
import type { Espectro } from "../visao/espectro";
import type { GraficoPrincipal } from "../visao/grafico";
import type { Painel } from "../visao/painel";
import { leCores, type Cores } from "../visao/tela";
import { aproxima, duracaoDoTermo, persegueDestaque, ritmo, suave } from "./animacao";

const PI = Math.PI;
const DURACAO_TROCA = 520; // ms, troca de exemplo ou de períodos
const DURACAO_VISTA = 750; // ms da rotação entre o gráfico plano e o 3D
/** Ângulos prontos da vista 3D (azimute e elevação, em radianos): em cascata, 24° e 24°; de lado, 90° e 0°. */
type Angulo = "cascata" | "lado";
const ANGULOS: Readonly<Record<Angulo, readonly [number, number]>> = { cascata: [0.42, 0.42], lado: [PI / 2, 0] };
const [AZ0, EL0] = ANGULOS.cascata;
/** A câmera fica à direita e acima: o azimute vai de 0 (de frente) a 90° (de lado), a elevação de 0 a cerca de 57°. */
const AZ_MAX = PI / 2, EL_MAX = 1;
const limita = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)");
/** Com a tela deitada falta altura: no 3D, o espectro se recolhe e o gráfico principal cresce. */
const deitada = matchMedia("(orientation: landscape)");

interface Troca { t0: number; dur: number; p: number; fim: boolean }

export class ControladorSeries {
  private ativo = false;
  // o que o usuário escolheu
  private exemplo: Exemplo | null = null;
  private N = 7;
  private periodos: Periodos = 1;
  private tocando = false;
  private modo: ModoEspectro = { lado: "uni", grandeza: "modulo", escala: "log" };
  private mostraErro = false;
  private vista: Vista = "2d";
  private azAlvo = AZ0;
  private elAlvo = EL0;
  // o que está desenhado, que persegue o escolhido
  private nu = 7;
  private xlo = -PI;
  private xhi = PI;
  private alfaErro = 0;
  private p3 = 0;
  private az = AZ0;
  private el = EL0;
  private trocaVista: (Troca & { de: number; para: number }) | null = null;
  private trocaEx: (Troca & { amostra: Amostra; expansao: Expansao }) | null = null;
  private trocaPer: (Troca & { de: [number, number]; para: [number, number]; deP: Periodos }) | null = null;
  private toque: { k: number; t0: number; dur: number } | null = null;
  private arrastando = false;
  /** O bloco de fórmula sob o mouse e o destaque desenhado, que o persegue. */
  private destaqueAlvo: string | null = null;
  private destaque: Destaque = { qual: null, p: 0 };
  // dados do modelo para o exemplo atual
  private familia: Familia = FAMILIAS.fourier;
  private expansao!: Expansao;
  private amostra!: Amostra;
  private P = 0;
  private readonly expansoes = new Map<string, Expansao>();
  // laço de desenho
  private cores: Cores = leCores();
  private tAnterior = 0;
  private pedido = 0;
  private sujo = true;
  private refaz = true;

  constructor(private readonly principal: GraficoPrincipal, private readonly espectro: Espectro, private readonly painel: Painel) {
    this.liga();
    this.painel.escreveModo(this.modo, this.familia.id);
    this.painel.tocando(false);
  }

  /** Abre a aba no exemplo id (sem nome conhecido, o primeiro); inicial: sem animar a chegada. */
  ativa(id: string, inicial = false): void {
    const chegou = !this.ativo;
    this.ativo = true;
    if (chegou) {
      this.painel.marcaFamilia(this.familia.id);
      const m1 = this.principal.tela.mede(), m2 = this.espectro.tela.mede();
      if (m1 || m2 || !this.P) this.P = this.pontosPorPeriodo();
      if (this.exemplo && this.amostra.P !== this.P) { this.amostra = amostrar(this.exemplo.trechos, this.expansao, this.familia, this.P); this.trocaEx = null; }
    }
    const antes = this.exemplo;
    this.aplicaExemplo(id, inicial || chegou);
    if (chegou && this.exemplo === antes) this.redesenhaJa(); // de volta ao mesmo exemplo
  }

  /** Sai da aba: a animação para, e nada mais se desenha até ela voltar. */
  desativa(): void {
    if (!this.ativo) return;
    if (this.tocando) this.para();
    this.ativo = false;
    this.trocaEx = this.trocaPer = this.trocaVista = null;
    this.p3 = this.vista === "3d" ? 1 : 0;
    [this.xlo, this.xhi] = this.janela();
    this.nu = this.N;
    this.alfaErro = this.mostraErro ? 1 : 0;
    this.az = this.azAlvo;
    this.el = this.elAlvo;
    this.destaque = { qual: null, p: 0 };
  }

  /* ---------- gestos ---------- */
  private liga(): void {
    const p = this.painel;
    const botao = (ev: Event, atributo: string) => (ev.target as Element).closest<HTMLElement>(`button[data-${atributo}]`)?.dataset[atributo];
    p.faixaN.addEventListener("input", () => { if (this.tocando) this.para(); this.mudaN(Number(p.faixaN.value)); });
    p.botaoTocar.addEventListener("click", () => this.alternaAnimacao());
    p.familias.addEventListener("click", (ev) => { const f = botao(ev, "fam"); if (f) this.aplicaFamilia(f as IdFamilia); });
    p.exemplos.addEventListener("click", (ev) => { const id = botao(ev, "ex"); if (id) this.vaiPara(id); });
    p.periodos.addEventListener("click", (ev) => { const per = botao(ev, "per"); if (per) this.aplicaPeriodos(per === "3" ? 3 : 1); });
    p.mostraErro.addEventListener("change", () => { this.mostraErro = p.mostraErro.checked; this.pede(); });
    p.vista.addEventListener("click", (ev) => { const v = botao(ev, "vista"); if (v === "2d" || v === "3d") this.aplicaVista(v); });
    this.ligaGiro();
    deitada.addEventListener("change", () => this.painel.escreveVista(this.vista, this.vista === "3d" && deitada.matches));
    p.controlesEspectro.addEventListener("click", (ev) => {
      const lado = botao(ev, "lado"), grandeza = botao(ev, "grandeza"), escala = botao(ev, "escala");
      const m = { ...this.modo };
      if (lado === "uni" || lado === "bi") m.lado = lado;
      if (grandeza === "modulo" || grandeza === "fase") m.grandeza = grandeza;
      if (escala === "lin" || escala === "log") m.escala = escala;
      this.modo = m;
      this.painel.escreveModo(m, this.familia.id);
      this.redesenhaJa();
    });
    // no espectro, tocar ou arrastar escolhe N
    const el = this.espectro.tela.el;
    let arrastando = false;
    el.addEventListener("pointerdown", (ev) => {
      if (ev.button > 0) return;
      arrastando = true;
      el.setPointerCapture(ev.pointerId);
      if (this.tocando) this.para();
      this.mudaN(this.espectro.nDoPonto(ev.clientX));
    });
    el.addEventListener("pointermove", (ev) => { if (arrastando) this.mudaN(this.espectro.nDoPonto(ev.clientX)); });
    for (const tipo of ["pointerup", "pointercancel"] as const) el.addEventListener(tipo, () => { arrastando = false; });
    // tamanho da tela e tema
    const obs = new ResizeObserver(() => this.mudouTamanho());
    obs.observe(this.principal.tela.el);
    obs.observe(el);
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { this.cores = leCores(); this.redesenhaJa(); });
    // a língua muda os nomes dos exemplos, os textos acessíveis e o separador decimal dos números
    addEventListener("freya:idioma", () => {
      this.painel.escreveNomes(this.familia, EXEMPLOS[this.familia.id]);
      if (this.exemplo) this.painel.escreveExemplo(this.exemplo.id, maiorDiferenca(this.expansao, this.exemplo));
      this.escreveN();
      this.painel.tocando(this.tocando);
      this.redesenhaJa();
    });
    addEventListener("freya:destaque", (ev) => { this.destaqueAlvo = (ev as CustomEvent<string | null>).detail; this.pede(); });
  }

  /**
   * Na vista 3D, arrastar no gráfico gira a cena como se ela estivesse na mão: para a direita, a frente vai para a
   * direita; para baixo, o topo vem para a frente. O giro acompanha o dedo sem atraso, e arrastar a largura do
   * gráfico gira cerca de 140°. As setas do teclado giram do mesmo jeito; Home volta à cascata.
   */
  private ligaGiro(): void {
    const el = this.principal.tela.el;
    let giro: { id: number; x: number; y: number } | null = null;
    const gira = (daz: number, del: number, direto: boolean) => {
      this.azAlvo = limita(this.azAlvo + daz, 0, AZ_MAX);
      this.elAlvo = limita(this.elAlvo + del, 0, EL_MAX);
      if (direto) { this.az = this.azAlvo; this.el = this.elAlvo; this.sujo = true; }
      this.painel.escreveAngulo(null);
      this.pede();
    };
    const solta = () => {
      if (!giro) return;
      giro = null;
      this.arrastando = false;
      this.sujo = true;
      this.pede(); // o enquadramento caminha para o novo ângulo
    };
    const volta = () => this.vaiAoAngulo("cascata");
    this.painel.angulos.addEventListener("click", (ev) => {
      const a = (ev.target as Element).closest<HTMLElement>("button[data-angulo]")?.dataset.angulo;
      if (a === "cascata" || a === "lado") this.vaiAoAngulo(a);
    });
    el.addEventListener("pointerdown", (ev) => {
      if (this.vista !== "3d" || ev.button > 0 || giro) return;
      giro = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
      this.arrastando = true;
      el.setPointerCapture(ev.pointerId);
    });
    el.addEventListener("pointermove", (ev) => {
      if (!giro || ev.pointerId !== giro.id) return;
      const g = this.principal.geometria();
      gira((-2.4 * (ev.clientX - giro.x)) / Math.max(g.pw, 240), (1.8 * (ev.clientY - giro.y)) / Math.max(g.ph, 200), true);
      giro.x = ev.clientX;
      giro.y = ev.clientY;
    });
    for (const tipo of ["pointerup", "pointercancel", "lostpointercapture"] as const) el.addEventListener(tipo, (ev) => { if (giro?.id === ev.pointerId) solta(); });
    el.addEventListener("keydown", (ev) => {
      if (this.vista !== "3d") return;
      const passos: Record<string, [number, number]> = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] };
      const d = passos[ev.key];
      if (d) { ev.preventDefault(); gira(d[0], d[1], false); } else if (ev.key === "Home") { ev.preventDefault(); volta(); }
    });
  }

  private vaiAoAngulo(a: Angulo): void {
    [this.azAlvo, this.elAlvo] = ANGULOS[a];
    this.painel.escreveAngulo(a);
    this.pede();
  }

  private aplicaVista(v: Vista): void {
    if (v === this.vista) return;
    this.vista = v;
    const para = v === "3d" ? 1 : 0;
    this.trocaVista = poucoMovimento.matches ? null : { de: this.p3, para, t0: performance.now(), dur: DURACAO_VISTA, p: 0, fim: false };
    if (!this.trocaVista) this.p3 = para;
    this.painel.escreveVista(v, v === "3d" && deitada.matches);
    this.refaz = this.sujo = true;
    this.pede();
  }

  /** O endereço guarda o exemplo; mudar o endereço aplica o exemplo. */
  private vaiPara(id: string): void {
    if (location.hash.slice(1) !== id) location.hash = id;
    else this.aplicaExemplo(id);
  }

  private mudaN(n: number): void {
    n = Math.max(0, Math.min(NMAX, Math.round(n)));
    if (n === this.N) return;
    this.N = n;
    this.escreveN();
    this.pede();
  }

  private alternaAnimacao(): void {
    if (this.tocando) { this.para(); return; }
    const t = performance.now();
    this.tocando = true;
    this.painel.tocando(true);
    if (this.N >= NMAX) { // recomeça do zero
      this.N = 0;
      this.escreveN();
      this.toque = { k: 1, t0: t + 500, dur: duracaoDoTermo(1) };
    } else {
      this.nu = this.N;
      this.toque = { k: this.N + 1, t0: t, dur: duracaoDoTermo(this.N + 1) };
    }
    this.pede();
  }

  private para(): void {
    this.tocando = false;
    this.toque = null;
    this.painel.tocando(false);
    this.pede();
  }

  /** Troca de família: vai para o exemplo na mesma posição da lista da nova família; da outra aba, volta ao último. */
  private aplicaFamilia(id: IdFamilia): void {
    if (!FAMILIAS[id]) return;
    if (FAMILIAS[id] === this.familia && this.exemplo) { if (!this.ativo) this.vaiPara(this.exemplo.id); return; }
    const posicao = this.exemplo ? Math.max(0, EXEMPLOS[this.familia.id].indexOf(this.exemplo)) : 0;
    const lista = EXEMPLOS[id];
    this.vaiPara(lista[Math.min(posicao, lista.length - 1)].id);
  }

  private aplicaExemplo(id: string, inicial = false): void {
    const ex = exemploPorId(id);
    if (ex === this.exemplo) return;
    const antes = this.exemplo ? { amostra: this.amostra, expansao: this.expansao } : null, mesmaFamilia = !!this.exemplo && this.exemplo.familia === ex.familia;
    this.exemplo = ex;
    if (!mesmaFamilia) this.entraNaFamilia(FAMILIAS[ex.familia]);
    this.expansao = this.expansaoDe(ex);
    this.amostra = amostrar(ex.trechos, this.expansao, this.familia, this.P);
    const anima = antes && mesmaFamilia && !inicial && !poucoMovimento.matches && antes.amostra.P === this.amostra.P;
    this.trocaEx = anima ? { ...antes, t0: performance.now(), dur: DURACAO_TROCA, p: 0, fim: false } : null;
    this.painel.escreveExemplo(ex.id, maiorDiferenca(this.expansao, ex));
    this.escreveN();
    this.refaz = this.sujo = true;
    if (inicial || !mesmaFamilia) this.desenha();
    else this.pede();
  }

  private entraNaFamilia(f: Familia): void {
    this.familia = f;
    this.trocaPer = null;
    [this.xlo, this.xhi] = this.janela();
    this.painel.escreveFamilia(f, EXEMPLOS[f.id]);
    this.painel.marcaFamilia(f.id);
    this.painel.escreveModo(this.modo, f.id);
  }

  /** Janela em x: um ou três períodos na série de Fourier; o intervalo nas outras. */
  private janela(periodos = this.periodos): [number, number] {
    const f = this.familia, L = f.b - f.a, m = (f.a + f.b) / 2;
    return f.periodica ? [m - (periodos * L) / 2, m + (periodos * L) / 2] : [f.a, f.b];
  }

  private aplicaPeriodos(p: Periodos): void {
    if (p === this.periodos) return;
    const de: [number, number] = [this.xlo, this.xhi], para = this.janela(p);
    this.trocaPer = poucoMovimento.matches || !this.familia.periodica ? null : { de, para, deP: this.periodos, t0: performance.now(), dur: DURACAO_TROCA, p: 0, fim: false };
    this.periodos = p;
    if (!this.trocaPer) [this.xlo, this.xhi] = para;
    this.painel.escrevePeriodos(p);
    this.refaz = this.sujo = true;
    this.pede();
  }

  private mudouTamanho(): void {
    if (!this.ativo) return; // escondida, a aba mede de novo quando volta
    const m1 = this.principal.tela.mede(), m2 = this.espectro.tela.mede();
    if (!m1 && !m2) return;
    const p = this.pontosPorPeriodo();
    if (this.exemplo && Math.abs(p - this.P) > 0.15 * this.P) { // a malha acompanha a largura do gráfico
      this.P = p;
      this.amostra = amostrar(this.exemplo.trechos, this.expansao, this.familia, p);
      this.trocaEx = null;
    }
    this.redesenhaJa();
  }

  /* ---------- modelo ---------- */
  private expansaoDe(ex: Exemplo): Expansao {
    let e = this.expansoes.get(ex.id);
    if (!e) { e = expansaoDe(ex); this.expansoes.set(ex.id, e); }
    return e;
  }

  /** Cerca de 1,25 ponto por pixel no intervalo da família, arredondado para múltiplo de 8. */
  private pontosPorPeriodo(): number {
    return 8 * Math.ceil(Math.min(1600, Math.max(256, 1.25 * this.principal.geometria().pw)) / 8);
  }

  /* ---------- desenho ---------- */
  private escreveN(): void {
    if (this.exemplo) this.painel.escreveN(this.N, this.expansao.erro[this.N], this.exemplo, this.familia.id);
  }

  private pede(): void {
    if (this.ativo && !this.pedido) this.pedido = requestAnimationFrame(this.quadro);
  }

  private redesenhaJa(): void {
    this.refaz = this.sujo = true;
    this.desenha();
  }

  private cena(): Cena {
    return {
      familia: this.familia, amostra: this.amostra, expansao: this.expansao,
      anterior: this.trocaEx ? { amostra: this.trocaEx.amostra, expansao: this.trocaEx.expansao, p: this.trocaEx.p } : null,
      periodos: this.periodos, periodosAntes: this.trocaPer ? { periodos: this.trocaPer.deP, p: this.trocaPer.p } : null,
      xlo: this.xlo, xhi: this.xhi, nu: this.nu, alfaErro: this.alfaErro, modo: this.modo,
      tresD: { p: this.p3, azimute: this.az, elevacao: this.el, congela: this.arrastando },
      destaque: this.destaque,
    };
  }

  /** Desenha os dois gráficos; devolve true se o principal ainda precisa de quadros (o 3D se enquadrando). */
  private desenha(): boolean {
    if (!this.ativo || !this.exemplo) return false;
    const c = this.cena();
    const mais = this.principal.desenha(c, this.cores, this.refaz);
    this.espectro.desenha(c, this.cores, this.refaz);
    this.refaz = this.sujo = false;
    if (mais) { this.sujo = true; this.pede(); }
    return mais;
  }

  private readonly quadro = (t: number): void => {
    this.pedido = 0;
    const dt = Math.min(0.05, Math.max(0, (t - this.tAnterior) / 1000)), reduz = poucoMovimento.matches;
    this.tAnterior = t;
    let vivo = false;
    const toque = this.toque;
    if (this.tocando && toque && t >= toque.t0) { // animação: cada termo entra aos poucos
      let s = (t - toque.t0) / (toque.dur * 1000);
      while (s >= 1) {
        if (toque.k >= NMAX) { this.para(); break; }
        toque.t0 += toque.dur * 1000;
        toque.k++;
        toque.dur = duracaoDoTermo(toque.k);
        s = (t - toque.t0) / (toque.dur * 1000);
      }
      if (this.tocando) {
        this.nu = toque.k - 1 + ritmo(s, toque.dur);
        if (this.N !== toque.k) { this.N = toque.k; this.escreveN(); }
      }
      this.sujo = vivo = true;
    } else if (this.nu !== this.N) { // o desenho persegue o N escolhido
      this.nu = aproxima(this.nu, this.N, dt, reduz ? 0 : 0.075, 0.002);
      this.sujo = vivo = true;
    } else if (this.tocando) vivo = true; // esperando a animação começar
    for (const m of [this.trocaEx, this.trocaPer, this.trocaVista]) {
      if (!m) continue;
      const s = (t - m.t0) / m.dur;
      m.p = suave(Math.min(1, s));
      m.fim = s >= 1;
      this.sujo = true;
      if (!m.fim) vivo = true;
    }
    if (this.trocaPer) {
      const { de, para, p } = this.trocaPer;
      this.xlo = de[0] + (para[0] - de[0]) * p;
      this.xhi = de[1] + (para[1] - de[1]) * p;
    }
    if (this.trocaVista) {
      const { de, para, p, fim } = this.trocaVista;
      this.p3 = fim ? para : de + (para - de) * p;
      if (fim) { this.trocaVista = null; this.refaz = true; }
    }
    // a câmera do 3D vai aos poucos até um ângulo pronto (no arraste, ela já está lá)
    if (this.az !== this.azAlvo || this.el !== this.elAlvo) {
      this.az = aproxima(this.az, this.azAlvo, dt, reduz ? 0 : 0.09, 0.0005);
      this.el = aproxima(this.el, this.elAlvo, dt, reduz ? 0 : 0.09, 0.0005);
      this.sujo = vivo = true;
    }
    if (this.trocaEx?.fim) { this.trocaEx = null; this.refaz = true; }
    if (this.trocaPer?.fim) { [this.xlo, this.xhi] = this.trocaPer.para; this.trocaPer = null; this.refaz = true; }
    // a curva do erro aparece e some aos poucos com a caixa da legenda
    const alvoErro = this.mostraErro ? 1 : 0;
    if (this.alfaErro !== alvoErro) {
      this.alfaErro = aproxima(this.alfaErro, alvoErro, dt, reduz ? 0 : 0.1, 0.01);
      this.refaz = this.sujo = vivo = true; // a faixa vertical muda, e os números do eixo com ela
    }
    // o destaque do painel das fórmulas aparece e some aos poucos
    const d = persegueDestaque(this.destaque, this.destaqueAlvo, dt, reduz ? 0 : 0.08);
    if (d.qual !== this.destaque.qual || d.p !== this.destaque.p) { this.destaque = d; this.sujo = vivo = true; }
    if (this.sujo && this.desenha()) vivo = true;
    if (vivo) this.pede();
  };
}
