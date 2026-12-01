// Leituras, controles e notas da página: família, exemplos, N, norma do erro, modos do espectro e fórmulas.
import { NMAX, type Familia, type IdFamilia } from "../modelo/expansao";
import type { ModoEspectro, Vista } from "./cena";
import { decimal, emLinha, junta, numeroTex, rotulo, texNum } from "./tex";

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error("Elemento inexistente: #" + id);
  return el as T;
};
const marca = (grupo: HTMLElement, atributo: string, valor: string) => {
  for (const b of grupo.querySelectorAll<HTMLElement>(`button[data-${atributo}]`)) b.setAttribute("aria-pressed", String(b.dataset[atributo] === valor));
};

export interface ItemExemplo { readonly id: string; readonly nome: string; readonly icone: string }

export class Painel {
  readonly faixaN = $<HTMLInputElement>("n");
  readonly botaoTocar = $<HTMLButtonElement>("tocar");
  readonly familias = $<HTMLElement>("familias");
  readonly exemplos = $<HTMLElement>("exemplos");
  readonly periodos = $<HTMLElement>("periodos");
  readonly mostraErro = $<HTMLInputElement>("mostra-erro");
  readonly vista = $<HTMLElement>("vista");
  readonly angulos = $<HTMLElement>("angulos");
  readonly controlesEspectro = $<HTMLElement>("controles-espectro");
  readonly tela1 = $<HTMLElement>("tela1");
  readonly tela2 = $<HTMLElement>("tela2");
  private readonly elN = $<HTMLElement>("nval");
  private readonly elErro = $<HTMLElement>("erro-val");
  private readonly elDif = $<HTMLElement>("dif");
  private readonly tituloEspectro = $<HTMLElement>("titulo-espectro");
  private readonly giro = $<HTMLElement>("giro");

  constructor() {
    $("marcas-n").innerHTML = [0, 10, 20, 30, 40, 50, 60]
      .map((n) => `<span style="left:calc(13px + (100% - 26px) * ${n / NMAX})">${emLinha(texNum(String(n)), 13)}</span>`)
      .join("");
  }

  /** Mostra o que é da família e esconde o resto; refaz os botões dos exemplos. */
  escreveFamilia(f: Familia, exemplos: readonly ItemExemplo[]): void {
    marca(this.familias, "fam", f.id);
    for (const el of document.querySelectorAll<HTMLElement>("[data-familia]")) el.hidden = el.dataset.familia !== f.id;
    for (const el of document.querySelectorAll<HTMLElement>("[data-so-periodica]")) el.hidden = !f.periodica;
    this.exemplos.innerHTML = exemplos
      .map((e) => `<button data-ex="${e.id}" aria-pressed="false"><svg class="ic" viewBox="0 0 28 16" aria-hidden="true"><path d="${e.icone}"/></svg><span>${e.nome}</span></button>`)
      .join("");
    this.tituloEspectro.textContent = f.id === "fourier" ? "Espectro" : "Coeficientes";
  }

  /** Mostra as fórmulas do exemplo e a maior diferença entre os coeficientes calculados e os exatos. */
  escreveExemplo(id: string, maiorDiferenca: number): void {
    marca(this.exemplos, "ex", id);
    for (const el of document.querySelectorAll<HTMLElement>(".troca > [data-ex]")) el.classList.toggle("ativo", el.dataset.ex === id);
    this.elDif.innerHTML = emLinha(numeroTex(maiorDiferenca), 15.5);
  }

  /** Mostra N, a norma do erro na família e a posição do controle. */
  escreveN(N: number, erro: number, nomeExemplo: string, familia: IdFamilia): void {
    this.elN.innerHTML = emLinha(junta([rotulo("preN"), texNum(String(N))]), 23);
    this.elErro.innerHTML = emLinha(junta([rotulo("preErro:" + familia), numeroTex(erro)]), 17);
    this.elErro.setAttribute("aria-label", `Norma do erro com N = ${N}: ${decimal(erro, 4)}`);
    this.faixaN.value = String(N);
    this.faixaN.style.setProperty("--f", String(N / NMAX));
    this.faixaN.setAttribute("aria-valuetext", `N = ${N}`);
    this.tela1.setAttribute("aria-label", `${nomeExemplo}: f(x) e a soma parcial com N = ${N}`);
  }

  escrevePeriodos(p: number): void {
    marca(this.periodos, "per", String(p));
  }

  /** 2D ou 3D: no 3D o gráfico gira com o arraste e, com o foco, com as setas do teclado. */
  escreveVista(v: Vista): void {
    marca(this.vista, "vista", v);
    const tresD = v === "3d";
    this.giro.classList.toggle("aberto", tresD);
    this.giro.inert = !tresD;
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

  /** Ângulo pronto escolhido na vista 3D; null depois de girar à mão. */
  escreveAngulo(nome: string | null): void {
    marca(this.angulos, "angulo", nome ?? "");
  }

  tocando(sim: boolean): void {
    this.botaoTocar.setAttribute("aria-pressed", String(sim));
    this.botaoTocar.setAttribute("aria-label", sim ? "Pausar" : "Animar a soma, um termo de cada vez");
  }

  opacidadeDoTermo(a: number): void {
    const op = a.toFixed(2);
    for (const el of document.querySelectorAll<HTMLElement>(".item.t")) if (el.style.opacity !== op) el.style.opacity = op;
  }
}
