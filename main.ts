import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The trap: a retry can return success while the state it dirtied stays
// behind, so the green response closes a bug that is still alive.
const rule =
  "If a bug vanishes on retry, replay the exact request twice on the same process and diff the state it leaves; a retry that hides dirty state is just a second bug with better manners.";

function checkRule(text: string): void {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (trimmed !== text) {
    throw new Error("entry must not carry leading or trailing white space");
  }
  const characters = [...text].length;
  if (characters < 1 || characters > 200) {
    throw new Error(`entry is ${characters} characters, gate allows 1 to 200`);
  }
  const sentenceEnds = text.match(/[.!?](?=\s|$)/g) ?? [];
  if (sentenceEnds.length !== 1 || !text.endsWith(".")) {
    throw new Error("entry must be exactly one sentence");
  }
}

checkRule(rule);

const target = "/output/entry.txt";
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, rule, "utf8");

const written = readFileSync(target, "utf8");
if (written !== rule) {
  throw new Error("read-back does not match the rule that was written");
}
checkRule(written);
console.log(written);
