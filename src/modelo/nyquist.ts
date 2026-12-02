// Teorema da amostragem, na notação do resumo de Macedo, Oliveira e Gomes no XL CNMAC (2021). O sinal
// g(t) = cos(2πWt), limitado em banda por W, é amostrado com período T_s = 1/f_s, e a fórmula de interpolação
//   g(t) = Σ_n g(nT_s) sinc(t/T_s − n),   sinc(θ) = sen(πθ)/(πθ),
// devolve g(t) quando f_s > 2W, a taxa de Nyquist. Abaixo dela, as cópias G(f − nf_s) do espectro se sobrepõem
// (aliasing), e a mesma soma devolve um cosseno mais lento.

const PI = Math.PI;

/** Frequência de g(t), em Hz: a do exemplo do resumo, que é também o limite W da banda. */
export const W = 10;
/** Taxas de amostragem que a página oferece, em Hz. */
export const FS_MIN = 5, FS_MAX = 50;

export const g = (t: number): number => Math.cos(2 * PI * W * t);
export const sinc = (teta: number): number => (Math.abs(teta) < 1e-12 ? 1 : Math.sin(PI * teta) / (PI * teta));

/** Uma amostra g(nT_s), no instante t = nT_s. */
export interface Ponto { readonly n: number; readonly t: number; readonly v: number }

/** As amostras com nT_s em [t0, t1]. */
export function amostras(fs: number, t0: number, t1: number): Ponto[] {
  const out: Ponto[] = [];
  for (let n = Math.ceil(t0 * fs - 1e-9); n <= Math.floor(t1 * fs + 1e-9); n++) out.push({ n, t: n / fs, v: g(n / fs) });
  return out;
}

/** Amostras de cada lado dos instantes pedidos que entram na soma da interpolação. */
export const MARGEM = 400;

/**
 * A soma da fórmula de interpolação nos instantes ts. A soma infinita é cortada a MARGEM amostras de cada lado dos
 * instantes pedidos, o que deixa um erro de milésimos; só junto da taxa de Nyquist, onde a série converge devagar,
 * ele chega a perto de 1 %. Como sen(π(x − n)) = (−1)^n sen(πx), com x = t/T_s, cada instante custa um seno só.
 */
export function interpola(fs: number, ts: ArrayLike<number>, saida = new Float64Array(ts.length)): Float64Array {
  if (!ts.length) return saida;
  let tmin = Infinity, tmax = -Infinity;
  for (let i = 0; i < ts.length; i++) { tmin = Math.min(tmin, ts[i]); tmax = Math.max(tmax, ts[i]); }
  const n0 = Math.floor(tmin * fs) - MARGEM, n1 = Math.ceil(tmax * fs) + MARGEM, gn = new Float64Array(n1 - n0 + 1);
  for (let n = n0; n <= n1; n++) gn[n - n0] = (n % 2 === 0 ? 1 : -1) * g(n / fs); // (−1)^n g(nT_s)
  for (let i = 0; i < ts.length; i++) {
    const x = ts[i] * fs, m = Math.round(x);
    if (Math.abs(x - m) < 1e-9) { saida[i] = g(m / fs); continue; } // num instante de amostra, só ela conta
    let s = 0;
    for (let n = n0; n <= n1; n++) s += gn[n - n0] / (x - n);
    saida[i] = (Math.sin(PI * x) / PI) * s;
  }
  return saida;
}

/**
 * Frequência do cosseno que a interpolação devolve: W quando f_s > 2W; abaixo da taxa de Nyquist, a da cópia
 * G(f − nf_s) que cai em |f| ≤ f_s/2, isto é, |W − n f_s| com o n mais perto de W/f_s.
 */
export const frequenciaRecuperada = (fs: number): number => Math.abs(W - fs * Math.round(W / fs));

/** Acima, no limite ou abaixo da taxa de Nyquist 2W. */
export type Regime = "acima" | "limite" | "abaixo";
export function regime(fs: number): Regime {
  const d = fs - 2 * W;
  return Math.abs(d) < 1e-9 ? "limite" : d > 0 ? "acima" : "abaixo";
}

/** Um impulso de T_s G_δ(f) = Σ_n G(f − nf_s): posição, peso e se nele está o próprio G(f), a cópia n = 0. */
export interface Impulso { readonly f: number; readonly peso: number; readonly original: boolean }

/**
 * Os impulsos de T_s G_δ(f) em [−fmax, fmax]. Como G(f) = ½[δ(f − W) + δ(f + W)], cada cópia são dois impulsos de
 * peso ½, em ±W + nf_s; os que caem no mesmo lugar se somam.
 */
export function copias(fs: number, fmax: number): Impulso[] {
  const todos: { f: number; peso: number; original: boolean }[] = [];
  for (const sinal of [-1, 1]) {
    for (let n = Math.ceil((-fmax - sinal * W) / fs - 1e-9); n <= Math.floor((fmax - sinal * W) / fs + 1e-9); n++) {
      todos.push({ f: sinal * W + n * fs, peso: 0.5, original: n === 0 });
    }
  }
  todos.sort((a, b) => a.f - b.f);
  const out: { f: number; peso: number; original: boolean }[] = [];
  for (const i of todos) {
    const u = out[out.length - 1];
    if (u && Math.abs(u.f - i.f) < 1e-9) { u.peso += i.peso; u.original ||= i.original; } else out.push({ ...i });
  }
  return out;
}
