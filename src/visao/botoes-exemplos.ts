// Os botões dos exemplos de uma família, cada um com o ícone e o nome. A compilação já escreve na página os da família
// inicial (tex/plugin-tex.ts): assim o topo tem a altura final desde a primeira pintura, e os gráficos não descem
// quando o programa começa a rodar. Sem nada do navegador aqui, para a compilação poder usar a mesma função.

export interface ItemExemplo { readonly id: string; readonly nome: string; readonly nomeEn: string; readonly icone: string }

/** Um botão por exemplo; o conteúdo do nome vem de `nome`, e o exemplo `marcado` sai pressionado. */
export function botoesExemplos(exemplos: readonly ItemExemplo[], nome: (e: ItemExemplo) => string, marcado = ""): string {
  return exemplos
    .map((e) => `<button data-ex="${e.id}" aria-pressed="${e.id === marcado}"><svg class="ic" viewBox="0 0 28 16" aria-hidden="true"><path d="${e.icone}"/></svg><span>${nome(e)}</span></button>`)
    .join("");
}
