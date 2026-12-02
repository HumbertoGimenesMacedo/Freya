import { describe, expect, it } from "vitest";
import { amplia, desloca, fatorDaRoda, persegueZoom, prende, SEM_ZOOM, ZOOM_MAX } from "../src/controlador/zoom";
import type { Zoom } from "../src/visao/cena";

/** Onde vai parar, na tela, o ponto (x, y) do enquadramento, em frações do retângulo a partir do centro. */
const naTela = (zm: Zoom, x: number, y: number) => [zm.z * x + zm.u, zm.z * y + zm.v];
/** O ponto do enquadramento que está sob o ponto (qx, qy) da tela. */
const sob = (zm: Zoom, qx: number, qy: number) => [(qx - zm.u) / zm.z, (qy - zm.v) / zm.z];

describe("zoom da vista 3D", () => {
  it("amplia em torno do ponto pedido, que fica parado", () => {
    let zm: Zoom = SEM_ZOOM;
    for (const [f, qx, qy] of [[2, 0.3, -0.2], [1.5, -0.1, 0.4], [0.8, 0.2, 0.1]]) {
      const [x, y] = sob(zm, qx, qy);
      zm = amplia(zm, f, qx, qy);
      const [X, Y] = naTela(zm, x, y);
      expect(X).toBeCloseTo(qx, 12);
      expect(Y).toBeCloseTo(qy, 12);
    }
  });

  it("não deixa a cena sair da vista nem passar dos limites", () => {
    const zm = amplia(SEM_ZOOM, 3, 0.5, 0.5);
    expect(Math.abs(zm.u)).toBeLessThanOrEqual((zm.z - 1) / 2 + 1e-12);
    expect(desloca(zm, 10, -10)).toEqual({ z: 3, u: 1, v: -1 });
    expect(amplia(SEM_ZOOM, 100, 0, 0).z).toBe(ZOOM_MAX);
    // de volta a z = 1, o deslocamento some, e a cena volta ao enquadramento
    expect(amplia(desloca(zm, 0.4, 0.2), 0.01, -0.3, 0.3)).toEqual(SEM_ZOOM);
    expect(prende({ z: 0.5, u: 0.2, v: -0.1 })).toEqual(SEM_ZOOM);
  });

  it("numa cena mais estreita que o retângulo, o passeio para na borda dela", () => {
    const k = { l: -0.3, r: 0.3, t: -0.5, b: 0.5 }, zm = desloca(amplia(SEM_ZOOM, 3, 0, 0, k), 10, 10, k);
    expect(zm.u).toBeCloseTo(0.6, 12); // (z − 1)·0,3
    expect(zm.v).toBeCloseTo(1, 12);
    // a borda direita da cena, em 0,3 sem zoom, não passa para a esquerda de 0,3: a cena continua cobrindo o contorno
    expect(desloca(zm, -10, 0, k).u * 1 + 3 * 0.3).toBeCloseTo(0.3, 12);
    // a caixa girada, fora do centro, prende do mesmo jeito, e sem zoom não sobra deslocamento
    const torta = { l: -0.1, r: 0.45, t: -0.4, b: 0.2 };
    expect(prende({ z: 2, u: -5, v: 5 }, torta)).toEqual({ z: 2, u: -0.45, v: 0.4 });
    expect(prende({ z: 1, u: 0.3, v: -0.2 }, torta)).toEqual(SEM_ZOOM);
  });

  it("no caminho até o pedido, o ponto sob o mouse também fica parado", () => {
    const de = amplia(SEM_ZOOM, 1.6, 0.25, -0.1), qx = -0.2, qy = 0.3, [x, y] = sob(de, qx, qy), para = amplia(de, 2.5, qx, qy);
    let zm = de;
    for (let i = 0; i < 200 && zm !== para; i++) {
      zm = persegueZoom(zm, para, 1 / 60, 0.07);
      const [X, Y] = naTela(zm, x, y);
      expect(X).toBeCloseTo(qx, 2);
      expect(Y).toBeCloseTo(qy, 2);
    }
    expect(zm).toBe(para);
  });

  it("dá um fator por giro da roda que não depende de como o navegador mede o giro", () => {
    expect(fatorDaRoda(-100, 0, false)).toBeGreaterThan(1);
    expect(fatorDaRoda(100, 0, false)).toBeLessThan(1);
    expect(fatorDaRoda(-3, 1, false)).toBeCloseTo(fatorDaRoda(-48, 0, false), 12);
    expect(fatorDaRoda(100, 0, false) * fatorDaRoda(-100, 0, false)).toBeCloseTo(1, 12);
    expect(fatorDaRoda(-1e6, 0, false)).toBeLessThan(2); // um giro brusco não dispara o zoom
  });
});
