// Fastest top-10 word frequency, hash table edition.
// One byte scan, open-addressing table over typed arrays,
// exact byte comparison on every probe so hash-collision
// pairs and the word constructor count right. No per-word
// allocation until the final top ten are materialised.

// Only the fs calls the run needs.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const name = readdirSync('/input').find((f) => f.endsWith('.in'));
const buf = readFileSync('/input/' + name);
const CAP = 1 << 17;
const MASK = CAP - 1;
const starts = new Int32Array(CAP).fill(-1);
const lens = new Int32Array(CAP);
const counts = new Int32Array(CAP);
let start = -1;
let hash = 0;
for (let i = 0; i <= buf.length; i++) {
  const c = i < buf.length ? buf[i] : 32;
  if (c >= 97 && c <= 122) {
    if (start < 0) { start = i; hash = 0; }
    hash = (hash * 31 + c) | 0;
  } else if (start >= 0) {
    let idx = hash & MASK;
    const len = i - start;
    for (;;) {
      if (starts[idx] < 0) { starts[idx] = start; lens[idx] = len; counts[idx] = 1; break; }
      if (lens[idx] === len) {
        let same = true;
        for (let k = 0; k < len; k++) if (buf[starts[idx] + k] !== buf[start + k]) { same = false; break; }
        if (same) { counts[idx]++; break; }
      }
      idx = (idx + 1) & MASK;
    }
    start = -1;
  }
}
const out: Array<[string, number]> = [];
for (let i = 0; i < CAP; i++) {
  if (starts[i] >= 0) out.push([buf.toString('latin1', starts[i], starts[i] + lens[i]), counts[i]]);
}
out.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
const top = out.slice(0, 10).map(([w, c]) => w + ' ' + c).join('\n');
// Ten lines at most, word space count.
writeFileSync('/output/' + name.slice(0, -3) + '.out', top ? top + '\n' : '');
