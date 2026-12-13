import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const token = (name) => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(m, `token --${name} fehlt`);
  return m[1];
};
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// [vordergrund, hintergrund, minimum]
const PAARE = [
  ['tinte', 'grund', 4.5], ['tinte-leise', 'grund', 4.5], ['link', 'grund', 4.5],
  ['weiss', 'smaragd', 4.5], ['weiss', 'magenta', 4.5],
  ['tinte', 'safran', 4.5], ['tinte', 'apricot', 4.5],
  ['safran', 'smaragd', 3], ['fokus', 'grund', 3], ['fokus-hell', 'smaragd', 3], ['fokus-hell', 'magenta', 3],
];

for (const [fg, bg, min] of PAARE) {
  test(`Kontrast ${fg} auf ${bg} >= ${min}`, () => {
    const r = ratio(token(fg), token(bg));
    assert.ok(r >= min, `${fg} auf ${bg}: ${r.toFixed(2)}`);
  });
}
