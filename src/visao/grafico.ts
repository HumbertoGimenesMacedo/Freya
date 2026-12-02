// Gráfico principal: f(x) em grafite, S_N(x) em azul e, se a caixa da legenda estiver marcada, o erro f(x) − S_N(x) em laranja.
import { somaEm, type Amostra } from "../modelo/amostragem";
import { faixaDaCena, opacidadeDe, type Cena, type Cobertura } from "./cena";
import { MARCAS_X, marcasY } from "./eixos";
import { retanguloDaCena, Vista3D, type Conjunto, type Marca, type Retangulo } from "./grafico3d";
import { poe, rotulo } from "./tex";
import { geometria, Tela, type Cores, type Geometria } from "./tela";

/** Junta dois conjuntos de marcas numa transição: as comuns ficam, as outras somem ou aparecem. */
function transicao(velha: readonly Marca[], nova: readonly Marca[], p: number): Conjunto {
  const em = (m: Marca, outras: readonly Marca[]) => outras.some((o) => Math.abs(o.v - m.v) < 1e-9);
  return [[velha.filter((m) => !em(m, nova)), 1 - p], [nova.filter((m) => !em(m, velha)), p], [nova.filter((m) => em(m, velha)), 1]];
}

export class GraficoPrincipal {
  readonly tela: Tela;
  private readonly vista3d: Vista3D;
  private rotulosDo3D = false;
  private s = new Float32Array(1);
  private s2 = new Float32Array(1);

  constructor(el: HTMLElement) {
    this.tela = new Tela(el);
    this.vista3d = new Vista3D(this.tela);
  }

  geometria(): Geometria {
    return geometria(this.tela, 10, this.tela.W < 560 ? 42 : 48);
  }

  /** O retângulo em que a cena 3D se enquadra e em torno de cujo centro o zoom amplia. */
  retangulo3D(): Retangulo {
    return retanguloDaCena(this.geometria(), 1);
  }

  /** Onde a caixa do 3D está, sem zoom, em frações daquele retângulo. */
  cobertura3D(): Cobertura {
    return this.vista3d.cobertura();
  }

  private marcasY(c: Cena, g: Geometria): Conjunto {
    const q = g.ph < 240 ? 4 : 6, e = c.alfaErro;
    const de = (a: Amostra, comErro: boolean) => (comErro ? marcasY(a.yloErro, a.yhiErro, q) : marcasY(a.ylo, a.yhi, q));
    if (c.anterior) return transicao(de(c.anterior.amostra, e >= 0.5), de(c.amostra, e >= 0.5), c.anterior.p);
    if (e > 0 && e < 1) return transicao(de(c.amostra, false), de(c.amostra, true), e); // a faixa cresce para caber o erro
    return [[de(c.amostra, e >= 0.5), 1]];
  }

  private marcasX(c: Cena, g: Geometria): Conjunto {
    if (!c.familia.periodica) return [[marcasY(c.xlo, c.xhi, g.pw < 420 ? 4 : 5), 1]];
    const comoMarca = (ms: readonly (readonly [number, string])[]) => ms.map(([v, chave]) => ({ v, r: rotulo(chave) }));
    const nova = comoMarca(MARCAS_X[c.periodos]);
    return c.periodosAntes ? transicao(comoMarca(MARCAS_X[c.periodosAntes.periodos]), nova, c.periodosAntes.p) : [[nova, 1]];
  }

