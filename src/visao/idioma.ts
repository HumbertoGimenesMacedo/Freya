// Idioma da página: português ou inglês. O texto fixo vem duas vezes no index.html, um em cada língua (atributo
// lang), e o CSS só mostra o da página; os rótulos acessíveis vêm de data-aria-pt e data-aria-en, e os textos que
// o programa escreve, daqui. O idioma inicial sai de um roteirinho no <head>, antes da primeira pintura.
import { defineSeparador } from "./tex";

export type Idioma = "pt" | "en";

/** Idioma que a página está mostrando agora. */
export function idioma(): Idioma {
  return /^en/i.test(document.documentElement.lang) ? "en" : "pt";
}

const TITULO: Readonly<Record<Idioma, string>> = { pt: "Freya: séries de Fourier", en: "Freya: Fourier series" };

/** Passa a página para o idioma i: atributo lang, separador decimal, rótulos acessíveis, dicas e título. */
export function aplicaIdioma(i: Idioma): void {
  document.documentElement.lang = i === "pt" ? "pt-BR" : "en";
  defineSeparador(i === "pt" ? "," : ".");
  for (const el of document.querySelectorAll<HTMLElement>("[data-aria-pt]")) {
    const r = el.dataset[i === "pt" ? "ariaPt" : "ariaEn"];
    if (r) el.setAttribute("aria-label", r);
  }
  for (const el of document.querySelectorAll<HTMLElement>("[data-title-pt]")) {
    const r = el.dataset[i === "pt" ? "titlePt" : "titleEn"];
    if (r) el.title = r;
  }
  document.title = TITULO[i];
}

/** Texto nas duas línguas. */
export type Texto = Readonly<Record<Idioma, string>>;

/** Os textos que o programa escreve na página. */
export const TEXTOS = {
  espectro: { pt: "Espectro", en: "Spectrum" },
  coeficientes: { pt: "Coeficientes", en: "Coefficients" },
  animar: { pt: "Animar a soma, um termo de cada vez", en: "Animate the sum, one term at a time" },
  pausar: { pt: "Pausar", en: "Pause" },
  normaDoErro: { pt: "Norma do erro com N = {N}: {v}", en: "Norm of the error with N = {N}: {v}" },
  graficoSerie: { pt: "{ex}: f(x) e a soma parcial com N = {N}", en: "{ex}: f(x) and the partial sum with N = {N}" },
  varrer: { pt: "Varrer f_s de 50 Hz a 5 Hz", en: "Sweep f_s from 50 Hz down to 5 Hz" },
  graficoAmostras: { pt: "Cosseno de 10 Hz amostrado com f_s = {fs} Hz", en: "10 Hz cosine sampled at f_s = {fs} Hz" },
  constanteUm: { pt: "a constante ", en: "the constant " },
} as const satisfies Record<string, Texto>;

/** O texto na língua da página, com {chave} trocado pelos valores dados. */
export function tr(t: Texto, valores: Readonly<Record<string, string | number>> = {}): string {
  return t[idioma()].replace(/\{(\w+)\}/g, (_m, k: string) => String(valores[k] ?? ""));
}
