# Santuário 227

Jogo de estudo do processo administrativo tributário do IBS: arts. 54 a 102 da LC 227/2026, com o que o processo usa da LC 214/2025 (arts. 319 a 333: harmonização, consulta, contencioso integrado, fiscalização, auto e intimação) e o Decreto 70.235/1972 na parte que a LC 227 mudou, para comparar com a CBS. É o décimo primeiro jogo do Portal de Estudos, na matéria Reforma Tributária, e também funciona sozinho.

Doze casas numa montanha, uma por parte do processo. Em cada uma: a fala do guardião, as regras, um ou dois desafios de mexer e o duelo. No topo, o Grande Salão tem um caso completo e a prova de 20 questões.

JavaScript puro, sem build. Abra `index.html` por um servidor local (`python3 -m http.server`).

## Partes

| Arquivo | Papel |
| --- | --- |
| `casas/c01.js` a `c12.js` | Conteúdo de cada casa: fala, regras, desafios, certo ou errado e questões de cinco alternativas |
| `dados.js` | Junta as casas e dá chave a cada pergunta |
| `lei.js` | A letra da lei, gerada por `lei/gera.py` a partir de `lei/lei.json` (LC 227) e `lei/outras.json` (LC 214 e Decreto 70.235) |
| `quadros.js`, `caso.js` | Quadros de véspera e o caso do Grande Salão |
| `motores.js` | Os desafios: classificar, acender, calendário, balança, compor câmaras, linha do prazo e ordenar |
| `jogo.js`, `livros.js` | Mapa, casa, duelo e Grande Salão; lei, quadros, revisão, treino e progresso |
| `estado.js`, `revisao.js`, `ponte.js` | Progresso, revisão espaçada e mensagens para o Portal |
| `palco.js`, `materia.js`, `figura.js`, `efeitos.js`, `salao3.js`, `monte3.js` | O 3D: imagem final, materiais, personagens, golpes, salão e montanha |
| `modelos*.js`, `trilha.js` | Modelos prontos, esculpidos por `arte/gera.py` |
| `tres.js` | Three.js r188, empacotado por `arte/tres-entrada.mjs` |

Sem WebGL2, ou por escolha em Progresso, o jogo abre numa versão leve, com o mesmo conteúdo.

## Regras ao acrescentar

- Cada regra aponta para os dispositivos que ela ensina (`"77§3IV"`, `"214:323-G§5"`, `"70235:15"`). O teste de cobertura acusa dispositivo sem regra.
- Pergunta nova vai **no fim** da lista da casa: a posição forma a chave de revisão (`c:<casa>.<n>` e `q:<casa>.<n>`). Regra nova também vai no fim.
- Marcas do texto: `==marca-texto==`, `**negrito**` e `_letra da lei_`.

## Testes

```
node testes/cobertura.js                        # todo dispositivo com regra, gabaritos equilibrados, formato
node testes/fluxo.js 360 aries,touro            # joga as casas do começo ao fim, na versão leve
node testes/fluxo.js 1280 caso                  # também: prova, livros
node testes/fluxo.js 390 touro 3d               # o mesmo, com as cenas em 3D andando
```

`fluxo.js` precisa do Playwright. Ele também acusa rolagem lateral e botão pequeno demais para o dedo.

## Portal

Endereços: `#casa-<id>` abre a casa e `#aula-<id>-<n>` abre a regra `n`, contando do 1. A pasta `portal/` não vai para o ar:

| Comando | O que faz |
| --- | --- |
| `node portal/gera.js <pasta do portal>` | Escreve `perguntas/santuario.json` e as linhas do jogo em `perguntas/indice.json` e `assuntos.json` |
| `node portal/filma.js <saída>` | Grava o vídeo e as imagens do anel |
