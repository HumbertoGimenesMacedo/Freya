// A chave PT | EN do topo: troca a língua da página na hora, guarda a escolha para a próxima visita e avisa os
// outros controladores (evento "freya:idioma"), que reescrevem os textos e os números que eles mesmos põem na página.
import { aplicaIdioma, idioma, type Idioma } from "../visao/idioma";

const CHAVE = "freya:idioma";

export class ControladorIdioma {
  constructor(private readonly grupo: HTMLElement) {
    // a língua inicial já veio do roteirinho do <head>; aqui entram o separador decimal e os rótulos acessíveis
    aplicaIdioma(idioma());
    this.marca();
    grupo.addEventListener("click", (ev) => {
      const i = (ev.target as Element).closest<HTMLElement>("button[data-idioma]")?.dataset.idioma;
      if ((i === "pt" || i === "en") && i !== idioma()) this.muda(i);
    });
  }

  private muda(i: Idioma): void {
    aplicaIdioma(i);
    this.marca();
    try { localStorage.setItem(CHAVE, i); } catch { /* sem armazenamento: vale só nesta visita */ }
    dispatchEvent(new CustomEvent<Idioma>("freya:idioma", { detail: i }));
  }

  private marca(): void {
    for (const b of this.grupo.querySelectorAll<HTMLElement>("button[data-idioma]")) b.setAttribute("aria-pressed", String(b.dataset.idioma === idioma()));
  }
}
