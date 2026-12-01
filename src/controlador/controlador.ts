// Controlador: recebe os gestos do usuário, muda o estado, pede ao modelo o que falta e manda a visão desenhar.
import { amostrar, type Amostra } from "../modelo/amostragem";
import { exemploPorId, type Exemplo } from "../modelo/exemplos";
import { maiorDiferenca, NMAX, serieFourier, type SerieFourier } from "../modelo/fourier";
import type { Cena, Periodos } from "../visao/cena";
import type { Espectro } from "../visao/espectro";
import type { GraficoPrincipal } from "../visao/grafico";
import type { Painel } from "../visao/painel";
import { leCores, type Cores } from "../visao/tela";
import { aproxima, duracaoDoTermo, ritmo, suave, termoAtual } from "./animacao";

const PI = Math.PI;
const DURACAO_TROCA = 520; // ms, troca de exemplo ou de períodos
const DESTAQUE = 1500; // ms que o termo recém-somado fica em laranja depois de uma mudança
const poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)");

interface Troca { t0: number; dur: number; p: number; fim: boolean }

export class Controlador {
  // o que o usuário escolheu
  private exemplo: Exemplo | null = null;
  private N = 7;
  private periodos: Periodos = 1;
  private tocando = false;
  // o que está desenhado, que persegue o escolhido
  private nu = 7;
  private xr = PI;
  private alfaTermo = 0;
  private trocaEx: (Troca & { amostra: Amostra; serie: SerieFourier }) | null = null;
  private trocaPer: (Troca & { de: number; para: number; deP: Periodos }) | null = null;
  private toque: { k: number; t0: number; dur: number } | null = null;
  // dados do modelo para o exemplo atual
  private serie!: SerieFourier;
  private amostra!: Amostra;
  private P = 0;
  private readonly series = new Map<string, SerieFourier>();
  // laço de desenho
  private cores: Cores = leCores();
  private ultimaMudanca = -Infinity;
  private tAnterior = 0;
  private pedido = 0;
  private sujo = true;
  private refaz = true;

  constructor(private readonly principal: GraficoPrincipal, private readonly espectro: Espectro, private readonly painel: Painel) {
    principal.tela.mede();
    espectro.tela.mede();
    this.P = this.pontosPorPeriodo();
    this.liga();
    this.aplicaExemplo(location.hash.slice(1), true);
  }

