// Leituras e controles da aba das séries: família, exemplos, N, norma do erro e modos do espectro.
import { NMAX, type Familia, type IdFamilia } from "../modelo/expansao";
import type { ModoEspectro, Vista } from "./cena";
import { idioma, tr, TEXTOS } from "./idioma";
import { cientificoTex, cientificoTexto, emLinha, junta, rotulo, texNum } from "./tex";

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error("Elemento inexistente: #" + id);
  return el as T;
};
const marca = (grupo: HTMLElement, atributo: string, valor: string) => {
  for (const b of grupo.querySelectorAll<HTMLElement>(`button[data-${atributo}]`)) b.setAttribute("aria-pressed", String(b.dataset[atributo] === valor));
};

export interface ItemExemplo { readonly id: string; readonly nome: string; readonly nomeEn: string; readonly icone: string }
/** O nome do exemplo na língua da página. */
export const nomeDe = (e: ItemExemplo): string => (idioma() === "en" ? e.nomeEn : e.nome);

export class Painel {
  readonly faixaN = $<HTMLInputElement>("n");
  readonly botaoTocar = $<HTMLButtonElement>("tocar");
  readonly familias = $<HTMLElement>("familias");
  readonly exemplos = $<HTMLElement>("exemplos");
  readonly periodos = $<HTMLElement>("periodos");
  readonly mostraErro = $<HTMLInputElement>("mostra-erro");
  readonly grade3d = $<HTMLInputElement>("grade-3d");
  readonly vista = $<HTMLElement>("vista");
  readonly angulos = $<HTMLElement>("angulos");
  readonly zoom = $<HTMLElement>("zoom");
  private readonly aviso = $<HTMLElement>("aviso-zoom");
  private tempoAviso = 0;
  readonly controlesEspectro = $<HTMLElement>("controles-espectro");
  readonly tela1 = $<HTMLElement>("tela1");
  readonly tela2 = $<HTMLElement>("tela2");
  private readonly elN = $<HTMLElement>("nval");
  private readonly elErro = $<HTMLElement>("erro-val");
  private readonly elsDif = [...document.querySelectorAll<HTMLElement>(".dif")];
  private readonly tituloEspectro = $<HTMLElement>("titulo-espectro");
  private readonly giro = $<HTMLElement>("giro");
  private readonly espectro = $<HTMLElement>("espectro");

  constructor() {
    $("marcas-n").innerHTML = [0, 10, 20, 30, 40, 50, 60]
      .map((n) => `<span style="left:calc(13px + (100% - 26px) * ${n / NMAX})">${emLinha(texNum(String(n)), 13)}</span>`)
      .join("");
  }

  /** Mostra o que é da família e esconde o resto; refaz os botões dos exemplos. */
  escreveFamilia(f: Familia, exemplos: readonly ItemExemplo[]): void {
    for (const el of document.querySelectorAll<HTMLElement>("[data-familia]")) el.hidden = el.dataset.familia !== f.id;
    for (const el of document.querySelectorAll<HTMLElement>("[data-so-periodica]")) el.hidden = !f.periodica;
    this.exemplos.innerHTML = exemplos
      .map((e) => `<button data-ex="${e.id}" aria-pressed="false"><svg class="ic" viewBox="0 0 28 16" aria-hidden="true"><path d="${e.icone}"/></svg><span></span></button>`)
      .join("");
    this.escreveNomes(f, exemplos);
  }

  /** Os nomes dos exemplos e o título do gráfico de baixo, na língua da página; os botões ficam onde estão. */
  escreveNomes(f: Familia, exemplos: readonly ItemExemplo[]): void {
    for (const e of exemplos) {
      const s = this.exemplos.querySelector(`button[data-ex="${e.id}"] > span`);
      if (s) s.textContent = nomeDe(e);
    }
    this.tituloEspectro.textContent = tr(f.id === "fourier" ? TEXTOS.espectro : TEXTOS.coeficientes);
  }

  /** Marca a família no topo (ao voltar da aba da amostragem, que desmarca todas). */
  marcaFamilia(id: IdFamilia): void {
    marca(this.familias, "fam", id);
  }

