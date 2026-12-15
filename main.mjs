import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inputDir).find(file => file.endsWith('.in'));
const data = readFileSync(join(inputDir, name));
let size = 1024, mask = size - 1, used = 0;
let offsets = new Int32Array(size), lengths = new Int32Array(size);
let hashes = new Uint32Array(size), counts = new Uint32Array(size);
function grow() {
  const oldOffsets = offsets, oldLengths = lengths, oldHashes = hashes, oldCounts = counts;
  size *= 2; mask = size - 1;
  offsets = new Int32Array(size); lengths = new Int32Array(size);
  hashes = new Uint32Array(size); counts = new Uint32Array(size);
  for (let i = 0; i < oldCounts.length; i++) if (oldCounts[i]) {
    let slot = oldHashes[i] & mask;
    while (counts[slot]) slot = (slot + 1) & mask;
    offsets[slot] = oldOffsets[i]; lengths[slot] = oldLengths[i];
    hashes[slot] = oldHashes[i]; counts[slot] = oldCounts[i];
  }
}
let i = 0;
while (i < data.length) {
  while (i < data.length && data[i] < 97) i++;
  if (i === data.length) break;
  const start = i;
  let hash = 2166136261;
  while (i < data.length && data[i] >= 97) hash = Math.imul(hash ^ data[i++], 16777619);
  const length = i - start;
  hash >>>= 0;
  let slot = hash & mask;
  while (counts[slot]) {
    if (hashes[slot] === hash && lengths[slot] === length) {
      let j = 0;
      while (j < length && data[offsets[slot] + j] === data[start + j]) j++;
      if (j === length) break;
    }
    slot = (slot + 1) & mask;
  }
  if (counts[slot]) counts[slot]++;
  else {
    offsets[slot] = start; lengths[slot] = length; hashes[slot] = hash; counts[slot] = 1;
    if (++used * 2 >= size) grow();
  }
}
const words = new Map();
for (let slot = 0; slot < size; slot++) if (counts[slot]) {
  words.set(data.toString('ascii', offsets[slot], offsets[slot] + lengths[slot]), counts[slot]);
}
const top = [];
for (const entry of words) {
  let pos = 0;
  while (pos < top.length && (top[pos][1] > entry[1] ||
    (top[pos][1] === entry[1] && top[pos][0] < entry[0]))) pos++;
  if (pos < 10) { top.splice(pos, 0, entry); if (top.length > 10) top.pop(); }
}
writeFileSync(join(outputDir, name.slice(0, -3) + '.out'), top.map(([word, count]) => `${word} ${count}\n`).join(''));
