// As duas abas, guiadas pelo endereço: #amostragem abre a do teorema da amostragem; qualquer outro, o exemplo das
// séries com esse nome (sem nome, o primeiro). Assim o voltar do navegador e os endereços enviados levam à aba certa.
import type { Pagina } from "../visao/pagina";
import type { ControladorAmostragem } from "./amostragem";
import type { ControladorNotas } from "./notas";
import type { ControladorSeries } from "./series";

const AMOSTRAGEM = "amostragem";

export class ControladorAbas {
  private aba: "series" | "amostragem" | null = null;

  constructor(private readonly p: Pagina, private readonly series: ControladorSeries, private readonly amostragem: ControladorAmostragem, private readonly notas: ControladorNotas) {
    p.botaoAmostragem.addEventListener("click", () => { if (location.hash.slice(1) !== AMOSTRAGEM) location.hash = AMOSTRAGEM; });
    addEventListener("hashchange", () => this.segue(false));
    this.segue(true);
  }

  private segue(inicial: boolean): void {
    const id = decodeURIComponent(location.hash.slice(1)), aba = id === AMOSTRAGEM ? "amostragem" : "series";
    const trocou = aba !== this.aba;
    this.aba = aba;
    if (aba === "amostragem") {
      this.series.desativa();
      this.p.escreveAba(aba);
      this.amostragem.ativa();
    } else {
      this.amostragem.desativa();
      this.p.escreveAba(aba);
      this.series.ativa(id, inicial);
    }
    if (trocou) this.notas.trocouAba();
  }
}
