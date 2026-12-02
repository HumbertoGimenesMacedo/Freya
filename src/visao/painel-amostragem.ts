// Leituras e controles da aba da amostragem: a faixa de f_s, a leitura, os botões das taxas do resumo, a relação
// com a taxa de Nyquist na legenda e a dica do espectro, que conta o que a soma da interpolação devolve.
import { FS_MAX, FS_MIN, type Regime } from "../modelo/nyquist";
import { idioma, tr, TEXTOS } from "./idioma";
import { decimal, emLinha, junta, rotulo, semZerosFinais, texNum } from "./tex";

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error("Elemento inexistente: #" + id);
  return el as T;
};
/** f_s com uma casa no máximo, no separador da página: 15, 14,5. */
const hz = (v: number) => semZerosFinais(decimal(v, 1));

export class PainelAmostragem {
  readonly faixa = $<HTMLInputElement>("fs");
  readonly botaoTocar = $<HTMLButtonElement>("tocar-fs");
  readonly taxas = $<HTMLElement>("taxas");
  readonly tela1 = $<HTMLElement>("tela-a1");
  readonly tela2 = $<HTMLElement>("tela-a2");
  private readonly leitura = $<HTMLElement>("fsval");
  private readonly relacao = $<HTMLElement>("relacao");
  private readonly dicas = $<HTMLElement>("dicas-a");
  private readonly legenda = $<HTMLElement>("item-reconstrucao").closest<HTMLElement>(".legenda")!;
  private escrito = ""; // o que já está escrito: na varredura, a leitura só muda a cada décimo de hertz

  constructor() {
    this.escreveMarcas();
  }

  /** Números embaixo da faixa de f_s, no separador da página. */
  escreveMarcas(): void {
    $("marcas-fs").innerHTML = [5, 10, 20, 30, 40, 50]
      .map((v) => `<span style="left:calc(13px + (100% - 26px) * ${(v - FS_MIN) / (FS_MAX - FS_MIN)})">${emLinha(texNum(String(v)), 13)}</span>`)
      .join("");
  }

  /** A taxa f_s, de que lado da taxa de Nyquist ela está e a frequência do cosseno que a interpolação devolve. */
  escreve(fs: number, r: Regime, fr: number): void {
    const chave = `${idioma()}|${hz(fs)}|${r}|${hz(fr)}`;
    if (chave === this.escrito) return;
    this.escrito = chave;
    this.leitura.innerHTML = emLinha(junta([rotulo("fs="), texNum(hz(fs)), rotulo("Hz")]), 23);
    this.faixa.value = String(fs);
    this.faixa.style.setProperty("--f", String((fs - FS_MIN) / (FS_MAX - FS_MIN)));
    this.faixa.setAttribute("aria-valuetext", `f_s = ${hz(fs)} Hz`);
    for (const el of this.relacao.querySelectorAll<HTMLElement>("[data-regime]")) el.hidden = el.dataset.regime !== r;
    for (const el of this.dicas.querySelectorAll<HTMLElement>("[data-regime]")) el.hidden = el.dataset.regime !== r;
    if (r === "abaixo") {
      const alias = fr < 1e-9 ? tr(TEXTOS.constanteUm) + emLinha(texNum("1"), 14.5) : emLinha(junta([rotulo("cos2pi"), texNum(hz(fr)), rotulo("t)")]), 14.5);
      for (const el of this.dicas.querySelectorAll<HTMLElement>(".alias")) el.innerHTML = alias;
    }
    this.legenda.classList.toggle("com-alias", r === "abaixo");
    for (const b of this.taxas.querySelectorAll<HTMLElement>("button[data-fs]")) b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.fs) - fs) < 1e-9));
    this.tela1.setAttribute("aria-label", tr(TEXTOS.graficoAmostras, { fs: hz(fs) }));
  }

  tocando(sim: boolean): void {
    this.botaoTocar.setAttribute("aria-pressed", String(sim));
    this.botaoTocar.setAttribute("aria-label", tr(sim ? TEXTOS.pausar : TEXTOS.varrer));
  }
}
