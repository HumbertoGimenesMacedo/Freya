// O painel das fórmulas: o botão que o abre e fecha (ao lado dos gráficos na tela larga e deitada; numa gaveta nas
// outras, com o véu e o Esc para fechar), o sumário, que leva a cada seção e marca a que está à vista, e o destaque:
// com o mouse sobre um bloco de fórmula (ou um toque nele), os gráficos destacam o que a fórmula descreve. O destaque
// vai aos controladores das abas pelo evento "freya:destaque", com a chave do bloco (data-destaca) ou null.
import type { Pagina } from "../visao/pagina";

/** Na tela larga e deitada, as fórmulas ficam ao lado dos gráficos; nas outras, numa gaveta por cima da página. */
const telaLarga = matchMedia("(min-width: 1000px) and (min-height: 600px) and (orientation: landscape)");
const poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)");
const CHAVE = "freya:formulas";

/** Se as fórmulas estavam abertas ao lado dos gráficos na última visita; sem armazenamento, fechadas. */
function leAbertas(): boolean {
  try { return localStorage.getItem(CHAVE) === "abertas"; } catch { return false; }
}
function guardaAbertas(sim: boolean): void {
  try { localStorage.setItem(CHAVE, sim ? "abertas" : "fechadas"); } catch { /* sem armazenamento: fica só nesta visita */ }
}

export class ControladorNotas {
  private abertas = telaLarga.matches && leAbertas();
  private destaque: string | null = null;
  /** Seção escolhida no sumário: fica marcada até o usuário rolar por conta própria. */
  private escolhida: string | null = null;
  private alturaCabeca = 0;
  private pedido = 0;

  constructor(private readonly p: Pagina) {
    this.ligaAbertura();
    this.ligaSumario();
    this.ligaDestaque();
    this.aplica(false);
  }

  /** Ao trocar de aba, as fórmulas voltam ao começo e o destaque se apaga. */
  trocouAba(): void {
    this.destaca(null);
    this.escolhida = null;
    this.p.notasDentro.scrollTop = 0;
    this.espia();
  }

  /* ---------- abrir e fechar ---------- */
  private ligaAbertura(): void {
    const p = this.p;
    p.botaoNotas.addEventListener("click", () => { this.abertas = !this.abertas; this.aplica(true); });
    p.fechaNotas.addEventListener("click", () => this.fecha());
    p.veu.addEventListener("click", () => this.fecha());
    addEventListener("keydown", (ev) => {
      const perto = p.notas.contains(document.activeElement) || document.activeElement === p.botaoNotas;
      if (ev.key === "Escape" && this.abertas && (!telaLarga.matches || perto)) { ev.preventDefault(); this.fecha(); }
    });
    telaLarga.addEventListener("change", () => { this.abertas = telaLarga.matches && leAbertas(); this.aplica(false); }); // ao girar o tablet
  }

  private aplica(foco: boolean): void {
    const gaveta = !telaLarga.matches;
    this.p.escreveNotas(this.abertas, gaveta);
    if (!gaveta) guardaAbertas(this.abertas); // a gaveta sempre começa fechada
    if (!this.abertas) this.destaca(null);
    else this.espia();
    if (foco && gaveta && this.abertas) this.p.fechaNotas.focus({ preventScroll: true });
  }

  private fecha(): void {
    if (!this.abertas) return;
    // a gaveta devolve o foco ao botão que a abriu; o painel ao lado, só se o foco estava nele
    const volta = !telaLarga.matches || this.p.notas.contains(document.activeElement);
    this.abertas = false;
    this.aplica(false);
    if (volta) this.p.botaoNotas.focus({ preventScroll: true });
  }

  /* ---------- sumário ---------- */
  private ligaSumario(): void {
    const { sumario, notasDentro: caixa, cabecaNotas: cabeca } = this.p;
    sumario.addEventListener("click", (ev) => {
      const id = (ev.target as Element).closest<HTMLElement>("button[data-vai]")?.dataset.vai;
      const secao = id ? document.getElementById(id) : null;
      if (!id || !secao) return;
      this.escolhida = id;
      this.p.marcaSecao(id, true);
      const alvo = secao.getBoundingClientRect().top - caixa.getBoundingClientRect().top + caixa.scrollTop - this.alturaCabeca;
      caixa.scrollTo({ top: Math.max(0, alvo), behavior: poucoMovimento.matches ? "auto" : "smooth" });
    });
    // rolar à mão devolve o sumário ao que está à vista
    const solta = () => { this.escolhida = null; };
    caixa.addEventListener("wheel", solta, { passive: true });
    caixa.addEventListener("touchstart", (ev) => { if (!sumario.contains(ev.target as Node)) solta(); }, { passive: true });
    caixa.addEventListener("keydown", (ev) => { if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(ev.key)) solta(); });
    caixa.addEventListener("scroll", () => { if (!this.pedido) this.pedido = requestAnimationFrame(() => { this.pedido = 0; this.espia(); }); }, { passive: true });
    // as seções param logo abaixo da cabeça, que fica presa no alto
    new ResizeObserver(() => {
      this.alturaCabeca = cabeca.offsetHeight;
      caixa.style.setProperty("--altura-cabeca", this.alturaCabeca + 8 + "px");
    }).observe(cabeca);
    addEventListener("freya:idioma", () => this.espia());
  }

  /** Marca no sumário a última seção cujo título já passou da cabeça; no fim da rolagem, a última. */
  private espia(): void {
    const caixa = this.p.notasDentro;
    this.p.rolou(caixa.scrollTop > 2);
    if (this.escolhida) { this.p.marcaSecao(this.escolhida, true); return; }
    const secoes = this.p.secoes();
    if (!secoes.length) return;
    const linha = caixa.getBoundingClientRect().top + this.alturaCabeca + 40;
    let atual = secoes[0];
    for (const s of secoes) { if (s.getBoundingClientRect().top <= linha) atual = s; else break; }
    if (caixa.scrollTop > 2 && caixa.scrollTop + caixa.clientHeight >= caixa.scrollHeight - 4) atual = secoes[secoes.length - 1];
    this.p.marcaSecao(atual.id, true);
  }

  /* ---------- destaque ---------- */
  private ligaDestaque(): void {
    const caixa = this.p.notasDentro;
    const blocoDe = (alvo: EventTarget | null) => (alvo instanceof Element ? alvo.closest<HTMLElement>(".bloco[data-destaca]") : null);
    caixa.addEventListener("pointerover", (ev) => { if (ev.pointerType !== "touch") this.destaca(blocoDe(ev.target)?.dataset.destaca ?? null); });
    caixa.addEventListener("pointerleave", (ev) => { if (ev.pointerType !== "touch") this.destaca(null); });
    // no toque não há "passar por cima": um toque no bloco destaca, outro (ou um toque fora) apaga
    let tipo = "mouse";
    caixa.addEventListener("pointerdown", (ev) => { tipo = ev.pointerType; }, { passive: true });
    caixa.addEventListener("click", (ev) => {
      if (tipo !== "touch") return;
      const b = blocoDe(ev.target), qual = b?.dataset.destaca ?? null;
      const apaga = !b || qual === this.destaque;
      this.p.marcaBloco(apaga ? null : b);
      this.destaca(apaga ? null : qual);
    });
  }

  private destaca(qual: string | null): void {
    if (qual === null) this.p.marcaBloco(null);
    if (qual === this.destaque) return;
    this.destaque = qual;
    dispatchEvent(new CustomEvent<string | null>("freya:destaque", { detail: qual }));
  }
}
