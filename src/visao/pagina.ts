// A página em volta das duas abas: qual delas está aberta, a chave do idioma e o painel das fórmulas, que abre ao
// lado dos gráficos ou como gaveta, com o sumário das seções.
const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error("Elemento inexistente: #" + id);
  return el as T;
};

export type Aba = "series" | "amostragem";

export class Pagina {
  readonly familias = $<HTMLElement>("familias");
  readonly botaoAmostragem = $<HTMLButtonElement>("botao-amostragem");
  readonly idioma = $<HTMLElement>("idioma");
  readonly botaoNotas = $<HTMLButtonElement>("botao-notas");
  readonly fechaNotas = $<HTMLButtonElement>("fecha-notas");
  readonly notas = $<HTMLElement>("notas");
  readonly notasDentro = $<HTMLElement>("notas-dentro");
  readonly cabecaNotas = $<HTMLElement>("cabeca-notas");
  readonly sumario = $<HTMLElement>("sumario");
  readonly veu = $<HTMLElement>("veu");
  private readonly app = $<HTMLElement>("app");
  private readonly fundo = [$<HTMLElement>("topo"), $<HTMLElement>("palco")];

  /** Mostra o que é da aba e esconde o resto: os exemplos ou as taxas no topo, o palco, as seções das fórmulas. */
  escreveAba(a: Aba): void {
    for (const el of document.querySelectorAll<HTMLElement>("[data-aba]:not(button)")) el.hidden = el.dataset.aba !== a;
    this.botaoAmostragem.setAttribute("aria-pressed", String(a === "amostragem"));
    if (a === "amostragem") for (const b of this.familias.querySelectorAll("button[data-fam]")) b.setAttribute("aria-pressed", "false");
  }

  /**
   * Abre ou fecha o painel das fórmulas: ao lado dos gráficos, como conteúdo complementar, ou, se gaveta, como diálogo
   * por cima da página, que fica inerte. O painel é um div, e não um aside, porque o aside não aceita o papel de diálogo.
   */
  escreveNotas(aberto: boolean, gaveta: boolean): void {
    this.app.classList.toggle("com-notas", aberto);
    this.botaoNotas.setAttribute("aria-expanded", String(aberto));
    this.notas.inert = !aberto;
    const modal = aberto && gaveta;
    for (const el of this.fundo) el.inert = modal;
    document.documentElement.classList.toggle("trava", modal);
    this.notas.setAttribute("role", gaveta ? "dialog" : "complementary");
    if (gaveta) this.notas.setAttribute("aria-modal", "true");
    else this.notas.removeAttribute("aria-modal");
  }

  /** As seções das fórmulas da aba aberta, na ordem da página. */
  secoes(): HTMLElement[] {
    return [...this.notasDentro.querySelectorAll<HTMLElement>(".secao")].filter((s) => s.offsetParent !== null);
  }

  /** Marca no sumário a seção à vista e rola a fileira de pastilhas até ela, se preciso. */
  marcaSecao(id: string | null, suave: boolean): void {
    let atual: HTMLElement | null = null;
    for (const b of this.sumario.querySelectorAll<HTMLElement>("button[data-vai]")) {
      const sim = b.dataset.vai === id && b.offsetParent !== null;
      if (sim) atual = b;
      if (sim) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    }
    if (!atual) return;
    const rs = this.sumario.getBoundingClientRect(), rb = atual.getBoundingClientRect(), comportamento = suave ? "smooth" : "auto";
    if (rb.left < rs.left + 12) this.sumario.scrollBy({ left: rb.left - rs.left - 24, behavior: comportamento });
    else if (rb.right > rs.right - 36) this.sumario.scrollBy({ left: rb.right - rs.right + 48, behavior: comportamento });
  }

  /** Um filete embaixo da cabeça das fórmulas quando o texto passa por baixo dela. */
  rolou(sim: boolean): void {
    this.cabecaNotas.classList.toggle("rolou", sim);
  }

  /** O bloco de fórmula destacado com o toque (no mouse, o destaque vem do :hover). */
  marcaBloco(bloco: HTMLElement | null): void {
    for (const b of this.notasDentro.querySelectorAll(".bloco.destacado")) if (b !== bloco) b.classList.remove("destacado");
    bloco?.classList.add("destacado");
  }

  /**
   * A página montada: sai o que valia só antes do programa rodar, as larguras reservadas (carregando) e, num endereço
   * de outra família ou da amostragem, o palco escondido (abrindo).
   */
  revela(): void {
    this.app.classList.remove("carregando", "abrindo");
  }

  /** Liga as transições da página depois do primeiro quadro, para que o estado inicial não seja animado. */
  soltaAnimacoes(): void {
    requestAnimationFrame(() => requestAnimationFrame(() => this.app.classList.remove("sem-animacao")));
  }
}
