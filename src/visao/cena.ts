// O que o controlador entrega aos gráficos a cada quadro.
import type { Amostra } from "../modelo/amostragem";
import type { SerieFourier } from "../modelo/fourier";

export type Periodos = 1 | 3;

export interface Cena {
  readonly amostra: Amostra;
  readonly serie: SerieFourier;
  /** Durante a troca de exemplo: o exemplo anterior e o progresso p, de 0 a 1. */
  readonly anterior: { readonly amostra: Amostra; readonly serie: SerieFourier; readonly p: number } | null;
  readonly periodos: Periodos;
  /** Durante a troca de períodos: os períodos anteriores e o progresso p. */
  readonly periodosAntes: { readonly periodos: Periodos; readonly p: number } | null;
  /** Meia largura da janela em x: π, 3π ou um valor intermediário durante a troca. */
  readonly xr: number;
  /** N desenhado; fracionário enquanto um termo entra ou sai. */
  readonly nu: number;
  /** Termo destacado em laranja e a sua opacidade. */
  readonly termo: number;
  readonly alfaTermo: number;
}
