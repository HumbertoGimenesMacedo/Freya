// Funções de tempo da animação, separadas do controlador para poderem ser testadas.
import type { Destaque } from "../visao/cena";

/** Cúbica que sai e chega devagar, de [0, 1] em [0, 1]. */
export const suave = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Duração, em segundos, da entrada do termo k na animação: os primeiros devagar, os seguintes cada vez mais rápido. */
export const duracaoDoTermo = (k: number): number => 0.75 * Math.max(0.21, 0.9 ** (k - 1));

/** Progresso dentro de um termo: suave nos termos lentos e linear nos rápidos, para não andar aos solavancos. */
export function ritmo(s: number, duracao: number): number {
  const l = Math.max(0, Math.min(1, (0.6 - duracao) / 0.45));
  return (1 - l) * suave(s) + l * Math.max(0, Math.min(1, s));
}

/** Aproxima atual do alvo com constante de tempo tau (s); encosta no alvo quando falta menos que eps. */
export function aproxima(atual: number, alvo: number, dt: number, tau: number, eps: number): number {
  if (atual === alvo) return alvo;
  const v = atual + (alvo - atual) * (tau > 0 ? 1 - Math.exp(-dt / tau) : 1);
  return Math.abs(alvo - v) < eps ? alvo : v;
}

/** Termo destacado: o que está entrando (ν fracionário) ou, parado, o último somado. */
export function termoAtual(nu: number): number {
  const k = Math.floor(nu);
  return nu - k > 1e-3 ? k + 1 : Math.round(nu);
}

/** O destaque persegue o alvo: passa na hora a um novo, sem apagar, e some aos poucos quando o alvo é nulo. */
export function persegueDestaque(d: Destaque, alvo: string | null, dt: number, tau: number): Destaque {
  if (alvo !== null && alvo !== d.qual) return { qual: alvo, p: d.p };
  const p = aproxima(d.p, alvo === null ? 0 : 1, dt, tau, 0.01);
  return { qual: p === 0 ? null : d.qual, p };
}
