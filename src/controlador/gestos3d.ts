// Gestos da vista 3D, traduzidos em giro, zoom e deslocamento:
//   - arrastar com um dedo ou com o mouse gira a cena;
//   - a roda do mouse amplia e reduz em torno do ponteiro, e a pinça (dois dedos na tela, ou no trackpad) também,
//     movendo a cena junto com os dedos;
//   - Shift + arrastar, ou arrastar com o botão direito ou o do meio, move a cena ampliada;
//   - dois toques, ou dois cliques, ampliam ali; se a cena já está ampliada, voltam ao enquadramento.
// Numa página que rola (janela baixa), a roda sozinha rola a página, como em qualquer site, e só Ctrl + roda amplia:
// assim o gráfico não prende a rolagem. O controlador da aba guarda o estado; aqui só se interpretam os gestos.
import type { Retangulo } from "../visao/grafico3d";
import { fatorDaRoda } from "./zoom";

export interface AcoesDoGiro {
  /** Se a vista 3D está aberta: fora dela, nenhum gesto vale. */
  ativa(): boolean;
  /** Gira a câmera (azimute, elevação), em radianos. */
  gira(daz: number, del: number): void;
  /** Zoom por fator em torno do ponto (qx, qy) do retângulo; direto: na hora, sem perseguir. */
  amplia(fator: number, qx: number, qy: number, direto: boolean): void;
  /** Move a cena por (du, dv), em frações do retângulo. */
  desloca(du: number, dv: number): void;
  /** Dois toques no ponto (qx, qy). */
  alterna(qx: number, qy: number): void;
  /** Começo e fim de um arraste, em que o enquadramento fica parado. */
  comeca(): void;
  solta(): void;
  /** A roda caiu numa página que rola: lembrar que Ctrl + roda amplia. */
  avisa(): void;
}

type Modo = "nada" | "giro" | "move" | "pinca";
const DOIS_TOQUES_MS = 320, DOIS_TOQUES_PX = 30, MEXEU_PX = 6;
/** Safari: a pinça do trackpad chega como gesto, com a escala acumulada. */
interface Gesto extends UIEvent { readonly scale: number; readonly clientX: number; readonly clientY: number }

export class Gestos3D {
  private readonly pontos = new Map<number, { x: number; y: number }>();
  private modo: Modo = "nada";
  private pinca: { mx: number; my: number; d: number } | null = null;
  private inicio = { x: 0, y: 0 };
  private mexeu = false;
  private ultimoToque: { t: number; x: number; y: number } | null = null;

  constructor(private readonly el: HTMLElement, private readonly retangulo: () => Retangulo, private readonly acoes: AcoesDoGiro) {
    el.addEventListener("pointerdown", (ev) => this.desce(ev));
    el.addEventListener("pointermove", (ev) => this.move(ev));
    for (const tipo of ["pointerup", "pointercancel", "lostpointercapture"] as const) el.addEventListener(tipo, (ev) => this.sobe(ev));
    el.addEventListener("wheel", (ev) => this.roda(ev), { passive: false });
    el.addEventListener("contextmenu", (ev) => { if (acoes.ativa()) ev.preventDefault(); }); // o botão direito move a cena
    el.addEventListener("mousedown", (ev) => { if (ev.button === 1 && acoes.ativa()) ev.preventDefault(); }); // e o do meio, sem a rolagem automática
    let escala = 1, ax = 0, ay = 0;
    el.addEventListener("gesturestart", (ev) => {
      if (!acoes.ativa()) return;
      ev.preventDefault();
      const g = ev as Gesto;
      escala = 1; ax = g.clientX; ay = g.clientY;
    });
    el.addEventListener("gesturechange", (ev) => {
      if (!acoes.ativa()) return;
      ev.preventDefault();
      const g = ev as Gesto;
      if (this.pontos.size || !(g.scale > 0)) return; // no toque, a pinça vem pelos dedos
      const [qx, qy] = this.fracao(ax, ay);
      acoes.amplia(g.scale / escala, qx, qy, true);
      escala = g.scale;
    });
    el.addEventListener("gestureend", (ev) => { if (acoes.ativa()) ev.preventDefault(); });
  }

  /** Ponto da tela (clientX, clientY) em frações do retângulo da cena, a partir do centro. */
  private fracao(x: number, y: number): [number, number] {
    const b = this.el.getBoundingClientRect(), r = this.retangulo();
    return [(x - b.left - r.cx) / r.w, (y - b.top - r.cy) / r.h];
  }

