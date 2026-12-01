// Vista 3D do gráfico principal. Cada termo da soma fica no seu plano, enfileirado em profundidade pelo
// índice n, e na frente ficam f(x), S_N(x) e a área do erro. Na parede do lado da câmera, uma haste por termo
// mostra a sua amplitude (A_n na série de Fourier, |c_n| nas outras): vistas de lado, as hastes são o espectro.
// Projeção ortográfica, com a câmera girada pelo azimute (em torno do eixo vertical) e pela elevação. Com os
// dois ângulos nulos, o plano da frente coincide com o gráfico em 2D, e a troca de vista vira uma rotação.
import { somaEm, type Amostra } from "../modelo/amostragem";
import type { Cena } from "./cena";
import { poe, rotulo, texNum, type RotuloTex } from "./tex";
import { rgba, type Cores, type Geometria, type Tela } from "./tela";

export interface Marca { readonly v: number; readonly r: RotuloTex }
/** Marcas e a sua opacidade (nas transições há dois conjuntos). */
export type Conjunto = readonly (readonly [readonly Marca[], number])[];

const PROF = 2.1; // comprimento do eixo n; o eixo x vai de −1 a 1 e o vertical também
const MARGEM_N = 30; // px à direita, para os números do eixo n
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ponto na tela: x = ax X + ad D + c1 e y = bx X + bd D + bz Z + c2. */
interface Projecao { readonly ax: number; readonly ad: number; readonly c1: number; readonly bx: number; readonly bd: number; readonly bz: number; readonly c2: number }

/** Projeção ortográfica ajustada ao retângulo do gráfico, para a câmera e o progresso p da vista 3D. */
function projecao(g: Geometria, az: number, el: number, p: number, parede: number): Projecao {
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  let umin = Infinity, umax = -Infinity, vmin = Infinity, vmax = -Infinity;
  for (const X of [-1, 1, parede]) for (const D of [0, PROF]) for (const Z of [-1, 1]) {
    const u = X * ca + D * sa, v = Z * ce + (-X * sa + D * ca) * se;
    umin = Math.min(umin, u); umax = Math.max(umax, u); vmin = Math.min(vmin, v); vmax = Math.max(vmax, v);
  }
  const L = g.x0, R = g.x0 + g.pw - MARGEM_N * p, T = g.y0, B = g.y0 + g.ph;
  const kx = (R - L) / (umax - umin), ky = (B - T) / (vmax - vmin);
  return { ax: ca * kx, ad: sa * kx, c1: L - umin * kx, bx: sa * se * ky, bd: -ca * se * ky, bz: -ce * ky, c2: T + vmax * ky };
}

export class Vista3D {
  private s = new Float32Array(1);
  private s2 = new Float32Array(1);

  constructor(private readonly tela: Tela) {}

