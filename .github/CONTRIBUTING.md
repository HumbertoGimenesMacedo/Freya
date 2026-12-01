# Como contribuir com o Freya

Obrigado pelo interesse. Este guia mostra como relatar um problema, sugerir um exemplo e mexer no código.

## Relatar um problema ou sugerir um exemplo

Use os [formulários das issues](https://github.com/HumbertoGimenesMacedo/Freya/issues/new/choose):

- **Relatar um problema**, para algo que não funciona ou aparece errado.
- **Sugerir um exemplo ou uma melhoria**, para uma função nova, uma série nova ou um recurso para a aula.

Quando o problema estiver num exemplo, cole o endereço da página: ele termina com o nome do exemplo, como `#legendre-degrau`.

## Rodar no computador

É preciso ter o Node.js 22.12 ou mais novo.

```sh
npm install
npm run dev      # servidor local em http://localhost:5173, que recarrega a cada alteração
npm test         # testes (Vitest)
npm run build    # verificação de tipos e site pronto em dist/
```

## Organização

O código segue o padrão modelo, visão e controlador, descrito no [README](../README.md#organização-modelo-visão-e-controlador):

- `src/modelo/` só faz contas. Não importa nada da visão nem do controlador.
- `src/visao/` só desenha o que recebe na cena.
- `src/controlador/` guarda o estado, trata os gestos e conduz a animação.

Os nomes e os comentários do código estão em português.

## Acrescentar um exemplo

1. Em `src/modelo/exemplos.ts`, acrescente à lista da série um objeto com:
   - `id`, que também é o endereço do exemplo (`#id`);
   - `nome`, o texto do botão;
   - `icone`, o desenho do botão, num quadro de 28 × 16;
   - `trechos`, a função por trechos no intervalo da série;
   - `exato`, a fórmula exata dos coeficientes.
2. Em `src/modelo/exemplos-tex.ts`, escreva em LaTeX a função (`f`) e os coeficientes (`c`).
3. Rode `npm test`. Os testes comparam os coeficientes calculados por quadratura com a fórmula exata até $`n=60`$.
4. Confira o exemplo com `npm run dev` no computador e, se puder, num celular.

## LaTeX

Todo texto matemático da página é LaTeX, pré-renderizado na compilação pelo plugin `tex/plugin-tex.ts`:

- no `index.html`, `<tex>…</tex>` para fórmulas em linha e `<texd>…</texd>` para fórmulas em destaque;
- nos gráficos e nas leituras, os rótulos ficam em `tex/rotulos.ts`.

A compilação para com erro se uma fórmula tiver erro de LaTeX.

## Pull requests

- Abra o pull request contra o `main`. O fluxo de testes roda os testes e a compilação em cada pull request.
- Descreva o que mudou e, se a mudança aparecer na tela, junte uma captura.
- Mantenha um assunto por pull request.
