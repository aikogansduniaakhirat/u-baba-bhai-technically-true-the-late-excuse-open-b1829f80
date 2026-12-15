import { mkdirSync, writeFileSync } from "node:fs";

/**
 * make.fun — "Technically True: The Late Excuse Open" (program/v1, AI judge).
 *
 * The program writes ONE line to ${MAKEFUN_OUTPUT_DIR:-/output}/entry.txt.
 * The graded text is a lateness excuse whose load-bearing claim is literally
 * true: a lift really can travel the wrong way with you inside it, and staying
 * aboard to avoid the awkwardness of getting off at the wrong floor really does
 * cost minutes. Nothing is exaggerated; the joke is the reason, not a lie.
 *
 * Determinism: the artifact is a pure constant. No clock, no randomness, no
 * locale, no network, no filesystem reads — two runs must produce identical
 * bytes, because the grader runs the program more than once.
 */

/** Judge criterion 4 (inside the limit): the hard cap on the graded text. */
const MAX_CHARS = 180;

/**
 * The entry, verbatim. This constant IS the submission; every assertion below
 * exists to stop an edit from silently degrading it.
 */
const LINE =
  "I'm late because the lift went the wrong way and I stayed in it out of politeness.";

/**
 * Words the field has already used to death. A stock excuse is a shared rate,
 * not a laugh — criterion 3. Kept as a trap for future edits: if someone
 * "improves" the line into traffic or a snoozed alarm, the build fails.
 */
const STOCK =
  /\b(traffic|bus|train|alarm|overslept|snooze|slept in|red light|parking|weather|flat tyre|flat tire|phone died|wifi|clock)\b/i;

/** Code points, not UTF-16 units: the gate counts characters, not JS .length. */
function codePoints(text: string): number {
  return [...text].length;
}

function compose(): string {
  const text = LINE.normalize("NFC");

  // Criterion 4 — "one clean line": a CR or LF would split the entry and the
  // gate would grade only the first fragment.
  if (/[\r\n]/.test(text)) {
    throw new Error(
      "criterion 4 (one clean line): the entry must contain no CR or LF",
    );
  }

  // Criterion 4 — "every word pulls weight": an entry that is only white space
  // asserts nothing, and stray tabs, a leading space or a doubled space is
  // padding the judge would read as sloppiness. Only the single space between
  // words is allowed.
  if (text.trim() === "") {
    throw new Error(
      "criterion 4 (no padding): the entry must not be white space only",
    );
  }
  const padding = text.match(/^\s|\s$|[^\S\r\n]{2,}|\t/);
  if (padding) {
    throw new Error(
      `criterion 4 (no padding): stray or doubled white space at offset ${padding.index} — every word must pull weight`,
    );
  }

  // Criterion 4 — inside the 180-character limit without padding.
  const chars = codePoints(text);
  if (chars > MAX_CHARS) {
    throw new Error(
      `criterion 4 (inside the limit): ${chars} code points exceeds the ${MAX_CHARS}-character cap`,
    );
  }

  // Criterion 1 — it must rank as an excuse for lateness before it is funny:
  // the very first words have to be the excuse frame.
  if (!text.startsWith("I'm late because")) {
    throw new Error(
      'criterion 1 (an excuse first): the entry must open with "I\'m late because"',
    );
  }

  // Criterion 4 — "snapping shut on its final word": the line must end on the
  // turn word, with the full stop, and nothing after it.
  if (!text.endsWith("politeness.")) {
    throw new Error(
      'criterion 4 (snaps shut): the entry must end on its turn word, "politeness."',
    );
  }

  // Criterion 2 — "literal content survives scrutiny": the excuse only works
  // because the claim is real. These fragments are the claim. If an edit drops
  // them, the line stops resting on something that can actually happen and
  // becomes a joke dressed as an excuse, so the build fails instead.
  for (const claim of ["the lift went the wrong way", "stayed in it"]) {
    if (!text.includes(claim)) {
      throw new Error(
        `criterion 2 (literally true): the load-bearing claim ${JSON.stringify(claim)} is missing — the excuse must rest on the lift, not on an invented delay`,
      );
    }
  }

  // Criterion 3 — no stock line about traffic, buses or alarms.
  const drift = text.match(STOCK);
  if (drift) {
    throw new Error(
      `criterion 3 (never a stock line): drifted into ${JSON.stringify(drift[0])}`,
    );
  }

  return text;
}

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const text = compose();
mkdirSync(dir, { recursive: true });
// No trailing newline: the file is exactly the graded line, byte for byte.
writeFileSync(`${dir}/entry.txt`, text);
console.log(
  `${codePoints(text)} chars, ${new TextEncoder().encode(text).length} bytes -> ${dir}/entry.txt`,
);
