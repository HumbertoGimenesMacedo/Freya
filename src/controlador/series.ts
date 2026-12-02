// Controlador da aba das séries: recebe os gestos do usuário, muda o estado, pede ao modelo o que falta e manda a
// visão desenhar. Fora da aba, ele para e não desenha; a aba é aberta pelo endereço (controlador/abas.ts).
import { amostrar, type Amostra } from "../modelo/amostragem";
import { EXEMPLOS, exemploPorId, expansaoDe, maiorDiferenca, type Exemplo } from "../modelo/exemplos";
import { FAMILIAS, NMAX, type Expansao, type Familia, type IdFamilia } from "../modelo/expansao";
import type { Cena, Destaque, ModoEspectro, Periodos, Vista, Zoom } from "../visao/cena";
import type { Espectro } from "../visao/espectro";
import type { GraficoPrincipal } from "../visao/grafico";
import type { Painel } from "../visao/painel";
import { leCores, type Cores } from "../visao/tela";
import { aproxima, duracaoDoTermo, persegueDestaque, ritmo, suave } from "./animacao";
import { Gestos3D } from "./gestos3d";
import { amplia, desloca, mesmoZoom, persegueZoom, prende, SEM_ZOOM, semZoom, ZOOM_MAX } from "./zoom";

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

const CHAVE_GRADE = "freya:grade-3d";
/** Sem as linhas, a cascata fica mais limpa: elas só aparecem se o usuário pediu na última visita. */
function leGrade(): boolean {
  try { return localStorage.getItem(CHAVE_GRADE) === "sim"; } catch { return false; }
}
function guardaGrade(sim: boolean): void {
  try { localStorage.setItem(CHAVE_GRADE, sim ? "sim" : "nao"); } catch { /* sem armazenamento: vale só nesta visita */ }
}

