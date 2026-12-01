// O que as três famílias têm em comum: f é aproximada por somas parciais S_N de uma série
// numa base ortogonal, e o erro ‖f − S_N‖ sai da identidade de Parseval de cada família.

/** Maior N oferecido pelo programa. */
export const NMAX = 60;

export type IdFamilia = "fourier" | "legendre" | "bessel";

export interface Familia {
  readonly id: IdFamilia;
  readonly nome: string;
  /** Intervalo em que f é dada. */
  readonly a: number;
  readonly b: number;
  /** A série de Fourier estende f com período b − a; as outras ficam no intervalo. */
  readonly periodica: boolean;
  /** Primeiro índice da soma: S_N = Σ_{n=primeiro}^{N}. */
  readonly primeiro: 0 | 1;
}

export const FAMILIAS: Readonly<Record<IdFamilia, Familia>> = {
  fourier: { id: "fourier", nome: "Fourier", a: -Math.PI, b: Math.PI, periodica: true, primeiro: 0 },
  legendre: { id: "legendre", nome: "Fourier–Legendre", a: -1, b: 1, periodica: false, primeiro: 0 },
  bessel: { id: "bessel", nome: "Fourier–Bessel", a: 0, b: 1, periodica: false, primeiro: 1 },
};

interface Comum {
  readonly nMax: number;
  /** Tamanho de cada termo: A_n na de Fourier (A_0 = |a_0|/2), |c_n| nas outras; zero onde o termo não existe. */
  readonly amp: Float64Array;
  /** ‖f − S_N‖ na norma da família, para N = 0, ..., nMax. */
  readonly erro: Float64Array;
  /** ‖f‖² na norma da família. */
  readonly normaF2: number;
  readonly ampMax: number;
  /** S_N(x_i) para N = 0, ..., nMax, por somas acumuladas: S_N = S_{N−1} + (termo N). */
  somas(xs: Float64Array): Float32Array[];
}

export interface ExpansaoFourier extends Comum {
  readonly familia: "fourier";
  /** a_n e b_n, n = 0, ..., nMax (b_0 = 0). */
  readonly a: Float64Array;
  readonly b: Float64Array;
}
export interface ExpansaoLegendre extends Comum {
  readonly familia: "legendre";
  /** c_n, n = 0, ..., nMax. */
  readonly c: Float64Array;
}
export interface ExpansaoBessel extends Comum {
  readonly familia: "bessel";
  /** c_n, n = 1, ..., nMax (c_0 = 0, sem termo). */
  readonly c: Float64Array;
  /** α_n, o n-ésimo zero positivo de J_0 (α_0 = 0, sem uso). */
  readonly alfa: Float64Array;
}
export type Expansao = ExpansaoFourier | ExpansaoLegendre | ExpansaoBessel;

/** Erro de cada soma parcial pela identidade de Parseval: ‖f − S_N‖² = ‖f‖² − Σ_{n≤N} (energia do termo n). */
// A soma é compensada (Kahan): quando o erro fica pequeno, ‖f‖² e a soma quase se cancelam,
// e o arredondamento acumulado da soma passaria a pesar no resultado.
export function errosDeParseval(normaF2: number, energia: Float64Array): Float64Array {
  const erro = new Float64Array(energia.length);
  let s = 0, comp = 0;
  for (let n = 0; n < energia.length; n++) {
    const y = energia[n] - comp, t = s + y;
    comp = t - s - y;
    s = t;
    erro[n] = Math.sqrt(Math.max(0, normaF2 - s));
  }
  return erro;
}
