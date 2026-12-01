import { describe, expect, it } from "vitest";
import { bilateral, unilateral } from "../src/modelo/espectro";
import { EXEMPLOS } from "../src/modelo/exemplos";
import { serieFourier } from "../src/modelo/fourier";

const PI = Math.PI;
const serie = (i: number) => serieFourier(EXEMPLOS.fourier[i].trechos);

describe("espectro unilateral", () => {
  it("dá A_n = 4/(nπ) e φ_n = −π/2 na onda quadrada, e nada nos n pares", () => {
    const { A, fase } = unilateral(serie(0));
    expect(A[0]).toBe(0);
    for (let n = 1; n <= 60; n++) {
      if (n % 2) { expect(A[n]).toBeCloseTo(4 / (n * PI), 13); expect(fase[n]).toBeCloseTo(-PI / 2, 12); }
      else { expect(A[n]).toBe(0); expect(fase[n]).toBeNaN(); }
    }
  });

  it("dá fase ±π/2 alternada no dente de serra", () => {
    const { fase } = unilateral(serie(1));
    for (let n = 1; n <= 10; n++) expect(fase[n]).toBeCloseTo(n % 2 ? -PI / 2 : PI / 2, 12);
  });

  it("dá fase π (e não −π) nos termos negativos da onda triangular, e A_0 = π/2", () => {
    const { A, fase } = unilateral(serie(2));
    expect(A[0]).toBeCloseTo(PI / 2, 13);
    expect(fase[0]).toBe(0);
    for (let n = 1; n <= 59; n += 2) expect(fase[n]).toBe(PI);
  });

  it("reconstrói S_N(x) como Σ A_n cos(nx + φ_n)", () => {
    const s = serie(3), { A, fase } = unilateral(s);
    for (const x of [-2.5, -0.3, 0, 1.1, 3]) {
      let trig = s.a[0] / 2, polar = 0;
      for (let n = 1; n <= 30; n++) trig += s.a[n] * Math.cos(n * x) + s.b[n] * Math.sin(n * x);
      for (let n = 0; n <= 30; n++) if (A[n] > 0) polar += A[n] * Math.cos(n * x + fase[n]);
      expect(polar).toBeCloseTo(trig, 12);
    }
  });
});

describe("espectro bilateral", () => {
  it("tem |c_n| = A_n/2 simétrico e argumento ímpar", () => {
    const s = serie(1), N = s.nMax, u = unilateral(s), { modulo, arg } = bilateral(s);
    expect(modulo[N]).toBe(u.A[0]);
    for (let n = 1; n <= N; n++) {
      expect(modulo[N + n]).toBeCloseTo(u.A[n] / 2, 14);
      expect(modulo[N - n]).toBe(modulo[N + n]);
      expect(arg[N - n]).toBeCloseTo(-arg[N + n], 14);
    }
  });

  it("reconstrói S_N(x) como Σ c_n e^{inx} (parte real; a imaginária some)", () => {
    const s = serie(0), N = s.nMax, { modulo, arg } = bilateral(s);
    for (const x of [-1.9, 0.4, 2.2]) {
      let re = 0, im = 0, trig = s.a[0] / 2;
      for (let n = -20; n <= 20; n++) {
        const m = modulo[N + n];
        if (m > 0) { re += m * Math.cos(n * x + arg[N + n]); im += m * Math.sin(n * x + arg[N + n]); }
      }
      for (let n = 1; n <= 20; n++) trig += s.a[n] * Math.cos(n * x) + s.b[n] * Math.sin(n * x);
      expect(re).toBeCloseTo(trig, 12);
      expect(im).toBeCloseTo(0, 12);
    }
  });

  it("mantém argumento π para o conjugado de um real negativo", () => {
    const s = serie(2), N = s.nMax, { arg } = bilateral(s);
    expect(arg[N + 1]).toBe(PI);
    expect(arg[N - 1]).toBe(PI);
  });
});
