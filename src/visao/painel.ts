// Leituras e notas da página: N, a norma do erro, o controle de N e as fórmulas do exemplo.
import { NMAX } from "../modelo/fourier";
import { decimal, emLinha, junta, numeroTex, rotulo, texNum } from "./tex";

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error("Elemento inexistente: #" + id);
  return el as T;
};

export class Painel {
  readonly faixaN = $<HTMLInputElement>("n");
  readonly botaoTocar = $<HTMLButtonElement>("tocar");
  readonly exemplos = $<HTMLElement>("exemplos");
  readonly periodos = $<HTMLElement>("periodos");
  readonly tela1 = $<HTMLElement>("tela1");
  readonly tela2 = $<HTMLElement>("tela2");
  private readonly elN = $<HTMLElement>("nval");
  private readonly elErro = $<HTMLElement>("erro-val");
  private readonly elDif = $<HTMLElement>("dif");
  private readonly legTermo = $<HTMLElement>("leg-termo");

  constructor(exemplos: readonly { id: string; nome: string; icone: string }[]) {
    this.exemplos.innerHTML = exemplos
      .map((e) => `<button data-ex="${e.id}" aria-pressed="false"><svg class="ic" viewBox="0 0 28 16" aria-hidden="true"><path d="${e.icone}"/></svg><span>${e.nome}</span></button>`)
      .join("");
    $("marcas-n").innerHTML = [0, 10, 20, 30, 40, 50, 60]
      .map((n) => `<span style="left:calc(13px + (100% - 26px) * ${n / NMAX})">${emLinha(texNum(String(n)), 13)}</span>`)
      .join("");
  }

  /** Mostra N, a norma do erro e a posição do controle. */
  escreveN(N: number, erro: number, nomeExemplo: string): void {
    this.elN.innerHTML = emLinha(junta([rotulo("preN"), texNum(String(N))]), 23);
    this.elErro.innerHTML = emLinha(junta([rotulo("preErro"), numeroTex(erro)]), 17);
    this.elErro.setAttribute("aria-label", `Norma do erro com N = ${N}: ${decimal(erro, 4)}`);
    this.faixaN.value = String(N);
    this.faixaN.style.setProperty("--f", String(N / NMAX));
    this.faixaN.setAttribute("aria-valuetext", `N = ${N}`);
    this.tela1.setAttribute("aria-label", `${nomeExemplo}: f(x) e a soma parcial com N = ${N}`);
  }

  /** Mostra as fórmulas do exemplo e a maior diferença entre os coeficientes calculados e os exatos. */
  escreveExemplo(id: string, maiorDiferenca: number): void {
    for (const b of this.exemplos.querySelectorAll<HTMLElement>("button")) b.setAttribute("aria-pressed", String(b.dataset.ex === id));
    for (const el of document.querySelectorAll<HTMLElement>(".troca > [data-ex]")) el.classList.toggle("ativo", el.dataset.ex === id);
    this.elDif.innerHTML = emLinha(numeroTex(maiorDiferenca), 15.5);
  }

  escrevePeriodos(p: number): void {
    for (const b of this.periodos.querySelectorAll<HTMLElement>("button")) b.setAttribute("aria-pressed", String(Number(b.dataset.per) === p));
  }

  tocando(sim: boolean): void {
    this.botaoTocar.setAttribute("aria-pressed", String(sim));
    this.botaoTocar.setAttribute("aria-label", sim ? "Pausar" : "Animar a soma, um termo de cada vez");
  }

  opacidadeDoTermo(a: number): void {
    const op = a.toFixed(2);
    if (this.legTermo.style.opacity !== op) this.legTermo.style.opacity = op;
  }
}
