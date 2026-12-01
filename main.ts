// placard-3026 - make.fun entry for
// u-carbon-forge-placard-from-3026-explain-a-2026-c01238ae.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-280
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (final): a museum wall card from 3026 for a video doorbell.
// The joke is the inversion of the object's purpose: a security device
// whose owners mainly used it to watch their own parcels being stolen,
// live and in high definition, from anywhere on Earth. The label format
// ("Video doorbell, 2026:") and the flat, factual delivery keep it
// deadpan; no wink, no second sentence, no explanation of the joke.
const ENTRY = "Video doorbell, 2026: a button beside the front door that filmed everyone who approached, so its owners could watch their parcels being stolen, live and in high definition, from anywhere on Earth.";

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. It must also be
// exactly one sentence: a single full stop, at the very end, and no
// other sentence terminator anywhere in the text.
if (ENTRY.length < 1 || ENTRY.length > 280 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 280`);
}
// The leaderboard's Size column and the exact-tie rule rank by bytes,
// not characters, so guard the byte size too before anything is written.
if (Buffer.byteLength(ENTRY, 'utf8') > 280) {
  throw new Error(`entry is ${Buffer.byteLength(ENTRY, 'utf8')} bytes, cap is 280`);
}
// Printable ASCII only (0x20–0x7E): with this guard, bytes always equal
// characters, so the byte cap above and the character cap can never drift.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry must contain printable ASCII characters only (0x20-0x7E)');
}
if (!ENTRY.endsWith('.') || (ENTRY.match(/\./g) ?? []).length !== 1 || /[!?]/.test(ENTRY)) {
  throw new Error('entry must be exactly one sentence ending in a single full stop');
}

// Confirm there are no hidden control characters BEFORE writing: a bad
// entry must never reach the disk, even if the program throws afterwards.
if (/[\u0000-\u001f\u007f]/.test(ENTRY)) {
  throw new Error('entry contains hidden control characters');
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost. Also
// report the byte size, since the leaderboard's Size column and the
// exact-tie rule both rank by bytes, not characters.
const written = readFileSync(target);
if (written.toString('utf8') !== ENTRY) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${written.length} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
