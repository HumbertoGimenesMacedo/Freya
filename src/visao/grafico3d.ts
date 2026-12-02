// Vista 3D do gráfico principal, em cascata. Cada termo da soma fica no seu plano, enfileirado em profundidade
// pelo índice n: só a curva, sobre a linha do zero do plano, sem parede nenhuma; na frente ficam f(x), S_N(x) e,
// se pedido, o erro. Na parede da direita, uma haste por termo mostra a sua amplitude (A_n na série de
// Fourier, |c_n| nas outras): vistas de lado, as hastes são o espectro.
// A cena é uma caixa medida em pixels, girada pelo azimute (em torno do eixo vertical) e pela elevação, em
// projeção ortográfica, e enquadrada no retângulo do gráfico por uma só escala, sem distorcer. Com p = 0 a caixa
// é o próprio gráfico em 2D, sem profundidade e sem giro, e a troca de vista vira uma rotação contínua.
import { somaEm, type Amostra } from "../modelo/amostragem";
import { faixaDaCena, opacidadeDe, type Cena, type Cobertura } from "./cena";
import { poe, rotulo, texNum, type RotuloTex } from "./tex";
import type { Cores, Geometria, Tela } from "./tela";

export interface Marca { readonly v: number; readonly r: RotuloTex }
/** Marcas e a sua opacidade (nas transições há dois conjuntos). */
export type Conjunto = readonly (readonly [readonly Marca[], number])[];

/** Caixa no 3D, em relação à meia largura do gráfico: a profundidade e a meia altura. */
const PROFUNDIDADE_3D = 1.2;
/**
 * A meia altura que faz a cascata (24° e 24°) encher o retângulo livre: vista assim, a caixa tem largura 2,38 e
 * altura 1,83 h + 0,79, em meias larguras. Num gráfico baixo e largo fica em 0,46, e os planos não achatam.
 */
const altura3D = (g: Geometria) => Math.min(0.9, Math.max(0.46, (2.38 * (g.ph / (g.pw - MARGEM_N)) - 0.79) / 1.83));
const suave = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const PAREDE = 0.07; // distância da parede das hastes à borda dos planos, em relação à meia largura
const MARGEM_N = 30; // px à direita, para os números do eixo n
const TAU_AJUSTE = 0.14; // s; depois de soltar o arraste, o enquadramento alcança o novo aos poucos
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)");

/** Escala e centro da cena na tela. */
interface Enquadramento { readonly s: number; readonly cx: number; readonly cy: number }

/** Retângulo em que a cena se enquadra (centro e tamanho, em px): o do gráfico, menos a faixa dos números de n. */
export interface Retangulo { readonly cx: number; readonly cy: number; readonly w: number; readonly h: number }
export function retanguloDaCena(g: Geometria, p: number): Retangulo {
  const w = g.pw - MARGEM_N * p;
  return { cx: g.x0 + w / 2, cy: g.y0 + g.ph / 2, w, h: g.ph };
}

/** Ponto (X, D, Z) da caixa na tela: x = ax X + ad D + c1 e y = bx X + bd D + bz Z + c2. */
interface Projecao { readonly ax: number; readonly ad: number; readonly c1: number; readonly bx: number; readonly bd: number; readonly bz: number; readonly c2: number }

export class Vista3D {
  private s = new Float32Array(1);
  private s2 = new Float32Array(1);
  private ajuste: Enquadramento | null = null;
  /** Contorno da caixa no ângulo atual, nas coordenadas do enquadramento (u para a direita, v para cima). */
  private contorno = { umin: -1, umax: 1, vmin: -1, vmax: 1 };
  private cobre: Cobertura = { l: -0.5, r: 0.5, t: -0.5, b: 0.5 };
  private medida = ""; // tamanho da tela no último enquadramento
  private t = 0;

  constructor(private readonly tela: Tela) {}

  /**
   * Desenha a cena. Enquanto o usuário arrasta (tresD.congela), a escala e o centro ficam parados e a caixa gira
   * rígida sob o dedo; ao soltar, o enquadramento caminha para o que cabe no gráfico. Devolve true enquanto caminha.
   */
  desenha(c: Cena, cores: Cores, g: Geometria, mx: Conjunto, my: Conjunto): boolean {
    const T = this.tela, ctx = T.ctx, am = c.amostra, de = c.anterior, pE = de ? de.p : 1;
    const { p, azimute, elevacao, congela } = c.tresD, az = azimute * p, el = elevacao * p;
    const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);

