#!/bin/bash
# usage: snapshot-all.sh <outDir> [shards=4]  -- runs snapshot.cjs in N parallel shards
D=$(cd "$(dirname "$0")" && pwd); OUT=$1; N=${2:-4}; rm -rf "$OUT"; mkdir -p "$OUT"
for i in $(seq 0 $((N-1))); do node "$D/snapshot.cjs" "$OUT" $i/$N & done; wait
echo "files: $(ls "$OUT" | grep -vc '^_')"