  /* ---------- gestos ---------- */
  private liga(): void {
    const p = this.painel;
    p.faixaN.addEventListener("input", () => { if (this.tocando) this.para(); this.mudaN(Number(p.faixaN.value)); });
    p.botaoTocar.addEventListener("click", () => this.alternaAnimacao());
    p.exemplos.addEventListener("click", (ev) => {
      const b = (ev.target as Element).closest<HTMLElement>("button[data-ex]");
      if (!b?.dataset.ex) return;
      if (location.hash.slice(1) !== b.dataset.ex) location.hash = b.dataset.ex; // o endereço guarda o exemplo
      else this.aplicaExemplo(b.dataset.ex);
    });
    addEventListener("hashchange", () => this.aplicaExemplo(location.hash.slice(1)));
    p.periodos.addEventListener("click", (ev) => {
      const b = (ev.target as Element).closest<HTMLElement>("button[data-per]");
      if (b) this.aplicaPeriodos(Number(b.dataset.per) === 3 ? 3 : 1);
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
  }

  private mudaN(n: number): void {
    n = Math.max(0, Math.min(NMAX, Math.round(n)));
    if (n === this.N) return;
    this.N = n;
    this.ultimaMudanca = performance.now();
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
    this.ultimaMudanca = performance.now();
    this.pede();
  }

  private aplicaExemplo(id: string, inicial = false): void {
    const ex = exemploPorId(id);
    if (ex === this.exemplo) return;
    const antes = this.exemplo ? { amostra: this.amostra, serie: this.serie } : null;
    this.exemplo = ex;
    this.serie = this.serieDe(ex);
    this.amostra = amostrar(ex.trechos, this.serie, this.P);
    const anima = antes && !inicial && !poucoMovimento.matches && antes.amostra.P === this.amostra.P;
    this.trocaEx = anima ? { ...antes, t0: performance.now(), dur: DURACAO_TROCA, p: 0, fim: false } : null;
    this.painel.escreveExemplo(ex.id, maiorDiferenca(this.serie, ex.exato));
    this.escreveN();
    this.refaz = this.sujo = true;
    if (inicial) this.desenha();
    else this.pede();
  }

  private aplicaPeriodos(p: Periodos): void {
    if (p === this.periodos) return;
    this.trocaPer = poucoMovimento.matches ? null : { de: this.xr, para: p * PI, deP: this.periodos, t0: performance.now(), dur: DURACAO_TROCA, p: 0, fim: false };
    this.periodos = p;
    if (!this.trocaPer) this.xr = p * PI;
    this.painel.escrevePeriodos(p);
    this.refaz = this.sujo = true;
    this.pede();
  }

  private mudouTamanho(): void {
    const m1 = this.principal.tela.mede(), m2 = this.espectro.tela.mede();
    if (!m1 && !m2) return;
    const p = this.pontosPorPeriodo();
    if (this.exemplo && Math.abs(p - this.P) > 0.15 * this.P) { // a malha acompanha a largura do gráfico
      this.P = p;
      this.amostra = amostrar(this.exemplo.trechos, this.serie, p);
      this.trocaEx = null;
    }
    this.redesenhaJa();
  }

  /* ---------- modelo ---------- */
  private serieDe(ex: Exemplo): SerieFourier {
    let s = this.series.get(ex.id);
    if (!s) { s = serieFourier(ex.trechos); this.series.set(ex.id, s); }
    return s;
  }

  /** Cerca de 1,25 ponto por pixel em um período, arredondado para múltiplo de 8. */
  private pontosPorPeriodo(): number {
    return 8 * Math.ceil(Math.min(1600, Math.max(256, 1.25 * this.principal.geometria().pw)) / 8);
  }

  /* ---------- desenho ---------- */
  private escreveN(): void {
    if (this.exemplo) this.painel.escreveN(this.N, this.serie.erro[this.N], this.exemplo.nome);
  }

  private pede(): void {
    if (!this.pedido) this.pedido = requestAnimationFrame(this.quadro);
  }

  private redesenhaJa(): void {
    this.refaz = this.sujo = true;
    this.desenha();
  }

  private cena(): Cena {
    return {
      amostra: this.amostra, serie: this.serie,
      anterior: this.trocaEx ? { amostra: this.trocaEx.amostra, serie: this.trocaEx.serie, p: this.trocaEx.p } : null,
      periodos: this.periodos, periodosAntes: this.trocaPer ? { periodos: this.trocaPer.deP, p: this.trocaPer.p } : null,
      xr: this.xr, nu: this.nu, termo: termoAtual(this.nu), alfaTermo: this.alfaTermo,
    };
  }

  private desenha(): void {
    if (!this.exemplo) return;
    const c = this.cena();
    this.principal.desenha(c, this.cores, this.refaz);
    this.espectro.desenha(c, this.cores, this.refaz);
    this.painel.opacidadeDoTermo(this.trocaEx ? 0 : this.alfaTermo);
    this.refaz = this.sujo = false;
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
    for (const m of [this.trocaEx, this.trocaPer]) {
      if (!m) continue;
      const s = (t - m.t0) / m.dur;
      m.p = suave(Math.min(1, s));
      m.fim = s >= 1;
      this.sujo = true;
      if (!m.fim) vivo = true;
    }
    if (this.trocaPer) this.xr = this.trocaPer.de + (this.trocaPer.para - this.trocaPer.de) * this.trocaPer.p;
    if (this.trocaEx?.fim) { this.trocaEx = null; this.refaz = true; }
    if (this.trocaPer?.fim) { this.xr = this.trocaPer.para; this.trocaPer = null; this.refaz = true; }
    // o termo em laranja aparece enquanto N muda e some pouco depois
    const recente = t - this.ultimaMudanca < DESTAQUE, tocandoJa = this.tocando && !!this.toque && t >= this.toque.t0;
    const mostra = termoAtual(this.nu) >= 1 && (tocandoJa || (!this.tocando && Math.abs(this.N - this.nu) < 1 && (this.nu !== this.N || recente)));
    const alvo = mostra ? 1 : 0;
    if (this.alfaTermo !== alvo) {
      this.alfaTermo = aproxima(this.alfaTermo, alvo, dt, reduz ? 0 : 0.16, 0.01);
      this.sujo = vivo = true;
    } else if (mostra && recente) vivo = true;
    if (this.sujo) this.desenha();
    if (vivo) this.pede();
  };
}