    // a caixa, em pixels: x de −A a A, profundidade de −P/2 (frente) a P/2 (fundo), vertical de −B a B
    const A = g.pw / 2, B = lerp(g.ph / 2, altura3D(g) * A, p), P = PROFUNDIDADE_3D * A * p, Xp = A * (1 + PAREDE * p);
    // de lado, os planos ficam de perfil e só as hastes contam: as curvas somem perto dos 90°
    const deFrente = suave(ca / 0.22);
    // destaque vindo das fórmulas: os termos e as hastes contam como a soma e como o espectro
    const d = c.destaque, opF = opacidadeDe(d, "f"), opS = opacidadeDe(d, "soma"), opE = opacidadeDe(d, "erro"), opT = opacidadeDe(d, "soma", "espectro");
    const aE = Math.max(c.alfaErro, d.qual === "erro" ? d.p : 0);

    // dados → caixa: no 3D, a faixa vertical cresce até caberem o zero e todos os termos (|termo n| ≤ amplitude n)
    const [ylo2, yhi2] = faixaDaCena(c), folga = 1.06 * c.expansao.ampMax;
    const ylo = lerp(ylo2, Math.min(ylo2, -folga), p), yhi = lerp(yhi2, Math.max(yhi2, folga), p);
    const { xlo, xhi } = c, xs = am.xs;
    const Xd = (x: number) => ((2 * (x - xlo)) / (xhi - xlo) - 1) * A, Zd = (y: number) => ((2 * (y - ylo)) / (yhi - ylo) - 1) * B;

    // atrás do plano da frente, nada passa da maior amplitude: o enquadramento não conta o ar acima dos termos
    const mexendo = this.enquadra(g, p, congela, A, B, P, Xp, Math.min(B, Zd(folga)), ca, sa, ce, se);
    // o zoom do usuário vale por cima do enquadramento, em torno do centro do retângulo; na troca de vista, some com p
    const zm = c.tresD.zoom, z = 1 + (zm.z - 1) * p, ret = retanguloDaCena(g, p), aj = this.ajuste!, s = aj.s * z, ct = this.contorno;
    this.cobre = { l: (aj.cx + aj.s * ct.umin - ret.cx) / ret.w, r: (aj.cx + aj.s * ct.umax - ret.cx) / ret.w, t: (aj.cy - aj.s * ct.vmax - ret.cy) / ret.h, b: (aj.cy - aj.s * ct.vmin - ret.cy) / ret.h };
    const cx = ret.cx + z * (aj.cx - ret.cx) + zm.u * p * ret.w, cy = ret.cy + z * (aj.cy - ret.cy) + zm.v * p * ret.h;
    const pr: Projecao = { ax: s * ca, ad: s * sa, c1: cx, bx: s * sa * se, bd: -s * ca * se, bz: -s * ce, c2: cy };
    const tx = (X: number, D: number) => pr.ax * X + pr.ad * D + pr.c1;
    const ty = (X: number, D: number, Z: number) => pr.bx * X + pr.bd * D + pr.bz * Z + pr.c2;
    const dentroY = (v: number) => v >= ylo - 1e-9 && v <= yhi + 1e-9, dentroX = (x: number) => x >= xlo - 1e-9 && x <= xhi + 1e-9;
    const temZero = ylo < 0 && yhi > 0, Z0 = temZero ? Zd(0) : -B, Df = -P / 2, Dt = P / 2;
    const segmento = (X1: number, D1: number, Z1: number, X2: number, D2: number, Z2: number) => {
      ctx.moveTo(tx(X1, D1), ty(X1, D1, Z1));
      ctx.lineTo(tx(X2, D2), ty(X2, D2, Z2));
    };
    ctx.clearRect(0, 0, T.W, T.H);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // pontos da malha dentro da janela
    const iA = (xlo - am.x0) / am.h, iB = (xhi - am.x0) / am.h;
    const i0 = Math.max(0, Math.ceil(iA - 1e-6)), i1 = Math.min(am.M - 1, Math.floor(iB + 1e-6));
    const visivel = (tr: { iu: number; iv: number }) => tr.iv > iA + 1e-6 && tr.iu < iB - 1e-6;
    if (this.s.length !== am.M) { this.s = new Float32Array(am.M); this.s2 = new Float32Array(am.M); }