  private medePinca(): { mx: number; my: number; d: number } {
    const [a, b] = [...this.pontos.values()];
    return { mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, d: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)) };
  }

  private desce(ev: PointerEvent): void {
    if (!this.acoes.ativa() || (ev.pointerType === "mouse" && ev.button > 2)) return;
    try { this.el.setPointerCapture(ev.pointerId); } catch { /* ponteiro que o navegador já soltou */ }
    this.pontos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (this.pontos.size === 1) {
      const move = ev.pointerType === "mouse" && (ev.button === 1 || ev.button === 2 || ev.shiftKey);
      this.modo = move ? "move" : "giro";
      this.inicio = { x: ev.clientX, y: ev.clientY };
      this.mexeu = false;
      this.el.classList.toggle("movendo", move);
      this.acoes.comeca();
    } else if (this.pontos.size === 2 && ev.pointerType !== "mouse") {
      this.modo = "pinca"; // o segundo dedo troca o giro pela pinça, sem pular
      this.pinca = this.medePinca();
      this.mexeu = true;
    } else this.modo = "nada";
  }

  private move(ev: PointerEvent): void {
    const p = this.pontos.get(ev.pointerId);
    if (!p) return;
    const dx = ev.clientX - p.x, dy = ev.clientY - p.y;
    p.x = ev.clientX;
    p.y = ev.clientY;
    if (Math.hypot(ev.clientX - this.inicio.x, ev.clientY - this.inicio.y) > MEXEU_PX) this.mexeu = true;
    const r = this.retangulo();
    if (this.modo === "giro") {
      // arrastar a largura do gráfico gira cerca de 140°
      this.acoes.gira((-2.4 * dx) / Math.max(r.w + 30, 240), (1.8 * dy) / Math.max(r.h, 200));
    } else if (this.modo === "move") {
      this.acoes.desloca(dx / r.w, dy / r.h);
    } else if (this.modo === "pinca" && this.pinca && this.pontos.size === 2) {
      // a cena sob os dedos acompanha: amplia em torno do meio de antes e anda o que o meio andou
      const n = this.medePinca(), [qx, qy] = this.fracao(this.pinca.mx, this.pinca.my);
      this.acoes.amplia(n.d / this.pinca.d, qx, qy, true);
      this.acoes.desloca((n.mx - this.pinca.mx) / r.w, (n.my - this.pinca.my) / r.h);
      this.pinca = n;
    }
  }

  private sobe(ev: PointerEvent): void {
    if (!this.pontos.delete(ev.pointerId)) return;
    if (this.modo === "pinca") { this.modo = "nada"; this.pinca = null; } // o dedo que fica não gira: nada de pulo
    if (this.pontos.size) return;
    const toque = ev.type === "pointerup" && !this.mexeu && this.modo !== "nada";
    this.modo = "nada";
    this.el.classList.remove("movendo");
    this.acoes.solta();
    if (!toque) { this.ultimoToque = null; return; }
    const agora = performance.now(), u = this.ultimoToque;
    if (u && agora - u.t < DOIS_TOQUES_MS && Math.hypot(ev.clientX - u.x, ev.clientY - u.y) < DOIS_TOQUES_PX) {
      this.ultimoToque = null;
      const [qx, qy] = this.fracao(ev.clientX, ev.clientY);
      this.acoes.alterna(qx, qy);
    } else this.ultimoToque = { t: agora, x: ev.clientX, y: ev.clientY };
  }

  private roda(ev: WheelEvent): void {
    if (!this.acoes.ativa() || !ev.deltaY) return;
    const comTecla = ev.ctrlKey || ev.metaKey;
    const rola = document.documentElement.scrollHeight > document.documentElement.clientHeight + 1;
    if (rola && !comTecla) { this.acoes.avisa(); return; } // a página rola como sempre
    ev.preventDefault();
    // a pinça do trackpad chega como roda com Ctrl, em passos pequenos: vale na hora; a roda do mouse, aos poucos
    const pinca = comTecla && ev.deltaMode === 0 && Math.abs(ev.deltaY) < 50;
    const [qx, qy] = this.fracao(ev.clientX, ev.clientY);
    this.acoes.amplia(fatorDaRoda(ev.deltaY, ev.deltaMode, pinca), qx, qy, pinca);
  }
}
