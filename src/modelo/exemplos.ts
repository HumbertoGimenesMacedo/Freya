// Os exemplos de cada família: funções por trechos no intervalo da família.
// Os coeficientes exatos foram conferidos com o SymPy (Fourier, Legendre) e com o mpmath (Bessel);
// servem para os testes e para a nota do painel.
import { j1, serieBessel } from "./bessel.ts";
import type { Expansao, IdFamilia } from "./expansao.ts";
import { serieFourier } from "./fourier.ts";
import { legendreP, serieLegendre } from "./legendre.ts";
import type { Trecho } from "./quadratura.ts";

const PI = Math.PI;

interface Comum {
  readonly id: string;
  /** Nome na página, em português e em inglês. */
  readonly nome: string;
  readonly nomeEn: string;
  /** Desenho do ícone, num quadro de 28 × 16. */
  readonly icone: string;
  readonly trechos: readonly Trecho[];
}
export interface ExemploFourier extends Comum {
  readonly familia: "fourier";
  readonly exato: { readonly a0: number; readonly an: (n: number) => number; readonly bn: (n: number) => number };
}
export interface ExemploLegendre extends Comum {
  readonly familia: "legendre";
  /** c_n em função de n. */
  readonly exato: (n: number) => number;
}
export interface ExemploBessel extends Comum {
  readonly familia: "bessel";
  /** c_n em função de α_n. */
  readonly exato: (alfa: number) => number;
}
export type Exemplo = ExemploFourier | ExemploLegendre | ExemploBessel;

/** binom(2m, m) / 4^m, sem passar por números enormes. */
function meioBinomial(m: number): number {
  let r = 1;
  for (let i = 1; i <= m; i++) r *= (2 * i - 1) / (2 * i);
  return r;
}

