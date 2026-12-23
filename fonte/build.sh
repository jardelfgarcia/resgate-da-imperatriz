# junta os arquivos da pasta fonte em um único index.html, que é a página do jogo
cd "$(dirname "$0")"
{ cat shell.html; for f in levels engine chars scenery view game; do echo "<script>"; cat $f.js; echo "</script>"; done; echo "</body></html>"; } > ../index.html
