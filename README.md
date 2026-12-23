# O resgate da imperatriz

Jogo 2D de samurai para o navegador, com dez fases, armadilhas, duelos de katana e quatro chefes. O objetivo é chegar ao alto da torre do xogum e salvar a imperatriz.

**Jogar:** https://jardelfgarcia.github.io/resgate-da-imperatriz/

Funciona no computador (teclado) e no celular (botões na tela). O progresso fica guardado no próprio navegador.

## Arquivos

- `index.html`: o jogo pronto, em um único arquivo.
- `fonte/`: o código separado por assunto.
  - `levels.js`: as dez fases, desenhadas em texto.
  - `engine.js`: física, inimigos, chefes e armadilhas.
  - `chars.js`, `scenery.js`, `view.js`: personagens, cenários e câmera.
  - `game.js`, `shell.html`: telas, som, controles e loja.
  - `build.sh`: gera o `index.html`.
  - `solve.js`: verifica se cada fase tem solução, com os inimigos ativos.
  - `e2e.js`: joga as dez fases no navegador com as soluções encontradas.
