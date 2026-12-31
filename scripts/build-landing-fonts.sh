#!/bin/sh
# Rebuilds the two small fonts used by /hardware-store-ads/ (both SIL OFL 1.1).
#   noto-sans-sc-900-headings.woff2  Noto Sans SC Black, only the characters in landing-heading-glyphs.txt
#   unbounded-800-numerals.woff2     Unbounded ExtraBold, numerals and a few capitals
# New heading wording: add its characters to landing-heading-glyphs.txt, then run this from the repo root.
# scripts/hardware-store-check.mjs fails when a heading uses a character that is missing.
# Needs: pip install fonttools brotli
set -eu
out="$PWD/src/assets/fonts"
unbounded="$PWD/node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
curl -fsSL -o "$work/noto.ttf" "https://github.com/google/fonts/raw/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf"
fonttools varLib.instancer "$work/noto.ttf" wght=900 -o "$work/noto900.ttf"
pyftsubset "$work/noto900.ttf" --text-file="$out/landing-heading-glyphs.txt" --flavor=woff2 \
  --layout-features='kern,palt,halt' --output-file="$out/noto-sans-sc-900-headings.woff2"
fonttools varLib.instancer "$unbounded" wght=800 -o "$work/unbounded800.ttf"
pyftsubset "$work/unbounded800.ttf" --text='0123456789RMSEAOG,./%+-–' --flavor=woff2 \
  --layout-features='kern,tnum,lnum' --output-file="$out/unbounded-800-numerals.woff2"
ls -l "$out"
