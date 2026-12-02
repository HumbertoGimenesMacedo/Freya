// O que os gráficos da aba da amostragem precisam para desenhar.
import type { Destaque } from "./cena";

export interface CenaAmostragem {
  /** Taxa de amostragem mostrada, em Hz (persegue a escolhida). */
  readonly fs: number;
  /** De 0 a 1: a soma da interpolação em azul (devolve g) ou em laranja (aliasing). */
  readonly alias: number;
  /** O bloco de fórmula sob o mouse: g, amostras, interpolacao, copias ou faixa. */
  readonly destaque: Destaque;
}
