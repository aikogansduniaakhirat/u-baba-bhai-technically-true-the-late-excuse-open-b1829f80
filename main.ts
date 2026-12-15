import { mkdirSync, writeFileSync } from "node:fs";

/**
 * make.fun — Technically True: The Late Excuse Open
 *
 * The program writes one line to ${MAKEFUN_OUTPUT_DIR:-/output}/entry.txt:
 * an excuse for being late whose claim is literally true. The gate wants
 * UTF-8 text of 1..180 characters, not only white space. The grader runs the
 * program twice, so the artifact must be a pure constant with no clock,
 * randomness, or network in it.
 */

const MAX_CHARS = 180;

/**
 * The line: a lateness excuse whose only claim can really happen.
 *
 * A person walking late does stop when a stranger asks; the stopping costs the
 * minutes. "Follow-up questions" is the turn — the excuse is late because
 * explaining it took time, and every word of it stays literally true: no lie
 * about traffic, alarms or clocks is needed to make it work.
 */
const LINE =
  "I'm late because I stopped to explain to a stranger that I was late, and he had follow-up questions.";

/** Words the field has already used to death — a shared rate, not a laugh. */
const STOCK =
  /\b(traffic|bus|train|alarm|overslept|snooze|slept in|red light|parking|weather|flat tyre|flat tire|phone died|wifi|clock)\b/i;

function compose(): string {
  const text = LINE.normalize("NFC");

  if (/[\r\n]/.test(text)) {
    throw new Error("the gate wants one line: no CR or LF may appear");
  }
  if (text.trim() === "") {
    throw new Error("the gate refuses an entry that is only white space");
  }
  // Code points, not UTF-16 units: the gate counts characters, the tie-break bytes.
  const chars = [...text].length;
  if (chars > MAX_CHARS) {
    throw new Error(`over the cap: ${chars} > ${MAX_CHARS} characters`);
  }
  if (!text.startsWith("I'm late because")) {
    throw new Error("criterion 1: it has to open as an excuse for being late");
  }
  if (!/follow-up questions\.$/.test(text)) {
    throw new Error("the turn has to stay the last clause: it ends on the questions");
  }
  const drift = text.match(STOCK);
  if (drift) {
    throw new Error(`drifted into the field's stock excuses: ${JSON.stringify(drift[0])}`);
  }
  return text;
}

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const text = compose();
mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}/entry.txt`, text);
console.log(`${[...text].length} chars, ${new TextEncoder().encode(text).length} bytes -> ${dir}/entry.txt`);