    // os planos dos termos: o índice n vai para o fundo; com mais termos, os planos se aproximam
    const fam = c.familia, n0 = fam.primeiro, nMax = am.S.length - 1, k = Math.min(nMax, Math.floor(c.nu)), fr = c.nu - k;
    const ultimo = fr > 1e-3 && k < nMax ? k + 1 : k, Nd = Math.max(n0 + 7, c.nu);
    const Dn = (n: number) => Df + (P * (n - n0 + 1)) / (Nd - n0 + 1);
    const amp = c.expansao.amp, nulo = (n: number) => amp[n] < 1e-12 * c.expansao.ampMax;

    // cada termo no seu plano: a linha do zero e, por cima, a curva; as do fundo, mais finas e mais claras
    const periodosNaJanela = (xhi - xlo) / (fam.b - fam.a), total = i1 - i0;
    const planos: { a: Amostra; op: number }[] = [{ a: am, op: pE }];
    if (de) planos.unshift({ a: de.amostra, op: 1 - pE });
    for (let n = ultimo; n >= n0; n--) {
      const D = Dn(n), peso = n <= k ? 1 : fr, fundo = P > 0 ? (D - Df) / P : 0;
      const pts = Math.min(total, Math.max(96, Math.ceil(18 * (n + 1) * periodosNaJanela))), passo = Math.max(1, Math.floor(total / pts));
      for (const { a, op } of planos) {
        const alfa = p * op * peso * deFrente * opT;
        if (alfa <= 0.01) continue;
        const curva = new Path2D();
        if (!nulo(n)) {
          const Sn = a.S[n], Sm = n > 0 ? a.S[n - 1] : null;
          for (let i = i0; ; i += passo) {
            if (i > i1) i = i1;
            const X = Xd(xs[i]), Z = Zd((Sm ? Sn[i] - Sm[i] : Sn[i]) * peso);
            if (i === i0) curva.moveTo(tx(X, D), ty(X, D, Z)); else curva.lineTo(tx(X, D), ty(X, D, Z));
            if (i === i1) break;
          }
        } else { curva.moveTo(tx(-A, D), ty(-A, D, Z0)); curva.lineTo(tx(A, D), ty(A, D, Z0)); }
        if (temZero && c.tresD.grade > 0.01) {
          ctx.globalAlpha = 0.55 * alfa * c.tresD.grade;
          ctx.strokeStyle = cores.eixo;
          ctx.lineWidth = 1;
          ctx.beginPath();
          segmento(-A, D, Z0, A, D, Z0);
          ctx.stroke();
        }
        if (!nulo(n)) {
          ctx.globalAlpha = alfa * (1 - 0.4 * fundo);
          ctx.strokeStyle = cores.soma;
          ctx.lineWidth = 1.7 - 0.5 * fundo;
          ctx.stroke(curva);
        }
      }
    }

