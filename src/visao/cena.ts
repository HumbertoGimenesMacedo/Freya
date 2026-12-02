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
  /** Opacidade da curva do erro f(x) − S_N(x): 1 com a caixa da legenda marcada, 0 sem ela. */
  readonly alfaErro: number;
  readonly modo: ModoEspectro;
  /** Vista 3D: p vai de 0 (gráfico plano) a 1 (3D); azimute e elevação da câmera, em radianos; congela enquanto o usuário arrasta. */
  readonly tresD: { readonly p: number; readonly azimute: number; readonly elevacao: number; readonly congela: boolean };
  /** O que o bloco de fórmula sob o mouse descreve (f, soma, erro, espectro) e quanto já se destacou, de 0 a 1. */
  readonly destaque: Destaque;
}

export interface Destaque { readonly qual: string | null; readonly p: number }

/** Opacidade de um elemento do gráfico: inteira se é o destacado ou se nada está destacado; senão, cai a 30 %. */
export const opacidadeDe = (d: Destaque, ...chaves: string[]): number => (d.qual === null || chaves.includes(d.qual) ? 1 : 1 - 0.7 * d.p);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Faixa vertical da amostra; com e = 1, a que cabe também a curva do erro. */
export function faixaY(a: Amostra, e: number): readonly [number, number] {
  return [lerp(a.ylo, a.yloErro, e), lerp(a.yhi, a.yhiErro, e)];
}

/** Faixa vertical da cena: a da amostra, a caminho da do erro, e entre dois exemplos na troca. */
export function faixaDaCena(c: Cena): readonly [number, number] {
  const [lo, hi] = faixaY(c.amostra, c.alfaErro);
  if (!c.anterior) return [lo, hi];
  const [lo0, hi0] = faixaY(c.anterior.amostra, c.alfaErro);
  return [lerp(lo0, lo, c.anterior.p), lerp(hi0, hi, c.anterior.p)];
}