  /** Mostra as fórmulas do exemplo e a maior diferença entre os coeficientes calculados e os exatos. */
  escreveExemplo(id: string, maiorDiferenca: number): void {
    marca(this.exemplos, "ex", id);
    for (const el of document.querySelectorAll<HTMLElement>(".troca > [data-ex]")) el.classList.toggle("ativo", el.dataset.ex === id);
    const d = emLinha(cientificoTex(maiorDiferenca), 15.5);
    for (const el of this.elsDif) el.innerHTML = d;
  }

  /** Mostra N, a norma do erro na família e a posição do controle. */
  escreveN(N: number, erro: number, ex: ItemExemplo, familia: IdFamilia): void {
    this.elN.innerHTML = emLinha(junta([rotulo("preN"), texNum(String(N))]), 23);
    this.elErro.innerHTML = emLinha(junta([rotulo("preErro:" + familia), cientificoTex(erro)]), 17);
    this.elErro.setAttribute("aria-label", tr(TEXTOS.normaDoErro, { N, v: cientificoTexto(erro) }));
    this.faixaN.value = String(N);
    this.faixaN.style.setProperty("--f", String(N / NMAX));
    this.faixaN.setAttribute("aria-valuetext", `N = ${N}`);
    this.tela1.setAttribute("aria-label", tr(TEXTOS.graficoSerie, { ex: nomeDe(ex), N }));
  }

  escrevePeriodos(p: number): void {
    marca(this.periodos, "per", String(p));
  }

  /**
   * 2D ou 3D: no 3D o gráfico gira com o arraste e, com o foco, com as setas do teclado. Com a tela deitada, o
   * espectro se recolhe no 3D (recolhe), porque a parede das hastes o mostra e o gráfico principal precisa da altura.
   */
  escreveVista(v: Vista, recolhe: boolean): void {
    marca(this.vista, "vista", v);
    const tresD = v === "3d";
    this.giro.classList.toggle("aberto", tresD);
    this.giro.inert = !tresD;
    this.espectro.classList.toggle("recolhido", recolhe);
    this.espectro.inert = recolhe;
    this.tela1.classList.toggle("giratoria", tresD);
    if (tresD) this.tela1.tabIndex = 0;
    else this.tela1.removeAttribute("tabindex");
  }

  escreveModo(m: ModoEspectro, familia: IdFamilia): void {
    marca(this.controlesEspectro, "lado", m.lado);
    marca(this.controlesEspectro, "grandeza", m.grandeza);
    marca(this.controlesEspectro, "escala", m.escala);
    // na fase da série de Fourier a escala não se aplica
    const escala = this.controlesEspectro.querySelector<HTMLElement>("[data-grupo=escala]");
    const inativa = familia === "fourier" && m.grandeza === "fase";
    if (escala) { escala.toggleAttribute("data-inativo", inativa); for (const b of escala.querySelectorAll("button")) b.disabled = inativa; }
  }

  /**
   * Botões do zoom da vista 3D: sem zoom, não há o que reduzir nem enquadrar; no máximo, não há o que ampliar. Com a
   * cena ampliada, os rótulos ficam presos à tela, como as curvas.
   */
  escreveZoom(podeReduzir: boolean, podeAmpliar: boolean, ampliada: boolean): void {
    for (const b of this.zoom.querySelectorAll<HTMLButtonElement>("button[data-zoom]")) {
      const off = b.dataset.zoom === "mais" ? !podeAmpliar : !podeReduzir;
      if (b.disabled !== off) {
        if (off && document.activeElement === b) this.tela1.focus({ preventScroll: true }); // o foco não se perde
        b.disabled = off;
      }
    }
    this.tela1.classList.toggle("ampliada", ampliada);
  }

  /** Lembra, por um instante, que numa página que rola o zoom da roda pede Ctrl. */
  avisaZoom(): void {
    this.aviso.classList.add("visivel");
    clearTimeout(this.tempoAviso);
    this.tempoAviso = window.setTimeout(() => this.aviso.classList.remove("visivel"), 1600);
  }

  /** Ângulo pronto escolhido na vista 3D; null depois de girar à mão. */
  escreveAngulo(nome: string | null): void {
    marca(this.angulos, "angulo", nome ?? "");
  }

  tocando(sim: boolean): void {
    this.botaoTocar.setAttribute("aria-pressed", String(sim));
    this.botaoTocar.setAttribute("aria-label", tr(sim ? TEXTOS.pausar : TEXTOS.animar));
  }
}
