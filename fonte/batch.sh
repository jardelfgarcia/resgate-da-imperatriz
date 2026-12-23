# uso: batch.sh segundos fases...  (4 por vez)
T=$1; shift; printf '%s\n' "$@" | xargs -P 4 -I{} sh -c "timeout 100 node solve.js {} $T ${SEED:-1} > /tmp/v{} 2>&1"
for i in "$@"; do cat /tmp/v$i; done
