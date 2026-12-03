// One-line slogan entry for make.fun.
// Writes exactly one line of UTF-8 text to the output directory
// the grader mounts, so the sealed scorer can read entry.txt.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SLOGAN = "Fun in. Funds out.";

function assertValidLine(line: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > 140) {
    throw new Error(`slogan must be 1..140 characters, got ${chars}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("slogan must stay on one line");
  }
  if (line.trim().length === 0) {
    throw new Error("slogan must not be only whitespace");
  }
}

function outputDirs(): string[] {
  const dirs: string[] = [];
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) dirs.push(fromEnv);
  dirs.push("/output");
  dirs.push(join(process.cwd(), "output"));
  return [...new Set(dirs)];
}

function writeEntry(): string {
  assertValidLine(SLOGAN);
  let lastError: unknown = null;
  for (const dir of outputDirs()) {
    try {
      mkdirSync(dir, { recursive: true });
      const target = join(dir, "entry.txt");
      const staging = join(dir, ".entry.txt.tmp");
      writeFileSync(staging, SLOGAN, "utf8");
      renameSync(staging, target);
      const roundTrip = readFileSync(target, "utf8");
      if (roundTrip !== SLOGAN) {
        throw new Error("entry.txt read-back does not match the slogan");
      }
      return target;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("no writable output directory found");
}

const written = writeEntry();
console.log(`entry.txt written to ${written}: ${SLOGAN}`);
