// O que o controlador entrega aos gráficos a cada quadro.
import type { Amostra } from "../modelo/amostragem";
import type { Expansao, Familia } from "../modelo/expansao";

export type Periodos = 1 | 3;
export type Vista = "2d" | "3d";

/** Espectro da série de Fourier: unilateral ou bilateral, módulo ou fase. Nas outras famílias, só a escala conta. */
export interface ModoEspectro {
  readonly lado: "uni" | "bi";
  readonly grandeza: "modulo" | "fase";
  readonly escala: "lin" | "log";
}

export interface Cena {
  readonly familia: Familia;
  readonly amostra: Amostra;
  readonly expansao: Expansao;
  /** Durante a troca de exemplo (na mesma família): o exemplo anterior e o progresso p, de 0 a 1. */
  readonly anterior: { readonly amostra: Amostra; readonly expansao: Expansao; readonly p: number } | null;
  readonly periodos: Periodos;
  /** Durante a troca de períodos: os períodos anteriores e o progresso p. */
  readonly periodosAntes: { readonly periodos: Periodos; readonly p: number } | null;
  /** Janela do gráfico em x; muda aos poucos na troca de períodos. */
  readonly xlo: number;
  readonly xhi: number;
  /** N desenhado; fracionário enquanto um termo entra ou sai. */
  readonly nu: number;
  /** Termo destacado em laranja e a sua opacidade. */
  readonly termo: number;
  readonly alfaTermo: number;
  /** Opacidade da área entre f(x) e S_N(x): 1 com a caixa marcada, 0 sem ela. */
  readonly alfaErro: number;
  readonly modo: ModoEspectro;
  /** Vista 3D: p vai de 0 (gráfico plano) a 1 (3D); azimute e elevação da câmera, em radianos. */
  readonly tresD: { readonly p: number; readonly azimute: number; readonly elevacao: number };
}