  desenha(c: Cena, cores: Cores, g: Geometria, mx: Conjunto, my: Conjunto): void {
    const T = this.tela, ctx = T.ctx, am = c.amostra, de = c.anterior, pE = de ? de.p : 1;
    const { p, azimute, elevacao } = c.tresD, az = azimute * p, el = elevacao * p;
    const lado = azimute >= 0 ? 1 : -1, parede = lado * (1 + 0.12 * p); // hastes do lado da câmera
    const P = projecao(g, az, el, p, parede);
    const ylo2 = de ? lerp(de.amostra.ylo, am.ylo, pE) : am.ylo, yhi2 = de ? lerp(de.amostra.yhi, am.yhi, pE) : am.yhi;
    // no 3D, a faixa vertical cresce até caberem o zero e todos os termos: |termo n| ≤ amplitude n nas três séries
    const folga = 1.06 * c.expansao.ampMax, ylo = lerp(ylo2, Math.min(ylo2, -folga), p), yhi = lerp(yhi2, Math.max(yhi2, folga), p);
    const { xlo, xhi } = c, xs = am.xs;
    const Xw = (x: number) => (2 * (x - xlo)) / (xhi - xlo) - 1, Zw = (y: number) => (2 * (y - ylo)) / (yhi - ylo) - 1;
    const sx = (X: number, D: number) => P.ax * X + P.ad * D + P.c1, sy = (X: number, D: number, Z: number) => P.bx * X + P.bd * D + P.bz * Z + P.c2;
    ctx.clearRect(0, 0, T.W, T.H);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // pontos da malha dentro da janela
    const iA = (xlo - am.x0) / am.h, iB = (xhi - am.x0) / am.h;
    const i0 = Math.max(0, Math.ceil(iA - 1e-6)), i1 = Math.min(am.M - 1, Math.floor(iB + 1e-6));
    const visivel = (tr: { iu: number; iv: number }) => tr.iv > iA + 1e-6 && tr.iu < iB - 1e-6;
    if (this.s.length !== am.M) { this.s = new Float32Array(am.M); this.s2 = new Float32Array(am.M); }

    const dentroY = (v: number) => v >= ylo - 1e-9 && v <= yhi + 1e-9, dentroX = (x: number) => x >= xlo - 1e-9 && x <= xhi + 1e-9;
    const segmento = (X1: number, D1: number, Z1: number, X2: number, D2: number, Z2: number) => {
      ctx.moveTo(sx(X1, D1), sy(X1, D1, Z1));
      ctx.lineTo(sx(X2, D2), sy(X2, D2, Z2));
    };
    const temZero = ylo < 0 && yhi > 0, Z0 = temZero ? Zw(0) : -1;

    // os termos, cada um no seu plano, de trás para a frente
    const fam = c.familia, n0 = fam.primeiro, nMax = am.S.length - 1, k = Math.min(nMax, Math.floor(c.nu)), fr = c.nu - k;
    const ultimo = fr > 1e-3 && k < nMax ? k + 1 : k, Nd = Math.max(n0 + 7, c.nu), Dn = (n: number) => (PROF * (n - n0 + 1)) / (Nd - n0 + 1);
    const periodosNaJanela = (xhi - xlo) / (fam.b - fam.a), total = i1 - i0;
    const amp = c.expansao.amp;
    const planos: { a: Amostra; op: number }[] = [{ a: am, op: pE }];
    if (de) planos.unshift({ a: de.amostra, op: 1 - pE });
    // cada plano é um cartão na cor do papel, do termo até o chão: o da frente esconde o de trás
    for (let n = ultimo; n >= n0; n--) {
      const D = Dn(n), peso = n <= k ? 1 : fr, nulo = amp[n] < 1e-12 * c.expansao.ampMax;
      const pts = Math.min(total, Math.max(96, Math.ceil(18 * (n + 1) * periodosNaJanela))), passo = Math.max(1, Math.floor(total / pts));
      for (const { a, op } of planos) {
        const alfa = p * op * peso;
        if (alfa <= 0.01) continue;
        const curva = new Path2D();
        if (!nulo) {
          const Sn = a.S[n], Sm = n > 0 ? a.S[n - 1] : null;
          for (let i = i0; ; i += passo) {
            if (i > i1) i = i1;
            const X = Xw(xs[i]), Z = Zw((Sm ? Sn[i] - Sm[i] : Sn[i]) * peso);
            if (i === i0) curva.moveTo(sx(X, D), sy(X, D, Z)); else curva.lineTo(sx(X, D), sy(X, D, Z));
            if (i === i1) break;
          }
          const cartao = new Path2D(curva);
          cartao.lineTo(sx(1, D), sy(1, D, -1));
          cartao.lineTo(sx(-1, D), sy(-1, D, -1));
          cartao.closePath();
          ctx.globalAlpha = 0.92 * alfa;
          ctx.fillStyle = cores.papel;
          ctx.fill(cartao);
        }
        if (temZero) { // trilho: o zero do plano
          ctx.globalAlpha = alfa;
          ctx.strokeStyle = cores.grade;
          ctx.lineWidth = 1;
          ctx.beginPath();
          segmento(-1, D, Z0, 1, D, Z0);
          ctx.stroke();
        }
        if (!nulo) {
          ctx.globalAlpha = 0.8 * alfa;
          ctx.strokeStyle = cores.soma;
          ctx.lineWidth = 1.5;
          ctx.stroke(curva);
          if (n === c.termo && c.alfaTermo > 0.01 && !de) {
            ctx.globalAlpha = p * c.alfaTermo;
            ctx.strokeStyle = cores.termo;
            ctx.lineWidth = 2;
            ctx.stroke(curva);
          }
        }
      }
    }
    // eixo n, na parede das hastes
    ctx.globalAlpha = p;
    ctx.strokeStyle = cores.eixo;
    ctx.lineWidth = 1;
    ctx.beginPath();
    segmento(parede, 0, Z0, parede, Dn(Math.max(ultimo, n0)), Z0);
    ctx.stroke();
    // hastes das amplitudes, na parede do lado da câmera: ficam na frente dos cartões
    for (let n = n0; n <= ultimo; n++) {
      const D = Dn(n), peso = n <= k ? 1 : fr, A = amp[n] * peso, Za = Zw(A);
      if (amp[n] < 1e-12 * c.expansao.ampMax || A <= 1e-9 * (yhi - ylo)) continue;
      ctx.globalAlpha = 0.65 * p * peso;
      ctx.strokeStyle = n === c.termo && c.alfaTermo > 0.5 && !de ? cores.termo : cores.soma;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = 2;
      ctx.beginPath();
      segmento(parede, D, Z0, parede, D, Za);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx(parede, D), sy(parede, D, Za), 2.4, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // plano da frente: a soma parcial, também como cartão
    const S = somaEm(am, c.nu, this.s, i0, i1);
    if (de) {
      const So = somaEm(de.amostra, c.nu, this.s2, i0, i1);
      for (let i = i0; i <= i1; i++) S[i] = So[i] + (S[i] - So[i]) * pE;
    }
    ctx.beginPath();
    for (let i = i0; i <= i1; i++) { const X = Xw(xs[i]), Z = Zw(S[i]); if (i === i0) ctx.moveTo(sx(X, 0), sy(X, 0, Z)); else ctx.lineTo(sx(X, 0), sy(X, 0, Z)); }
    ctx.lineTo(sx(1, 0), sy(1, 0, -1));
    ctx.lineTo(sx(-1, 0), sy(-1, 0, -1));
    ctx.closePath();
    ctx.globalAlpha = 0.92 * p;
    ctx.fillStyle = cores.papel;
    ctx.fill();
    ctx.globalAlpha = 1;

    // grade do plano da frente, como no gráfico em 2D
    ctx.lineWidth = 1;
    ctx.strokeStyle = cores.grade;
    for (const [ms, op] of my) {
      ctx.globalAlpha = op;
      ctx.beginPath();
      for (const m of ms) if (m.v !== 0 && dentroY(m.v)) segmento(-1, 0, Zw(m.v), 1, 0, Zw(m.v));
      ctx.stroke();
    }
    for (const [ms, op] of mx) {
      ctx.globalAlpha = op;
      ctx.beginPath();
      for (const m of ms) if (dentroX(m.v)) segmento(Xw(m.v), 0, -1, Xw(m.v), 0, 1);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // plano da frente: eixo, área do erro, f(x) e S_N(x)
    if (temZero) { ctx.strokeStyle = cores.eixo; ctx.lineWidth = 1; ctx.beginPath(); segmento(-1, 0, Z0, 1, 0, Z0); ctx.stroke(); }
    if (c.alfaErro > 0.01) {
      ctx.fillStyle = rgba(cores.soma3, 0.14 * pE * c.alfaErro);
      for (const tr of am.trechos) {
        if (!visivel(tr)) continue;
        const u = Math.max(tr.iu, i0), v = Math.min(tr.iv, i1);
        ctx.beginPath();
        for (let i = u; i <= v; i++) { const X = Xw(xs[i]), Z = Zw(S[i]); if (i === u) ctx.moveTo(sx(X, 0), sy(X, 0, Z)); else ctx.lineTo(sx(X, 0), sy(X, 0, Z)); }
        for (let i = v; i >= u; i--) { const X = Xw(xs[i]); ctx.lineTo(sx(X, 0), sy(X, 0, Zw(tr.fy[i - tr.iu]))); }
        ctx.closePath();
        ctx.fill();
      }
    }
    const tracaF = (a: Amostra, op: number) => {
      if (op <= 0.01) return;
      ctx.globalAlpha = op;
      ctx.strokeStyle = cores.grafite;
      ctx.lineWidth = 1.75;
      for (const tr of a.trechos) {
        if (!visivel(tr)) continue;
        const u = Math.max(tr.iu, i0), v = Math.min(tr.iv, i1);
        ctx.beginPath();
        for (let i = u; i <= v; i++) { const X = Xw(xs[i]), Z = Zw(tr.fy[i - tr.iu]); if (i === u) ctx.moveTo(sx(X, 0), sy(X, 0, Z)); else ctx.lineTo(sx(X, 0), sy(X, 0, Z)); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    if (de) tracaF(de.amostra, 1 - pE);
    tracaF(am, pE);
    // termo recém-somado também no plano da frente, como no 2D, enquanto a vista gira
    if (c.alfaTermo > 0.01 && c.termo >= 1 && !de && p < 1) {
      const A = am.S[c.termo], B = am.S[c.termo - 1];
      ctx.globalAlpha = c.alfaTermo * (1 - p);
      ctx.strokeStyle = cores.termo;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = i0; i <= i1; i++) { const X = Xw(xs[i]), Z = Zw(A[i] - B[i]); if (i === i0) ctx.moveTo(sx(X, 0), sy(X, 0, Z)); else ctx.lineTo(sx(X, 0), sy(X, 0, Z)); }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = cores.soma;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = i0; i <= i1; i++) { const X = Xw(xs[i]), Z = Zw(S[i]); if (i === i0) ctx.moveTo(sx(X, 0), sy(X, 0, Z)); else ctx.lineTo(sx(X, 0), sy(X, 0, Z)); }
    ctx.stroke();

    // rótulos: os do 2D presos ao plano da frente e os números do eixo n
    const o: string[] = [], px = g.estreito ? 13 : 14.5, cor = "var(--suave)";
    for (const [ms, op] of my) for (const m of ms) if (dentroY(m.v)) o.push(poe(m.r, px, sx(-1, 0) - 9, sy(-1, 0, Zw(m.v)), "dm", cor, op));
    const largura = (sx(1, 0) - sx(-1, 0)) / g.pw, opX = Math.max(0, Math.min(1, (largura - 0.18) / 0.14)); // de lado, o plano da frente fica estreito
    for (const [ms, op] of mx) for (const m of ms) if (dentroX(m.v)) { const X = Xw(m.v); o.push(poe(m.r, px, sx(X, 0), sy(X, 0, -1) + 21, "cb", cor, op * opX)); }
    o.push(poe(rotulo("x"), px + 2, sx(0, 0), sy(0, 0, -1) + 41, "cb", "var(--tinta)", opX));
    if (p > 0.02) {
      const passoN = ultimo - n0 <= 10 ? 1 : ultimo - n0 <= 30 ? 5 : 10;
      const marcaN = (r: RotuloTex, D: number, op: number) => o.push(poe(r, px, sx(parede, D) + 4 * lado, sy(parede, D, Z0) + 17, "cb", cor, op * p));
      marcaN(rotulo("sn"), 0, 1);
      for (let n = n0; n <= ultimo; n++) if (n % passoN === 0 || n === n0) marcaN(texNum(String(n)), Dn(n), n <= k ? 1 : fr);
      const Df = Dn(Math.max(ultimo, n0)) + 0.12;
      o.push(poe(rotulo("n"), px + 2, sx(parede, Df) + 10 * lado, sy(parede, Df, Z0) + 6, "cb", "var(--tinta)", p));
    }
    T.ov.innerHTML = o.join("");
  }
}