export class ControladorSeries {
  private ativo = false;
  // o que o usuário escolheu
  private exemplo: Exemplo | null = null;
  private N = 7;
  private periodos: Periodos = 1;
  private tocando = false;
  private modo: ModoEspectro = { lado: "uni", grandeza: "modulo", escala: "log" };
  private mostraErro = false;
  /** Linhas do zero dos planos do 3D: a escolha (guardada para a próxima visita) e a opacidade, que a persegue. */
  private grade = leGrade();
  private alfaGrade = this.grade ? 1 : 0;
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
  /** Zoom da vista 3D: o pedido e o desenhado, que o persegue. */
  private zoomAlvo: Zoom = SEM_ZOOM;
  private zoom: Zoom = SEM_ZOOM;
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
    this.zoom = this.zoomAlvo = SEM_ZOOM;
    this.escreveZoom();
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
    p.grade3d.checked = this.grade;
    p.grade3d.addEventListener("change", () => { this.grade = p.grade3d.checked; guardaGrade(this.grade); this.pede(); });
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
   * gráfico gira cerca de 140°. A roda e a pinça ampliam, e Shift + arrastar ou dois dedos movem a cena ampliada
   * (controlador/gestos3d.ts). No teclado, as setas giram, Shift + setas movem, + e − ampliam e reduzem, 0 volta ao
   * enquadramento e Home, à cascata.
   */
  private ligaGiro(): void {
    const el = this.principal.tela.el;
    const gira = (daz: number, del: number, direto: boolean) => {
      this.azAlvo = limita(this.azAlvo + daz, 0, AZ_MAX);
      this.elAlvo = limita(this.elAlvo + del, 0, EL_MAX);
      if (direto) { this.az = this.azAlvo; this.el = this.elAlvo; this.sujo = true; }
      this.painel.escreveAngulo(null);
      this.pede();
    };
    new Gestos3D(el, () => this.principal.retangulo3D(), {
      ativa: () => this.ativo && this.vista === "3d",
      gira: (daz, del) => gira(daz, del, true),
      amplia: (fator, qx, qy, direto) => this.amplia(fator, qx, qy, direto),
      desloca: (du, dv) => this.mudaZoom(desloca(this.zoom, du, dv, this.principal.cobertura3D()), true),
      alterna: (qx, qy) => this.mudaZoom(semZoom(this.zoomAlvo) ? amplia(this.zoom, 2.5 / this.zoom.z, qx, qy, this.principal.cobertura3D()) : SEM_ZOOM, false),
      comeca: () => { this.arrastando = true; },
      solta: () => {
        this.arrastando = false;
        this.sujo = true;
        this.pede(); // sem zoom, o enquadramento caminha para o novo ângulo
      },
      avisa: () => this.painel.avisaZoom(),
    });
    this.painel.angulos.addEventListener("click", (ev) => {
      const a = (ev.target as Element).closest<HTMLElement>("button[data-angulo]")?.dataset.angulo;
      if (a === "cascata" || a === "lado") this.vaiAoAngulo(a);
    });
    this.painel.zoom.addEventListener("click", (ev) => {
      const z = (ev.target as Element).closest<HTMLElement>("button[data-zoom]")?.dataset.zoom;
      if (z === "mais") this.amplia(1.5, 0, 0, false);
      else if (z === "menos") this.amplia(1 / 1.5, 0, 0, false);
      else if (z === "tudo") this.mudaZoom(SEM_ZOOM, false);
    });
    el.addEventListener("keydown", (ev) => {
      if (this.vista !== "3d" || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const passos: Record<string, [number, number]> = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] };
      const d = passos[ev.key], teclas: Record<string, () => void> = {
        "+": () => this.amplia(1.25, 0, 0, false), "=": () => this.amplia(1.25, 0, 0, false),
        "-": () => this.amplia(0.8, 0, 0, false), "_": () => this.amplia(0.8, 0, 0, false),
        "0": () => this.mudaZoom(SEM_ZOOM, false), Home: () => this.vaiAoAngulo("cascata"),
      };
      if (d && ev.shiftKey) this.mudaZoom(desloca(this.zoomAlvo, -d[0] / 2, d[1] * 0.6, this.principal.cobertura3D()), false); // como arrastar com Shift
      else if (d) gira(d[0], d[1], false);
      else if (teclas[ev.key]) teclas[ev.key]();
      else return;
      ev.preventDefault();
    });
  }

  /**
   * Zoom por fator em torno do ponto (qx, qy) do retângulo. O ponto fica parado em relação ao que está desenhado
   * agora, e o fator se acumula sobre o pedido: vários giros rápidos da roda somam, sem o ponto escorregar.
   */
  private amplia(fator: number, qx: number, qy: number, direto: boolean): void {
    const z = Math.min(ZOOM_MAX, Math.max(1, (direto ? this.zoom.z : this.zoomAlvo.z) * fator));
    this.mudaZoom(amplia(this.zoom, z / this.zoom.z, qx, qy, this.principal.cobertura3D()), direto);
  }

  /** Pede um zoom; direto: desenha já (dedos e arraste), senão o desenho o persegue. */
  private mudaZoom(z: Zoom, direto: boolean): void {
    if (this.vista !== "3d") return;
    this.zoomAlvo = z;
    if (direto || poucoMovimento.matches) this.zoom = z;
    this.escreveZoom();
    this.sujo = true;
    this.pede();
  }

  private escreveZoom(): void {
    const z = this.zoomAlvo.z;
    this.painel.escreveZoom(!semZoom(this.zoomAlvo), z < ZOOM_MAX - 1e-6, !semZoom(this.zoom) || !semZoom(this.zoomAlvo));
  }

  /** Vai a um ângulo pronto, aos poucos; o zoom volta ao enquadramento, que acompanha o novo ângulo. */
  private vaiAoAngulo(a: Angulo): void {
    [this.azAlvo, this.elAlvo] = ANGULOS[a];
    this.painel.escreveAngulo(a);
    this.mudaZoom(SEM_ZOOM, false);
    this.pede();
  }

  private aplicaVista(v: Vista): void {
    if (v === this.vista) return;
    if (v === "2d") this.mudaZoom(SEM_ZOOM, false); // o zoom some junto com a rotação para o plano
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
      // com zoom, o enquadramento fica parado: girar ou mudar N não mexe na parte ampliada
      tresD: { p: this.p3, azimute: this.az, elevacao: this.el, congela: this.arrastando || !semZoom(this.zoomAlvo), zoom: this.zoom, grade: this.alfaGrade },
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
    // girar com zoom muda o contorno da caixa: o deslocamento se ajusta para ela não sair da vista
    if (!semZoom(this.zoom) || !semZoom(this.zoomAlvo)) {
      const k = this.principal.cobertura3D(), a = prende(this.zoomAlvo, k), b = prende(this.zoom, k);
      if (!mesmoZoom(a, this.zoomAlvo)) this.zoomAlvo = a;
      if (!mesmoZoom(b, this.zoom)) { this.zoom = b; this.sujo = true; }
    }
    // o zoom do 3D persegue o pedido (nos dedos e no arraste, ele já está lá)
    if (!mesmoZoom(this.zoom, this.zoomAlvo)) {
      this.zoom = persegueZoom(this.zoom, this.zoomAlvo, dt, reduz ? 0 : 0.08);
      if (mesmoZoom(this.zoom, this.zoomAlvo)) this.escreveZoom();
      this.sujo = vivo = true;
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
    // as linhas do zero dos planos aparecem e somem aos poucos
    const alvoGrade = this.grade ? 1 : 0;
    if (this.alfaGrade !== alvoGrade) { this.alfaGrade = aproxima(this.alfaGrade, alvoGrade, dt, reduz ? 0 : 0.1, 0.01); this.sujo = vivo = true; }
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
