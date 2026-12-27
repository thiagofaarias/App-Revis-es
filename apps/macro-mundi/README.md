# Macro Múndi

Jogo de estudo de macroeconomia em 3D, sobre um mapa-múndi, voltado ao concurso da SEFAZ-BA. HTML, CSS e JavaScript puros, com three.js local (`tres.js`). Para abrir: `python3 -m http.server` nesta pasta.

- `dados/`: as 17 paradas com 141 ideias, 175 questões autorais, as 7 de economia da prova de 2019, jogos, fórmulas e quadros.
- `modelo.js`: a economia simulada (IS-LM-BP com oferta e demanda agregadas).
- `mundo/`: mapa, cidades, objetos, ilha-modelo, câmera e luz. O mapa sai de `ferramentas/geo`.
  - `osso.js`: esqueletos, cinemática inversa, marcha sem deslize e molas.
  - `gente.js` e `corpo-gente.js`: pessoas (corpo, cabelo, roupa, acessório, rosto por humor e 26 movimentos), desenhadas em lote.
  - `capi.js`, `capi-pele.js` e `corpo-capi.js`: a capivara, com pelo em camadas, gestos, fala e passos presos ao chão.
  - `flora.js`: árvores, palmeiras e canteiros com folha recortada, vento e versão simples de longe.
  - `terreno.js` e `marcos.js`: morros, fachadas com relevo e os 17 monumentos.
  - `kit.js`: modelagem e texturas de superfície. `motor.js`: luz, sombra, oclusão, foco e cor, em quatro níveis de qualidade.
- `corpo-*.js` são gerados por `ferramentas/corpos` (Python com numpy e scikit-image); `tres.js`, por `ferramentas/tres`.
- `comando.js`: sala de comando, missões, "Preveja o efeito" e "Que conta é essa?".
- `contas.js`: casos numéricos gerados na hora. `lab.js`: laboratório em blocos.
- `aula.js`, `treino.js`, `resumo.js`, `telas.js`: aulas, treinos, resumo e navegação.
- `estado.js`: progresso e revisão espaçada (neste aparelho e, no artefato, na conta).
