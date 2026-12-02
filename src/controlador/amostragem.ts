// Controlador da aba da amostragem: a taxa f_s escolhida (na faixa, nos botões das taxas do resumo ou na
// varredura de 50 Hz a 5 Hz), o desenho que a persegue e o destaque que vem do painel das fórmulas.
import { frequenciaRecuperada, FS_MAX, FS_MIN, regime } from "../modelo/nyquist";
import type { Destaque } from "../visao/cena";
import type { EspectroAmostrado } from "../visao/espectro-amostrado";
import type { GraficoAmostras } from "../visao/grafico-amostras";
import type { PainelAmostragem } from "../visao/painel-amostragem";
import { leCores, type Cores } from "../visao/tela";
import { aproxima, persegueDestaque, suave } from "./animacao";

const DURACAO_TAXA = 650; // ms, de uma taxa à outra pelos botões
const VELOCIDADE = 3; // Hz por segundo na varredura
const poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)");

export class ControladorAmostragem {
  private ativo = false;
  private fs = 15; // a escolhida
  private mostrada = 15; // a desenhada, que persegue a escolhida nas trocas pelos botões
  private troca: { de: number; para: number; t0: number } | null = null;
  private varrendo = false;
  private alias = 1;
  private destaqueAlvo: string | null = null;
  private destaque: Destaque = { qual: null, p: 0 };
  private cores: Cores = leCores();
  private tAnterior = 0;
  private pedido = 0;
  private refaz = true;

  constructor(private readonly tempo: GraficoAmostras, private readonly espectro: EspectroAmostrado, private readonly painel: PainelAmostragem) {
    const p = painel;
    p.faixa.addEventListener("input", () => { this.para(); this.troca = null; this.mudaFs(Number(p.faixa.value), true); });
    p.taxas.addEventListener("click", (ev) => {
      const b = (ev.target as Element).closest<HTMLElement>("button[data-fs]");
      if (b) this.vaiPara(Number(b.dataset.fs));
    });
    p.botaoTocar.addEventListener("click", () => (this.varrendo ? this.para() : this.varre()));
    const obs = new ResizeObserver(() => {
      const m1 = this.tempo.tela.mede(), m2 = this.espectro.tela.mede();
      if (m1 || m2) this.redesenha();
    });
    obs.observe(p.tela1);
    obs.observe(p.tela2);
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { this.cores = leCores(); this.redesenha(); });
    addEventListener("freya:idioma", () => { p.escreveMarcas(); p.tocando(this.varrendo); this.escreve(); this.redesenha(); });
    addEventListener("freya:destaque", (ev) => { this.destaqueAlvo = (ev as CustomEvent<string | null>).detail; if (this.ativo) this.pede(); });
    this.alias = regime(this.fs) === "abaixo" ? 1 : 0;
    p.tocando(false);
  }

  ativa(): void {
    this.ativo = true;
    this.tempo.tela.mede();
    this.espectro.tela.mede();
    this.escreve();
    this.redesenha();
  }

  desativa(): void {
    this.ativo = false;
    this.para();
  }

  /* ---------- gestos ---------- */
  private mudaFs(fs: number, direto: boolean): void {
    this.fs = Math.max(FS_MIN, Math.min(FS_MAX, fs));
    if (direto) this.mostrada = this.fs;
    this.escreve();
    this.pede();
  }

  /** Vai a uma das taxas do resumo, aos poucos. */
  private vaiPara(fs: number): void {
    this.para();
    if (poucoMovimento.matches) { this.mudaFs(fs, true); return; }
    this.troca = { de: this.mostrada, para: fs, t0: performance.now() };
    this.mudaFs(fs, false);
  }

  /** Varre f_s para baixo, da taxa atual (ou de 50 Hz, se já está embaixo) até 5 Hz. */
  private varre(): void {
    this.troca = null;
    if (this.fs <= FS_MIN + 0.25) this.mudaFs(FS_MAX, true);
    this.varrendo = true;
    this.painel.tocando(true);
    this.tAnterior = performance.now();
    this.pede();
  }

  private para(): void {
    if (!this.varrendo) return;
    this.varrendo = false;
    this.painel.tocando(false);
    this.mudaFs(Math.round(this.fs * 2) / 2, true); // a faixa anda de meio em meio hertz
  }

  /* ---------- desenho ---------- */
  private escreve(): void {
    const fs = this.varrendo ? Math.round(this.fs * 10) / 10 : this.fs;
    this.painel.escreve(fs, regime(fs), frequenciaRecuperada(fs));
  }

  private pede(): void {
    if (this.ativo && !this.pedido) this.pedido = requestAnimationFrame(this.quadro);
  }

  private redesenha(): void {
    this.refaz = true;
    this.desenha();
  }

  private desenha(): void {
    if (!this.ativo) return;
    const c = { fs: this.mostrada, alias: this.alias, destaque: this.destaque };
    this.tempo.desenha(c, this.cores, this.refaz);
    this.espectro.desenha(c, this.cores);
    this.refaz = false;
  }

  private readonly quadro = (t: number): void => {
    this.pedido = 0;
    const dt = Math.min(0.05, Math.max(0, (t - this.tAnterior) / 1000)), reduz = poucoMovimento.matches;
    this.tAnterior = t;
    let vivo = false;
    if (this.varrendo) {
      const fs = Math.max(FS_MIN, this.fs - VELOCIDADE * dt);
      this.fs = this.mostrada = fs;
      this.escreve();
      if (fs <= FS_MIN) this.para();
      else vivo = true;
    } else if (this.troca) {
      const s = Math.min(1, (t - this.troca.t0) / DURACAO_TAXA);
      this.mostrada = this.troca.de + (this.troca.para - this.troca.de) * suave(s);
      if (s >= 1) { this.mostrada = this.troca.para; this.troca = null; } else vivo = true;
    }
    // a soma muda de cor aos poucos ao cruzar a taxa de Nyquist
    const alvo = regime(this.mostrada) === "abaixo" ? 1 : 0;
    if (this.alias !== alvo) { this.alias = aproxima(this.alias, alvo, dt, reduz ? 0 : 0.12, 0.01); vivo = true; }
    // o destaque do painel das fórmulas aparece e some aos poucos
    const d = persegueDestaque(this.destaque, this.destaqueAlvo, dt, reduz ? 0 : 0.08);
    if (d.qual !== this.destaque.qual || d.p !== this.destaque.p) { this.destaque = d; vivo = true; }
    this.desenha();
    if (vivo) this.pede();
  };
}
