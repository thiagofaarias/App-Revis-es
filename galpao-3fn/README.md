# Galpão 3FN

App de estudo da disciplina de banco de dados. Está separado dos demais até ficar pronto; a integração ao Portal vem depois.

JavaScript puro, sem build. Abra `index.html` por um servidor local (`python3 -m http.server`).

## Partes

| Arquivo | Papel |
| --- | --- |
| `motor-sql.js` | Banco de dados em memória. Roda o SQL e devolve cada passo, na ordem lógica, com a explicação |
| `pecas/esteira.js`, `pecas/quadro.js` | A esteira: comando de um lado, linhas andando do outro |
| `pecas/desenho.js`, `motor.js`, `analise.js` | Peças interativas de modelagem, motor e análise |
| `pecas/casos.js` | "Dentro da empresa": quatro acontecimentos, estação por estação |
| `pecas/montar.js`, `pecas/questao.js` | Montagem de consulta e questão no formato da prova |
| `dados/aulas*.js` | 25 módulos e 150 ideias, com a frase como a banca escreve |
| `dados/questoes1.js`, `questoes2.js` | Questões autorais |
| `dados/questoes-fgv.js` | Questões de provas da FGV, com órgão e ano, na ordem original |
| `estado.js`, `revisao.js`, `ponte.js` | Progresso, revisão espaçada e mensagens para o Portal |

## Regras ao acrescentar questão

- Questão autoral nova vai **no fim** do seu módulo: a posição forma a chave de revisão (`q:<modulo>.<n>`).
- Cinco alternativas. Sem `r`, a primeira é a certa e a tela embaralha. Com `r`, a ordem é fixa.
- Se houver SQL no enunciado, preencha `sql` e `res` (ou `linhas`, ou `erro`): o teste confere com o motor.

## Testes

```
node testes/questoes.test.js   # formato das questões e resultados afirmados
node testes/motor.test.js      # motor comparado com o SQLite
```

## Para integrar

As chaves de revisão seguem o formato do ecossistema (`i:` para ideia, `q:` para questão) e o `ponte.js` já está carregado. Falta registrar o app no Portal.
