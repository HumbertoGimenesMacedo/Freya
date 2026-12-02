import { describe, expect, it } from "vitest";
import { amostras, copias, frequenciaRecuperada, g, interpola, regime, sinc, W } from "../src/modelo/nyquist";

const PI = Math.PI;
const instantes = (k: number) => Float64Array.from({ length: k }, (_, i) => (0.5 * i) / (k - 1));
const maiorDistancia = (a: ArrayLike<number>, f: (t: number) => number, ts: ArrayLike<number>) => {
  let m = 0;
  for (let i = 0; i < ts.length; i++) m = Math.max(m, Math.abs(a[i] - f(ts[i])));
  return m;
};

describe("sinc normalizada", () => {
  it("vale 1 em 0, zero nos inteiros e 2/π em 1/2", () => {
    expect(sinc(0)).toBe(1);
    for (const n of [1, 2, -3]) expect(Math.abs(sinc(n))).toBeLessThan(1e-15);
    expect(sinc(0.5)).toBeCloseTo(2 / PI, 15);
  });
});

describe("amostras", () => {
  it("são g(nT_s) nos instantes nT_s do intervalo", () => {
    const a = amostras(40, 0, 0.5);
    expect(a).toHaveLength(21);
    expect(a[3]).toEqual({ n: 3, t: 3 / 40, v: g(3 / 40) });
    expect(a[20].t).toBeCloseTo(0.5, 15);
  });
});

describe("fórmula de interpolação", () => {
  const ts = instantes(401);

  it("devolve g(t) acima da taxa de Nyquist, com erro de milésimos; junto dela, perto de 1 %", () => {
    for (const fs of [25, 40, 50]) expect(maiorDistancia(interpola(fs, ts), g, ts)).toBeLessThan(2e-3);
    expect(maiorDistancia(interpola(20.5, ts), g, ts)).toBeLessThan(1e-2);
  });

  it("devolve as próprias amostras nos instantes nT_s", () => {
    const fs = 15, tn = Float64Array.from({ length: 8 }, (_, n) => n / fs), r = interpola(fs, tn);
    for (let n = 0; n < 8; n++) expect(r[n]).toBe(g(n / fs));
  });

  it("abaixo da taxa de Nyquist devolve o cosseno mais lento das cópias: com f_s = 3W/2, cos(2π·5t)", () => {
    expect(maiorDistancia(interpola(15, ts), (t) => Math.cos(2 * PI * 5 * t), ts)).toBeLessThan(2e-3);
    for (const fs of [5, 6, 8, 12, 17.5]) {
      const fr = frequenciaRecuperada(fs);
      expect(maiorDistancia(interpola(fs, ts), (t) => Math.cos(2 * PI * fr * t), ts)).toBeLessThan(5e-3);
    }
  });

  it("na taxa de Nyquist, com as amostras nos picos do cosseno, ainda devolve g(t)", () => {
    expect(maiorDistancia(interpola(2 * W, ts), g, ts)).toBeLessThan(1e-2);
  });
});

describe("frequência recuperada e regime", () => {
  it("é W acima de 2W e a da cópia mais perto da origem abaixo", () => {
    expect(frequenciaRecuperada(40)).toBe(10);
    expect(frequenciaRecuperada(25)).toBe(10);
    expect(frequenciaRecuperada(15)).toBe(5);
    expect(frequenciaRecuperada(12)).toBe(2);
    expect(frequenciaRecuperada(10)).toBe(0);
    for (let fs = 5; fs <= 50; fs += 0.5) expect(frequenciaRecuperada(fs)).toBeLessThanOrEqual(fs / 2 + 1e-12);
  });

  it("compara f_s com a taxa de Nyquist 2W", () => {
    expect(regime(40)).toBe("acima");
    expect(regime(20)).toBe("limite");
    expect(regime(15)).toBe("abaixo");
  });
});

describe("cópias do espectro", () => {
  it("são impulsos de peso 1/2 em ±W + nf_s, com G(f) em ±W", () => {
    const c = copias(40, 50);
    expect(c.map((i) => i.f)).toEqual([-50, -30, -10, 10, 30, 50]);
    expect(c.every((i) => i.peso === 0.5)).toBe(true);
    expect(c.filter((i) => i.original).map((i) => i.f)).toEqual([-10, 10]);
  });

  it("somam os pesos quando caem no mesmo lugar", () => {
    const c = copias(10, 50);
    expect(c.map((i) => i.f)).toEqual([-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50]);
    expect(c.every((i) => i.peso === 1)).toBe(true);
    const nyquist = copias(20, 30);
    expect(nyquist.find((i) => i.f === 10)).toEqual({ f: 10, peso: 1, original: true });
  });
});