  /** Desenha o gráfico; devolve true se precisa de mais quadros (a vista 3D ainda se enquadrando). */
  desenha(c: Cena, cores: Cores, refazRotulos: boolean): boolean {
    const T = this.tela, ctx = T.ctx, g = this.geometria();
    if (!T.W || !T.H) return false;
    if (c.tresD.p > 0.002) { // vista 3D, ou a rotação entre as duas vistas
      this.rotulosDo3D = true;
      return this.vista3d.desenha(c, cores, g, this.marcasX(c, g), this.marcasY(c, g));
    }
    if (this.rotulosDo3D) { refazRotulos = true; this.rotulosDo3D = false; }
    const am = c.amostra, de = c.anterior, pE = de ? de.p : 1;
    const [ylo, yhi] = faixaDaCena(c);
    // destaque vindo das fórmulas: o resto cai a 30 %; com o erro destacado, a sua curva aparece mesmo desligada
    const d = c.destaque, opF = opacidadeDe(d, "f"), opS = opacidadeDe(d, "soma"), opE = opacidadeDe(d, "erro");
    const aE = Math.max(c.alfaErro, d.qual === "erro" ? d.p : 0);
    const { xlo, xhi } = c, sx = g.pw / (xhi - xlo), sy = g.ph / (yhi - ylo), xs = am.xs;
    const X = (x: number) => g.x0 + (x - xlo) * sx, Y = (y: number) => g.y0 + g.ph - (y - ylo) * sy;
    const dentroY = (v: number) => v >= ylo - 1e-9 && v <= yhi + 1e-9, dentroX = (x: number) => x >= xlo - 1e-9 && x <= xhi + 1e-9;
    ctx.clearRect(0, 0, T.W, T.H);

    // grade
    const my = this.marcasY(c, g), mx = this.marcasX(c, g);
    ctx.lineWidth = 1;
    ctx.strokeStyle = cores.grade;
    for (const [ms, op] of my) {
      ctx.globalAlpha = op;
      ctx.beginPath();
      for (const m of ms) { if (m.v === 0 || !dentroY(m.v)) continue; const y = Math.round(Y(m.v)) + 0.5; ctx.moveTo(g.x0, y); ctx.lineTo(g.x0 + g.pw, y); }
      ctx.stroke();
    }
    for (const [ms, op] of mx) {
      ctx.globalAlpha = op;
      ctx.beginPath();
      for (const m of ms) { if (!dentroX(m.v)) continue; const xx = Math.round(X(m.v)) + 0.5; ctx.moveTo(xx, g.y0); ctx.lineTo(xx, g.y0 + g.ph); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (ylo < 0 && yhi > 0) { const y = Math.round(Y(0)) + 0.5; ctx.strokeStyle = cores.eixo; ctx.beginPath(); ctx.moveTo(g.x0, y); ctx.lineTo(g.x0 + g.pw, y); ctx.stroke(); }

    // pontos da malha dentro da janela
    const iA = (xlo - am.x0) / am.h, iB = (xhi - am.x0) / am.h;
    const visivel = (t: { iu: number; iv: number }) => t.iv > iA + 1e-6 && t.iu < iB - 1e-6;
    const i0 = Math.max(0, Math.floor(iA) - 1), i1 = Math.min(am.M - 1, Math.ceil(iB) + 1);
    if (this.s.length !== am.M) { this.s = new Float32Array(am.M); this.s2 = new Float32Array(am.M); }
    const S = somaEm(am, c.nu, this.s, i0, i1);
    if (de) { // na troca de exemplo, a soma parcial antiga se deforma na nova
      const So = somaEm(de.amostra, c.nu, this.s2, i0, i1);
      for (let i = i0; i <= i1; i++) S[i] = So[i] + (S[i] - So[i]) * pE;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(g.x0, g.y0, g.pw, g.ph);
    ctx.clip();

    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // f(x), sem ligar os saltos; na troca de exemplo, a anterior se apaga
    const tracaF = (a: Amostra, op: number) => {
      if (op <= 0.01) return;
      ctx.globalAlpha = op;
      ctx.strokeStyle = cores.grafite;
      ctx.lineWidth = 1.75;
      for (const t of a.trechos) {
        if (!visivel(t)) continue;
        ctx.beginPath();
        for (let i = t.iu; i <= t.iv; i++) { const x = X(xs[i]), y = Y(t.fy[i - t.iu]); if (i === t.iu) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    if (de) tracaF(de.amostra, (1 - pE) * opF);
    tracaF(am, pE * opF);

    // f(x) − S_N(x), também sem ligar os saltos de f
    const tracaErro = (a: Amostra, op: number) => {
      if (op <= 0.01) return;
      ctx.globalAlpha = op;
      ctx.strokeStyle = cores.erro;
      ctx.lineWidth = 2;
      for (const t of a.trechos) {
        if (!visivel(t)) continue;
        const u = Math.max(t.iu, i0), v = Math.min(t.iv, i1);
        ctx.beginPath();
        for (let i = u; i <= v; i++) { const x = X(xs[i]), y = Y(t.fy[i - t.iu] - S[i]); if (i === u) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    if (de) tracaErro(de.amostra, (1 - pE) * aE * opE);
    tracaErro(am, pE * aE * opE);

    // S_N(x)
    ctx.globalAlpha = opS;
    ctx.strokeStyle = cores.soma;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = i0; i <= i1; i++) { const x = X(xs[i]), y = Y(S[i]); if (i === i0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();

    // rótulos em LaTeX, refeitos só quando mudam
    if (refazRotulos || de || c.periodosAntes) {
      const o: string[] = [], px = g.estreito ? 13 : 14.5, cor = "var(--suave)";
      for (const [ms, op] of my) for (const m of ms) if (dentroY(m.v)) o.push(poe(m.r, px, g.x0 - 9, Y(m.v), "dm", cor, op));
      for (const [ms, op] of mx) for (const m of ms) if (dentroX(m.v)) o.push(poe(m.r, px, X(m.v), g.y0 + g.ph + 21, "cb", cor, op));
      o.push(poe(rotulo("x"), px + 2, g.x0 + g.pw / 2, g.y0 + g.ph + 41, "cb", "var(--tinta)"));
      T.ov.innerHTML = o.join("");
    }
    return false;
  }
}
