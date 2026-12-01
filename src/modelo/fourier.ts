// Série trigonométrica de Fourier em (-π, π):
//   S_N(x) = a_0/2 + Σ_{n=1}^{N} (a_n cos(nx) + b_n sin(nx)),
//   a_n = (1/π) ∫ f(x) cos(nx) dx,   b_n = (1/π) ∫ f(x) sin(nx) dx.
import { integralPorTrechos, type Trecho } from "./quadratura";

/** Maior N oferecido pelo programa. */
export const NMAX = 60;

export interface SerieFourier {
  /** a_n e b_n para n = 0, ..., nMax (b_0 = 0). */
  readonly a: Float64Array;
  readonly b: Float64Array;
  /** amp_0 = |a_0|/2 e amp_n = √(a_n² + b_n²): o tamanho de cada termo. */
  readonly amp: Float64Array;
  /** ‖f − S_N‖ em L²(-π, π), para N = 0, ..., nMax. */
  readonly erro: Float64Array;
  /** ‖f‖² em L²(-π, π). */
  readonly normaF2: number;
  readonly ampMax: number;
}

/** Coeficientes por quadratura de Gauss em cada trecho; o erro sai da identidade de Parseval. */
export function serieFourier(trechos: readonly Trecho[], nMax = NMAX): SerieFourier {
  const a = new Float64Array(nMax + 1), b = new Float64Array(nMax + 1);
  for (let n = 0; n <= nMax; n++) {
    a[n] = integralPorTrechos(trechos, (x, fx) => fx * Math.cos(n * x)) / Math.PI;
    b[n] = n === 0 ? 0 : integralPorTrechos(trechos, (x, fx) => fx * Math.sin(n * x)) / Math.PI;
  }
  const normaF2 = integralPorTrechos(trechos, (_x, fx) => fx * fx);
  const amp = new Float64Array(nMax + 1), erro = new Float64Array(nMax + 1);
  amp[0] = Math.abs(a[0]) / 2;
  // ‖f − S_N‖² = ‖f‖² − π (a_0²/2 + Σ_{n=1}^{N} (a_n² + b_n²)), pela ortogonalidade da base
  let s = (a[0] * a[0]) / 2;
  for (let n = 0; n <= nMax; n++) {
    if (n > 0) {
      amp[n] = Math.hypot(a[n], b[n]);
      s += a[n] * a[n] + b[n] * b[n];
    }
    erro[n] = Math.sqrt(Math.max(0, normaF2 - Math.PI * s));
  }
  return { a, b, amp, erro, normaF2, ampMax: Math.max(...amp) };
}

/** Fórmulas fechadas dos coeficientes, quando se conhecem. */
export interface CoeficientesExatos {
  readonly a0: number;
  readonly an: (n: number) => number;
  readonly bn: (n: number) => number;
}

/** Maior |coeficiente calculado − coeficiente exato| para n = 0, ..., nMax. */
export function maiorDiferenca(serie: SerieFourier, exato: CoeficientesExatos): number {
  let d = Math.abs(serie.a[0] - exato.a0);
  for (let n = 1; n < serie.a.length; n++) d = Math.max(d, Math.abs(serie.a[n] - exato.an(n)), Math.abs(serie.b[n] - exato.bn(n)));
  return d;
}
