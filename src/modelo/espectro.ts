// Espectros da série de Fourier.
//   Unilateral:  S_N(x) = Σ_{n=0}^{N} A_n cos(nx + φ_n),  A_0 = |a_0|/2,  A_n = √(a_n² + b_n²),  φ_n = arg(a_n − i b_n).
//   Bilateral:   S_N(x) = Σ_{n=−N}^{N} c_n e^{inx},  c_0 = a_0/2,  c_n = (a_n − i b_n)/2,  c_{−n} = conj(c_n).
// A fase de um termo nulo não existe; fica NaN e não é desenhada.
import type { ExpansaoFourier } from "./expansao";

/** Abaixo desta fração do maior termo, o coeficiente conta como zero (resto de arredondamento). */
const TOL = 1e-12;

/** arg(x + iy) em (−π, π], com zero exato para as partes desprezíveis (para −π virar π). */
function arg(x: number, y: number, tol: number): number {
  const xx = Math.abs(x) < tol ? 0 : x, yy = Math.abs(y) < tol ? 0 : y;
  if (xx === 0 && yy === 0) return NaN;
  const t = Math.atan2(yy === 0 ? 0 : yy, xx); // yy === 0 dá +0, e atan2(+0, x < 0) = π
  return t;
}

export interface EspectroUnilateral { readonly A: Float64Array; readonly fase: Float64Array }

export function unilateral(e: ExpansaoFourier): EspectroUnilateral {
  const tol = TOL * e.ampMax, A = new Float64Array(e.nMax + 1), fase = new Float64Array(e.nMax + 1);
  for (let n = 0; n <= e.nMax; n++) {
    A[n] = e.amp[n] < tol ? 0 : e.amp[n];
    fase[n] = A[n] === 0 ? NaN : n === 0 ? (e.a[0] < 0 ? Math.PI : 0) : arg(e.a[n], -e.b[n], tol);
  }
  return { A, fase };
}

/** c_n para n = −nMax, ..., nMax, guardados na posição n + nMax. */
export interface EspectroBilateral { readonly modulo: Float64Array; readonly arg: Float64Array }

export function bilateral(e: ExpansaoFourier): EspectroBilateral {
  const { A, fase } = unilateral(e), N = e.nMax, modulo = new Float64Array(2 * N + 1), argumento = new Float64Array(2 * N + 1);
  modulo[N] = A[0];
  argumento[N] = fase[0];
  for (let n = 1; n <= N; n++) {
    modulo[N + n] = modulo[N - n] = A[n] / 2;
    argumento[N + n] = fase[n];
    argumento[N - n] = fase[n] === Math.PI ? Math.PI : -fase[n]; // conj de um real negativo continua com argumento π
  }
  return { modulo, arg: argumento };
}
