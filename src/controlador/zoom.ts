// Zoom da vista 3D: as contas, sem tela nenhuma, para poderem ser testadas. O zoom vale por cima do enquadramento
// da cena (veja Zoom em visao/cena.ts); os pontos são dados em frações do retângulo do gráfico, a partir do centro,
// de −½ a ½ em cada direção.
import type { Cobertura, Zoom } from "../visao/cena";

/** O maior zoom: a cena seis vezes maior. */
export const ZOOM_MAX = 6;
export const SEM_ZOOM: Zoom = { z: 1, u: 0, v: 0 };
/** Cena que enche o retângulo. */
export const ENCHE: Cobertura = { l: -0.5, r: 0.5, t: -0.5, b: 0.5 };

export const semZoom = (zm: Zoom): boolean => zm.z <= 1 + 1e-6;

/**
 * Prende o zoom entre 1 e ZOOM_MAX e o deslocamento para a cena ampliada cobrir o contorno k que ela tinha sem zoom:
 * u entre −(z − 1) k.r e −(z − 1) k.l, e v do mesmo jeito. Com z = 1 não sobra deslocamento.
 */
export function prende(zm: Zoom, k: Cobertura = ENCHE): Zoom {
  const z = Math.min(ZOOM_MAX, Math.max(1, zm.z)), e = z - 1;
  const limita = (w: number, a: number, b: number) => Math.max(-e * b, Math.min(-e * a, w)) + 0; // + 0: sem −0
  return { z, u: limita(zm.u, k.l, k.r), v: limita(zm.v, k.t, k.b) };
}

/** Amplia (fator > 1) ou reduz (fator < 1) em torno do ponto (qx, qy): o ponto da cena que está sob ele fica parado. */
export function amplia(zm: Zoom, fator: number, qx: number, qy: number, k: Cobertura = ENCHE): Zoom {
  const z = Math.min(ZOOM_MAX, Math.max(1, zm.z * fator)), r = z / zm.z;
  return prende({ z, u: qx - r * (qx - zm.u), v: qy - r * (qy - zm.v) }, k);
}

/** Desloca a cena por (du, dv), em frações da largura e da altura do retângulo. */
export const desloca = (zm: Zoom, du: number, dv: number, k: Cobertura = ENCHE): Zoom => prende({ z: zm.z, u: zm.u + du, v: zm.v + dv }, k);

/**
 * O zoom desenhado persegue o pedido com o mesmo passo em z, u e v. Como o pedido é uma função afim de z no zoom em
 * torno de um ponto, o mesmo passo nas três mantém o ponto sob o mouse parado também no caminho.
 */
export function persegueZoom(atual: Zoom, alvo: Zoom, dt: number, tau: number): Zoom {
  const q = tau > 0 ? 1 - Math.exp(-dt / tau) : 1;
  const novo = { z: atual.z + (alvo.z - atual.z) * q, u: atual.u + (alvo.u - atual.u) * q, v: atual.v + (alvo.v - atual.v) * q };
  const perto = Math.abs(novo.z - alvo.z) < 1e-3 * alvo.z && Math.abs(novo.u - alvo.u) < 2e-4 && Math.abs(novo.v - alvo.v) < 2e-4;
  return perto ? alvo : novo;
}

export const mesmoZoom = (a: Zoom, b: Zoom): boolean => a.z === b.z && a.u === b.u && a.v === b.v;

/** Fator de zoom de um giro da roda do mouse ou de uma pinça no trackpad (que chega como roda com Ctrl). */
export function fatorDaRoda(deltaY: number, modo: number, pinca: boolean): number {
  const px = deltaY * (modo === 1 ? 16 : modo === 2 ? 400 : 1); // linhas e páginas em pixels
  return Math.exp(-Math.max(-300, Math.min(300, px)) * (pinca ? 0.01 : 0.0016));
}