export const EXEMPLOS: Readonly<Record<IdFamilia, readonly Exemplo[]>> = {
  fourier: [
    {
      familia: "fourier", id: "onda-quadrada", nome: "Onda quadrada", nomeEn: "Square wave", icone: "M2 12H8V4h6v8h6V4h6",
      trechos: [{ u: -PI, v: 0, f: () => -1 }, { u: 0, v: PI, f: () => 1 }],
      exato: { a0: 0, an: () => 0, bn: (n) => (2 * (1 - (-1) ** n)) / (n * PI) },
    },
    {
      familia: "fourier", id: "dente-de-serra", nome: "Dente de serra", nomeEn: "Sawtooth", icone: "M2 12L10 4v8l8-8v8l8-8",
      trechos: [{ u: -PI, v: PI, f: (x) => x }],
      exato: { a0: 0, an: () => 0, bn: (n) => (2 * (-1) ** (n + 1)) / n },
    },
    {
      familia: "fourier", id: "onda-triangular", nome: "Onda triangular", nomeEn: "Triangle wave", icone: "M2 12l6-8 6 8 6-8 6 8",
      trechos: [{ u: -PI, v: 0, f: (x) => -x }, { u: 0, v: PI, f: (x) => x }],
      exato: { a0: PI, an: (n) => (2 * ((-1) ** n - 1)) / (PI * n * n), bn: () => 0 },
    },
    {
      familia: "fourier", id: "pulso", nome: "Pulso", nomeEn: "Pulse", icone: "M2 12h9V4h6v8h9",
      trechos: [{ u: -PI, v: -PI / 4, f: () => 0 }, { u: -PI / 4, v: PI / 4, f: () => 1 }, { u: PI / 4, v: PI, f: () => 0 }],
      exato: { a0: 1 / 2, an: (n) => (2 * Math.sin((n * PI) / 4)) / (n * PI), bn: () => 0 },
    },
  ],
  legendre: [
    {
      familia: "legendre", id: "legendre-degrau", nome: "Degrau", nomeEn: "Step", icone: "M2 12h12V4h12",
      trechos: [{ u: -1, v: 0, f: () => -1 }, { u: 0, v: 1, f: () => 1 }],
      exato: (n) => { if (n % 2 === 0) return 0; const m = (n - 1) / 2; return ((-1) ** m * (4 * m + 3)) / (2 * m + 2) * meioBinomial(m); },
    },
    {
      familia: "legendre", id: "legendre-reta", nome: "Reta", nomeEn: "Line", icone: "M2 13L26 3",
      trechos: [{ u: -1, v: 1, f: (x) => x }],
      exato: (n) => (n === 1 ? 1 : 0),
    },
    {
      familia: "legendre", id: "legendre-modulo", nome: "Valor absoluto", nomeEn: "Absolute value", icone: "M2 3l12 10 12-10",
      trechos: [{ u: -1, v: 0, f: (x) => -x }, { u: 0, v: 1, f: (x) => x }],
      exato: (n) => { if (n === 0) return 1 / 2; if (n % 2) return 0; const m = n / 2; return ((-1) ** (m + 1) * (4 * m + 1)) / ((2 * m - 1) * (2 * m + 2)) * meioBinomial(m); },
    },
    {
      familia: "legendre", id: "legendre-pulso", nome: "Pulso", nomeEn: "Pulse", icone: "M2 12h9V4h6v8h9",
      trechos: [{ u: -1, v: -0.5, f: () => 0 }, { u: -0.5, v: 0.5, f: () => 1 }, { u: 0.5, v: 1, f: () => 0 }],
      exato: (n) => (n === 0 ? 1 / 2 : n % 2 ? 0 : legendreP(n + 1, 0.5) - legendreP(n - 1, 0.5)),
    },
  ],
  bessel: [
    {
      familia: "bessel", id: "bessel-constante", nome: "Constante", nomeEn: "Constant", icone: "M2 6h24",
      trechos: [{ u: 0, v: 1, f: () => 1 }],
      exato: (a) => 2 / (a * j1(a)),
    },
    {
      familia: "bessel", id: "bessel-parabola", nome: "Parábola", nomeEn: "Parabola", icone: "M2 4Q14 4 26 13",
      trechos: [{ u: 0, v: 1, f: (x) => 1 - x * x }],
      exato: (a) => 8 / (a ** 3 * j1(a)),
    },
    {
      familia: "bessel", id: "bessel-degrau", nome: "Degrau", nomeEn: "Step", icone: "M2 4h12v9h12",
      trechos: [{ u: 0, v: 0.5, f: () => 1 }, { u: 0.5, v: 1, f: () => 0 }],
      exato: (a) => j1(a / 2) / (a * j1(a) ** 2),
    },
    {
      familia: "bessel", id: "bessel-quadratica", nome: "Quadrática", nomeEn: "Quadratic", icone: "M2 13Q14 13 26 4",
      trechos: [{ u: 0, v: 1, f: (x) => x * x }],
      exato: (a) => (2 * (a * a - 4)) / (a ** 3 * j1(a)),
    },
  ],
};

const TODOS = Object.values(EXEMPLOS).flat();

/** Exemplo pelo identificador (o do endereço); sem correspondência, a onda quadrada. */
export const exemploPorId = (id: string): Exemplo => TODOS.find((e) => e.id === id) ?? EXEMPLOS.fourier[0];

/** A expansão do exemplo na sua família. */
export function expansaoDe(ex: Exemplo): Expansao {
  switch (ex.familia) {
    case "fourier": return serieFourier(ex.trechos);
    case "legendre": return serieLegendre(ex.trechos);
    case "bessel": return serieBessel(ex.trechos);
  }
}

/** Maior |coeficiente calculado − coeficiente exato| para os n da expansão. */
export function maiorDiferenca(exp: Expansao, ex: Exemplo): number {
  let d = 0;
  if (exp.familia === "fourier" && ex.familia === "fourier") {
    d = Math.abs(exp.a[0] - ex.exato.a0);
    for (let n = 1; n <= exp.nMax; n++) d = Math.max(d, Math.abs(exp.a[n] - ex.exato.an(n)), Math.abs(exp.b[n] - ex.exato.bn(n)));
  } else if (exp.familia === "legendre" && ex.familia === "legendre") {
    for (let n = 0; n <= exp.nMax; n++) d = Math.max(d, Math.abs(exp.c[n] - ex.exato(n)));
  } else if (exp.familia === "bessel" && ex.familia === "bessel") {
    for (let n = 1; n <= exp.nMax; n++) d = Math.max(d, Math.abs(exp.c[n] - ex.exato(exp.alfa[n])));
  } else throw new Error("Família da expansão diferente da do exemplo");
  return d;
}
