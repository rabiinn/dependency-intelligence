#!/usr/bin/env bash
set -euo pipefail

FUSEKI_URL="${FUSEKI_URL:-http://localhost:3030/ds}"
GRAPH_BASE="https://example.org/graphs"
DATA_DIR="$(dirname "$0")/../data"

load() {
  local file="$1" graph="$2"
  echo "Loading $file into <$GRAPH_BASE/$graph>"
  curl --fail --silent --show-error -X PUT \
    -H "Content-Type: text/turtle" \
    --data-binary "@$DATA_DIR/$file" \
    "$FUSEKI_URL/data?graph=$GRAPH_BASE/$graph"
  echo
}

load ontology.ttl ontology
load services.ttl services