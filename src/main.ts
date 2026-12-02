// Monta a Freya: o controlador liga o modelo (src/modelo) à visão (src/visao).
import "./estilo.css";
import { Controlador } from "./controlador/controlador";
import { Espectro } from "./visao/espectro";
import { GraficoPrincipal } from "./visao/grafico";
import { Painel } from "./visao/painel";

const painel = new Painel();
new Controlador(new GraficoPrincipal(painel.tela1), new Espectro(painel.tela2), painel);
