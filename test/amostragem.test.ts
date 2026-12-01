import { describe, expect, it } from "vitest";
import { amostrar, somaEm } from "../src/modelo/amostragem";
import { EXEMPLOS } from "../src/modelo/exemplos";
import { serieFourier } from "../src/modelo/fourier";

const P = 256;

describe.each(EXEMPLOS.map((e) => [e.nome, e] as const))("%s", (_nome, ex) => {
  const serie = serieFourier(ex.trechos), am = amostrar(ex.trechos, serie, P);

  it("tem as somas acumuladas iguais à soma direta", () => {
    for (const N of [0, 1, 13, 60]) {
      for (const i of [0, 37, P, (3 * P) / 2, 2 * P + 5, am.M - 1]) {
        let y = serie.a[0] / 2;
        for (let n = 1; n <= N; n++) y += serie.a[n] * Math.cos(n * am.xs[i]) + serie.b[n] * Math.sin(n * am.xs[i]);
        expect(Math.abs(am.S[N][i] - y)).toBeLessThan(2e-5);
      }
    }
  });

  it("põe os pontos de quebra de f na malha", () => {
    for (const t of am.trechos) {
      const fracU = (am.xs[t.iu] + 3 * Math.PI) / (2 * Math.PI) * P;
      expect(Math.abs(fracU - t.iu)).toBeLessThan(1e-9);
      expect(t.fy.length).toBe(t.iv - t.iu + 1);
    }
  });

  it("interpola entre S_k e S_{k+1} quando ν é fracionário", () => {
    const saida = new Float32Array(am.M);
    somaEm(am, 7.25, saida, 0, am.M - 1);
    for (const i of [3, P, 2 * P]) expect(saida[i]).toBeCloseTo(am.S[7][i] + 0.25 * (am.S[8][i] - am.S[7][i]), 6);
  });

  it("tem uma faixa vertical que contém f com folga", () => {
    for (const t of am.trechos) for (const y of t.fy) { expect(y).toBeGreaterThan(am.ylo); expect(y).toBeLessThan(am.yhi); }
  });
});

describe("amostrar", () => {
  it("recusa P que não seja múltiplo de 8", () => {
    const ex = EXEMPLOS[0];
    expect(() => amostrar(ex.trechos, serieFourier(ex.trechos), 100)).toThrow();
  });
});
