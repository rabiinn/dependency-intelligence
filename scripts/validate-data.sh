#!/usr/bin/env bash
set -euo pipefail

FUSEKI_URL="${FUSEKI_URL:-http://localhost:3030/ds}"
GRAPH="https://example.org/graphs/services"
SHAPES="$(dirname "$0")/../data/shapes.ttl"

report=$(curl --fail --silent --show-error -X POST \
  -H "Content-Type: text/turtle" \
  --data-binary "@$SHAPES" \
  "$FUSEKI_URL/shacl?graph=$GRAPH")

if grep -Eq 'sh:conforms[[:space:]]+true' <<< "$report"; then
  echo "Data conforms to shapes"
else
  echo "SHACL validation failed:"
  echo "$report"
  exit 1
fi