    // parede da direita: o eixo n e uma haste por termo, com a amplitude
    if (p > 0.01) {
      ctx.globalAlpha = p;
      ctx.strokeStyle = cores.eixo;
      ctx.lineWidth = 1;
      ctx.beginPath();
      segmento(Xp, Df, Z0, Xp, Dt, Z0);
      ctx.stroke();
      ctx.strokeStyle = ctx.fillStyle = cores.soma;
      ctx.lineWidth = 2;
      for (let n = n0; n <= ultimo; n++) {
        const D = Dn(n), peso = n <= k ? 1 : fr, Za = Zd(amp[n] * peso);
        if (nulo(n) || Math.abs(Za - Z0) < 0.5 / s) continue;
        ctx.globalAlpha = 0.85 * p * peso * opT;
        ctx.beginPath();
        segmento(Xp, D, Z0, Xp, D, Za);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(tx(Xp, D), ty(Xp, D, Za), 2.6, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // plano da frente: a soma parcial
    const S = somaEm(am, c.nu, this.s, i0, i1);
    if (de) {
      const So = somaEm(de.amostra, c.nu, this.s2, i0, i1);
      for (let i = i0; i <= i1; i++) S[i] = So[i] + (S[i] - So[i]) * pE;
    }

    // grade do plano da frente, a do gráfico em 2D: some ao girar, e as linhas do zero passam a dar as referências
    const opGrade = Math.max(0, 1 - 1.6 * p);
    ctx.lineWidth = 1;
    ctx.strokeStyle = cores.grade;
    for (const [ms, op] of my) {
      ctx.globalAlpha = op * opGrade;
      ctx.beginPath();
      for (const m of ms) if (m.v !== 0 && dentroY(m.v)) segmento(-A, Df, Zd(m.v), A, Df, Zd(m.v));
      ctx.stroke();
    }
    for (const [ms, op] of mx) {
      ctx.globalAlpha = op * opGrade;
      ctx.beginPath();
      for (const m of ms) if (dentroX(m.v)) segmento(Xd(m.v), Df, -B, Xd(m.v), Df, B);
      ctx.stroke();
    }
    ctx.globalAlpha = deFrente;
    if (temZero) { ctx.strokeStyle = cores.eixo; ctx.lineWidth = 1; ctx.beginPath(); segmento(-A, Df, Z0, A, Df, Z0); ctx.stroke(); }

    // no 3D, as bordas esquerda e de baixo do plano da frente viram eixos, com tracinhos nas marcas, e os números de
    // y e de x ficam presos a elas; de lado, a borda de baixo some com a frente, que fica estreita
    const largura = (tx(A, Df) - tx(-A, Df)) / g.pw, opX = Math.max(0, Math.min(1, (largura - 0.18) / 0.14));
    if (p > 0.01) {
      ctx.strokeStyle = cores.eixo;
      ctx.lineWidth = 1;
      ctx.globalAlpha = p;
      ctx.beginPath();
      segmento(-A, Df, -B, -A, Df, B);
      ctx.stroke();
      for (const [ms, op] of my) {
        ctx.globalAlpha = p * op;
        ctx.beginPath();
        for (const m of ms) if (dentroY(m.v)) { const x = tx(-A, Df), y = ty(-A, Df, Zd(m.v)); ctx.moveTo(x - 5, y); ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.globalAlpha = p * opX;
      ctx.beginPath();
      segmento(-A, Df, -B, A, Df, -B);
      ctx.stroke();
      for (const [ms, op] of mx) {
        ctx.globalAlpha = p * opX * op;
        ctx.beginPath();
        for (const m of ms) if (dentroX(m.v)) { const X = Xd(m.v), x = tx(X, Df), y = ty(X, Df, -B); ctx.moveTo(x, y); ctx.lineTo(x, y + 5); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // f(x) e o erro f(x) − S_N(x), sem ligar os saltos de f; por cima, S_N(x)
    const tracaTrechos = (a: Amostra, op0: number, cor: string, largura: number, erro: boolean) => {
      const op = op0 * deFrente;
      if (op <= 0.01) return;
      ctx.globalAlpha = op;
      ctx.strokeStyle = cor;
      ctx.lineWidth = largura;
      for (const tr of a.trechos) {
        if (!visivel(tr)) continue;
        const u = Math.max(tr.iu, i0), v = Math.min(tr.iv, i1);
        ctx.beginPath();
        for (let i = u; i <= v; i++) {
          const X = Xd(xs[i]), Z = Zd(tr.fy[i - tr.iu] - (erro ? S[i] : 0));
          if (i === u) ctx.moveTo(tx(X, Df), ty(X, Df, Z)); else ctx.lineTo(tx(X, Df), ty(X, Df, Z));
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    if (de) tracaTrechos(de.amostra, (1 - pE) * opF, cores.grafite, 1.75, false);
    tracaTrechos(am, pE * opF, cores.grafite, 1.75, false);
    if (de) tracaTrechos(de.amostra, (1 - pE) * aE * opE, cores.erro, 2, true);
    tracaTrechos(am, pE * aE * opE, cores.erro, 2, true);
    ctx.globalAlpha = deFrente * opS;
    ctx.strokeStyle = cores.soma;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = i0; i <= i1; i++) { const X = Xd(xs[i]), Z = Zd(S[i]); if (i === i0) ctx.moveTo(tx(X, Df), ty(X, Df, Z)); else ctx.lineTo(tx(X, Df), ty(X, Df, Z)); }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // rótulos: os do 2D presos ao plano da frente e os números do eixo n
    const o: string[] = [], px = g.estreito ? 13 : 14.5, cor = "var(--suave)";
    for (const [ms, op] of my) for (const m of ms) if (dentroY(m.v)) o.push(poe(m.r, px, tx(-A, Df) - 9, ty(-A, Df, Zd(m.v)), "dm", cor, op));
    for (const [ms, op] of mx) for (const m of ms) if (dentroX(m.v)) { const X = Xd(m.v); o.push(poe(m.r, px, tx(X, Df), ty(X, Df, -B) + 21, "cb", cor, op * opX)); }
    // o x vai abaixo do meio da borda da frente, afastado dela na perpendicular: com a borda inclinada, não encosta nos números
    const bx = tx(A, Df) - tx(-A, Df), by = ty(A, Df, -B) - ty(-A, Df, -B), bl = Math.hypot(bx, by) || 1;
    o.push(poe(rotulo("x"), px + 2, tx(0, Df) - (41 * by) / bl, ty(0, Df, -B) + (41 * bx) / bl, "cb", "var(--tinta)", opX));
    if (p > 0.02) {
      // passo entre os números: o menor de 1, 2, 5, 10, 20 que os deixa a pelo menos 20 px um do outro
      const dist = (D1: number, D2: number) => Math.hypot(tx(Xp, D2) - tx(Xp, D1), ty(Xp, D2, Z0) - ty(Xp, D1, Z0));
      const umPlano = dist(Dn(n0), Dn(n0 + 1)), passoN = [1, 2, 5, 10, 20].find((q) => q * umPlano >= 20) ?? 20;
      const marcaN = (r: RotuloTex, D: number, op: number) => o.push(poe(r, px, tx(Xp, D) + 4, ty(Xp, D, Z0) + 17, "cb", cor, op * p));
      if (dist(Df, Dn(n0)) >= 26) marcaN(rotulo("sn"), Df, 1);
      for (let n = n0; n <= ultimo; n++) if (n % passoN === 0 || n === n0) marcaN(texNum(String(n)), Dn(n), n <= k ? 1 : fr);
      const Dfim = Math.max(Dn(Math.max(ultimo, n0)), Df) + 0.1 * A;
      o.push(poe(rotulo("n"), px + 2, tx(Xp, Dfim) + 10, ty(Xp, Dfim, Z0) + 6, "cb", "var(--tinta)", p));
    }
    T.ov.innerHTML = o.join("");
    return mexendo;
  }

  /** Onde a caixa está sem zoom, em frações do retângulo: o zoom não a deixa sair da vista. */
  cobertura(): Cobertura {
    return this.cobre;
  }

  /**
   * Escala e centro que cabem a cena girada no retângulo livre do gráfico (com p = 0, o próprio gráfico em 2D). A
   * cena é a caixa, mas atrás do plano da frente só até a altura Zt, a da maior amplitude: o contorno não depende
   * de N, e o quadro fica parado enquanto os termos entram. Durante a troca de vista o enquadramento segue a cena a
   * cada quadro; parado no 3D, alcança o novo aos poucos, e enquanto o usuário arrasta fica onde está. Devolve true
   * enquanto ainda caminha.
   */
  private enquadra(g: Geometria, p: number, congela: boolean, A: number, B: number, P: number, Xp: number, Zt: number, ca: number, sa: number, ce: number, se: number): boolean {
    let umin = Infinity, umax = -Infinity, vmin = Infinity, vmax = -Infinity;
    const cantos: (readonly [number, number, number])[] = [];
    for (const X of [-A, Xp]) {
      cantos.push([X, -P / 2, -B], [X, -P / 2, B], [X, P / 2, -B], [X, P / 2, Zt]);
      if (P > 0) cantos.push([X, -P / 2 + 1e-6, Zt]);
    }
    for (const [X, D, Z] of cantos) {
      const u = X * ca + D * sa, v = Z * ce + (D * ca - X * sa) * se;
      umin = Math.min(umin, u); umax = Math.max(umax, u); vmin = Math.min(vmin, v); vmax = Math.max(vmax, v);
    }
    this.contorno = { umin, umax, vmin, vmax };
    const r = retanguloDaCena(g, p), s = Math.min(r.w / (umax - umin), r.h / (vmax - vmin));
    const alvo: Enquadramento = { s, cx: r.cx - (s * (umin + umax)) / 2, cy: r.cy + (s * (vmin + vmax)) / 2 };
    const medida = `${g.W}x${g.H}`, agora = performance.now(), dt = Math.min(0.05, Math.max(0, (agora - this.t) / 1000));
    this.t = agora;
    const atual = this.ajuste;
    if (p < 1 || !atual || medida !== this.medida || poucoMovimento.matches) { this.ajuste = alvo; this.medida = medida; return false; }
    if (congela) return false;
    const q = 1 - Math.exp(-dt / TAU_AJUSTE);
    const novo = { s: lerp(atual.s, alvo.s, q), cx: lerp(atual.cx, alvo.cx, q), cy: lerp(atual.cy, alvo.cy, q) };
    const longe = Math.abs(novo.s - alvo.s) > 1e-3 * alvo.s || Math.abs(novo.cx - alvo.cx) > 0.3 || Math.abs(novo.cy - alvo.cy) > 0.3;
    this.ajuste = longe ? novo : alvo;
    return longe;
  }
}
