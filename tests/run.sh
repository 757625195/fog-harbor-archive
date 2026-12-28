#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
node tests/logic.cjs
node tests/browser.cjs
