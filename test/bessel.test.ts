import { describe, expect, it } from "vitest";
import { j0, j1, serieBessel, zerosJ0 } from "../src/modelo/bessel";
import { EXEMPLOS, maiorDiferenca } from "../src/modelo/exemplos";
import type { ExpansaoBessel } from "../src/modelo/expansao";
import { integralPorTrechos, type Trecho } from "../src/modelo/quadratura";

describe("zeros de J_0", () => {
  const z = zerosJ0(60);

  it("coincidem com os valores de referência (mpmath, 16 algarismos)", () => {
    expect(z[1]).toBeCloseTo(2.404825557695773, 13);
    expect(z[2]).toBeCloseTo(5.520078110286311, 13);
    expect(z[3]).toBeCloseTo(8.653727912911012, 13);
    expect(z[60]).toBeCloseTo(187.7108269600494, 11);
  });

  it("anulam J_0 e são crescentes", () => {
    for (let n = 1; n <= 60; n++) {
      expect(Math.abs(j0(z[n]))).toBeLessThan(1e-14);
      if (n > 1) expect(z[n]).toBeGreaterThan(z[n - 1]);
    }
  });

  it("dão funções J_0(α_n x) ortogonais com peso x, com norma² J_1(α_n)²/2", () => {
    const pedacos: Trecho[] = Array.from({ length: 8 }, (_, j) => ({ u: j / 8, v: (j + 1) / 8, f: () => 1 }));
    for (const [m, n] of [[1, 1], [1, 2], [7, 7], [7, 30], [60, 60], [59, 60]]) {
      const p = integralPorTrechos(pedacos, (x) => x * j0(z[m] * x) * j0(z[n] * x));
      expect(p).toBeCloseTo(m === n ? j1(z[n]) ** 2 / 2 : 0, 13);
    }
  });
});

// S_N(x) somado diretamente e o erro com peso x por quadratura, cada trecho dividido em 16 pedaços
const soma = (e: ExpansaoBessel, N: number, x: number) => { let s = 0; for (let n = 1; n <= N; n++) s += e.c[n] * j0(e.alfa[n] * x); return s; };
function erroDireto(trechos: readonly Trecho[], e: ExpansaoBessel, N: number): number {
  const pedacos = trechos.flatMap(({ u, v, f }) => Array.from({ length: 16 }, (_, j) => ({ u: u + ((v - u) * j) / 16, v: u + ((v - u) * (j + 1)) / 16, f })));
  return Math.sqrt(integralPorTrechos(pedacos, (x, fx) => x * (fx - soma(e, N, x)) ** 2));
}

describe.each(EXEMPLOS.bessel.map((e) => [e.nome, e] as const))("Fourier–Bessel: %s", (_nome, ex) => {
  const e = serieBessel(ex.trechos);

  it("tem coeficientes iguais às fórmulas exatas até n = 60", () => {
    expect(maiorDiferenca(e, ex)).toBeLessThan(1e-12);
  });

  it("tem o erro de Parseval igual ao erro calculado diretamente", () => {
    for (const N of [0, 1, 2, 7, 25, 60]) {
      const direto = erroDireto(ex.trechos, e, N);
      // erro relativo 1e-6, ou absoluto 1e-10 quando o erro é tão pequeno que ‖f‖² − Σ perde algarismos
      expect(Math.abs(e.erro[N] - direto)).toBeLessThan(1e-6 * direto + 1e-10);
    }
  });

  it("tem o erro decrescente em N e as somas acumuladas iguais à soma direta", () => {
    for (let N = 1; N <= 60; N++) expect(e.erro[N]).toBeLessThanOrEqual(e.erro[N - 1] + 1e-15);
    const xs = new Float64Array([0, 0.1, 0.5, 0.77, 1]), S = e.somas(xs);
    for (const N of [0, 1, 12, 60]) for (let i = 0; i < xs.length; i++) expect(S[N][i]).toBeCloseTo(soma(e, N, xs[i]), 5);
  });
});
