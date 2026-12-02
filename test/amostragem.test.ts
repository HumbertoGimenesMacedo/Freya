import { describe, expect, it } from "vitest";
import { amostrar, somaEm } from "../src/modelo/amostragem";
import { EXEMPLOS, expansaoDe } from "../src/modelo/exemplos";
import { FAMILIAS } from "../src/modelo/expansao";

const P = 256;
const casos = Object.values(EXEMPLOS).flat().map((e) => [`${FAMILIAS[e.familia].nome}: ${e.nome}`, e] as const);

describe.each(casos)("%s", (_nome, ex) => {
  const fam = FAMILIAS[ex.familia], exp = expansaoDe(ex), am = amostrar(ex.trechos, exp, fam, P);

  it("cobre três períodos na série de Fourier e só o intervalo nas outras", () => {
    const L = fam.b - fam.a;
    expect(am.M).toBe((fam.periodica ? 3 : 1) * P + 1);
    expect(am.xs[0]).toBeCloseTo(fam.periodica ? fam.a - L : fam.a, 12);
    expect(am.xs[am.M - 1]).toBeCloseTo(fam.periodica ? fam.b + L : fam.b, 12);
  });

  it("põe os pontos de quebra de f na malha", () => {
    for (const t of am.trechos) {
      expect(t.fy.length).toBe(t.iv - t.iu + 1);
      const k = (am.xs[t.iu] - am.x0) / am.h;
      expect(Math.abs(k - t.iu)).toBeLessThan(1e-9);
    }
  });

  it("interpola entre S_k e S_{k+1} quando ν é fracionário", () => {
    const saida = new Float32Array(am.M);
    somaEm(am, 7.25, saida, 0, am.M - 1);
    for (const i of [3, P / 2, P]) expect(saida[i]).toBeCloseTo(am.S[7][i] + 0.25 * (am.S[8][i] - am.S[7][i]), 6);
  });

  it("tem uma faixa vertical que contém f com folga", () => {
    for (const t of am.trechos) for (const y of t.fy) { expect(y).toBeGreaterThan(am.ylo); expect(y).toBeLessThan(am.yhi); }
  });

  it("tem uma faixa maior, que contém também o erro f(x) − S_N(x) para todo N", () => {
    expect(am.yloErro).toBeLessThanOrEqual(am.ylo);
    expect(am.yhiErro).toBeGreaterThanOrEqual(am.yhi);
    for (const s of am.S) for (const t of am.trechos) for (let i = t.iu; i <= t.iv; i++) {
      const e = t.fy[i - t.iu] - s[i];
      expect(e).toBeGreaterThan(am.yloErro);
      expect(e).toBeLessThan(am.yhiErro);
    }
  });
});

describe("amostrar", () => {
  it("recusa P que não seja múltiplo de 8", () => {
    const ex = EXEMPLOS.fourier[0];
    expect(() => amostrar(ex.trechos, expansaoDe(ex), FAMILIAS.fourier, 100)).toThrow();
  });
});
