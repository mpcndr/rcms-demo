#!/bin/bash
# usage: snapdiff.sh <dirA> <dirB>  -- exit 0 identical, 1 different (the build-stamp chip line, class="bs-chip", is ignored: it differs on every build)
IGN='class="bs-chip"'
A=$1; B=$2; R=$(diff -rq -I "$IGN" "$A" "$B"); if [ -z "$R" ]; then echo "IDENTICAL ($(ls "$A"|wc -l|tr -d ' ') files)"; exit 0; fi
echo "DIFFERENT: $(echo "$R"|wc -l|tr -d ' ') file(s)"; echo "$R"
for f in $(diff -rq -I "$IGN" "$A" "$B" | grep '^Files' | awk '{print $2}'); do b=$(basename "$f"); echo "=== $b"; diff -u -I "$IGN" "$A/$b" "$B/$b" | head -${DIFFLINES:-12}; done
exit 1
