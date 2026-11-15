/**
 * Convert competitor-style MDX metadata into fumadocs YAML frontmatter.
 *
 * Some MDX content (e.g. ported from @next/mdx sites) declares metadata as a JS
 * export at the top of the file:
 *
 *   export const metadata = {
 *     title: "Foo",
 *     description: "Bar",
 *     category: "bosses",
 *     date: "2026-06-11",
 *   }
 *
 * fumadocs-mdx reads YAML frontmatter instead:
 *
 *   ---
 *   title: 'Foo'
 *   description: 'Bar'
 *   date: '2026-06-11'
 *   ---
 *
 * This script rewrites the former into the latter. It DROPS the `category` field
 * on purpose — in this template category is derived from the folder name
 * (content/guides/<category>/...), so keeping it in frontmatter would be a second
 * source of truth that drifts. See source.config.ts.
 *
 * Usage (run from repo root):
 *   pnpm tsx scripts/mdx-metadata-to-frontmatter.ts            # dry-run, default target content/guides
 *   pnpm tsx scripts/mdx-metadata-to-frontmatter.ts --write    # apply changes
 *   pnpm tsx scripts/mdx-metadata-to-frontmatter.ts path/to/dir-or-file --write
 *
 * Safe to re-run: files that already start with `---` frontmatter are skipped.
 */
import fs from 'node:fs';
import path from 'node:path';

// Frontmatter fields the guides schema understands (source.config.ts). `category`
// is intentionally absent — it is folder-derived and dropped during conversion.
const KNOWN_FIELDS = [
  'title',
  'description',
  'date',
  'lastModified',
  'badge',
  'summary',
  'image',
] as const;

type Result =
  | {
      file: string;
      status: 'converted' | 'would-convert';
      dropped: string[];
      unknown: string[];
    }
  | { file: string; status: 'skipped'; reason: string };

/** Collect .mdx files under a path (file or directory, recursive). */
function collectMdx(target: string): string[] {
  const stat = fs.statSync(target);
  if (stat.isFile()) return target.endsWith('.mdx') ? [target] : [];
  return fs.readdirSync(target, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) return collectMdx(full);
    return entry.name.endsWith('.mdx') ? [full] : [];
  });
}

/** True when p resolves inside the project root (no `..` breakout, no abs escape). */
function insideProject(p: string): boolean {
  const rel = path.relative(process.cwd(), path.resolve(p));
  return (
    rel === '' ||
    (!rel.startsWith(`..${path.sep}`) && rel !== '..' && !path.isAbsolute(rel))
  );
}

/**
 * Sanitize an input path into a SAFE absolute path inside the project, or null.
 * The returned path is REBUILT from individually whitelisted path segments
 * ([A-Za-z0-9._@-]+ each) under the project root — the raw input string never
 * reaches the filesystem, only vetted components do.
 */
function safeProjectPath(input: string): string | null {
  const root = path.resolve(process.cwd());
  const abs = path.resolve(input);
  const rel = path.relative(root, abs);
  if (
    rel === '' ||
    rel === '..' ||
    rel.startsWith(`..${path.sep}`) ||
    path.isAbsolute(rel)
  ) {
    return null;
  }
  const segs = rel
    .split(path.sep)
    .filter((seg) => /^[A-Za-z0-9._@-]+$/.test(seg));
  if (segs.length === 0) return null;
  return path.join(root, ...segs);
}

/**
 * Parse a JS object LITERAL without eval — replaces the former
 * `new Function(...)()` (flagged as code injection; even though inputs are
 * local files, a hand-rolled parser makes the guarantee structural).
 * Supports exactly what ported MDX metadata uses: quoted strings ('/"'),
 * numbers, true/false/null, arrays, nested object literals, trailing commas.
 * Anything else throws and the caller skips the file.
 */
function parseObjectLiteral(text: string): Record<string, unknown> {
  let pos = 0;
  const ws = () => {
    while (pos < text.length && /\s/.test(text[pos])) pos++;
  };
  const expect = (ch: string) => {
    ws();
    if (text[pos] !== ch) throw new Error(`expected ${ch} at ${pos}`);
    pos++;
  };
  function readString(): string {
    const quote = text[pos];
    pos++;
    let out = '';
    while (pos < text.length && text[pos] !== quote) {
      if (text[pos] === '\\') {
        const next = text[pos + 1];
        const escapes: Record<string, string> = { n: '\n', t: '\t', r: '\r' };
        if (next === quote || next === '\\') {
          out += next;
          pos += 2;
        } else if (escapes[next]) {
          out += escapes[next];
          pos += 2;
        } else {
          out += text[pos];
          pos++;
        }
      } else {
        out += text[pos];
        pos++;
      }
    }
    if (pos >= text.length) throw new Error('unterminated string');
    pos++; // closing quote
    return out;
  }
  function readValue(): unknown {
    ws();
    const ch = text[pos];
    if (ch === '"' || ch === "'") return readString();
    if (ch === '[') {
      pos++;
      const items: unknown[] = [];
      ws();
      if (text[pos] === ']') {
        pos++;
        return items;
      }
      for (;;) {
        items.push(readValue());
        ws();
        if (text[pos] === ',') {
          pos++;
          ws();
          if (text[pos] === ']') {
            pos++;
            break;
          }
          continue;
        }
        if (text[pos] === ']') {
          pos++;
          break;
        }
        throw new Error(`expected , or ] at ${pos}`);
      }
      return items;
    }
    if (ch === '{') return readObject();
    for (const [word, value] of [
      ['true', true],
      ['false', false],
      ['null', null],
    ] as const) {
      if (text.startsWith(word, pos)) {
        pos += word.length;
        return value;
      }
    }
    const num = /^-?\d+(?:\.\d+)?/.exec(text.slice(pos));
    if (num) {
      pos += num[0].length;
      return Number(num[0]);
    }
    throw new Error(`unsupported value at ${pos}`);
  }
  function readObject(): Record<string, unknown> {
    expect('{');
    const out: Record<string, unknown> = {};
    ws();
    if (text[pos] === '}') {
      pos++;
      return out;
    }
    for (;;) {
      ws();
      const key =
        text[pos] === '"' || text[pos] === "'"
          ? readString()
          : /^[A-Za-z_$][\w$]*/.exec(text.slice(pos))?.[0];
      if (!key) throw new Error(`unsupported key at ${pos}`);
      if (!/^["']/.test(text[pos])) pos += key.length;
      expect(':');
      out[key] = readValue();
      ws();
      if (text[pos] === ',') {
        pos++;
        ws();
        if (text[pos] === '}') {
          pos++;
          break;
        }
        continue;
      }
      if (text[pos] === '}') {
        pos++;
        break;
      }
      throw new Error(`expected , or } at ${pos}`);
    }
    return out;
  }
  const result = readObject();
  ws();
  if (pos !== text.length) throw new Error(`trailing input at ${pos}`);
  return result;
}

/**
 * Extract the `export const metadata = { ... }` object literal by brace-counting
 * (handles nested braces and trailing commas). Returns the JS object text and the
 * full matched span, or null if not present.
 */
function extractMetadataBlock(
  source: string
): { objectText: string; start: number; end: number } | null {
  const match = source.match(/export\s+const\s+metadata\s*=\s*\{/);
  if (!match || match.index === undefined) return null;

  const braceStart = source.indexOf('{', match.index);
  let depth = 0;
  for (let i = braceStart; i < source.length; i++) {
    const ch = source[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        // Swallow an optional trailing semicolon and following newlines.
        let end = i + 1;
        if (source[end] === ';') end++;
        while (source[end] === '\n' || source[end] === '\r') end++;
        return {
          objectText: source.slice(braceStart, i + 1),
          start: match.index,
          end,
        };
      }
    }
  }
  return null; // unbalanced braces — leave the file untouched
}

/** Quote a scalar as a YAML single-quoted string (escape ' by doubling). */
function yamlQuote(value: unknown): string {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function toFrontmatter(meta: Record<string, unknown>): {
  yaml: string;
  dropped: string[];
  unknown: string[];
} {
  const dropped: string[] = [];
  const unknown: string[] = [];
  const lines: string[] = ['---'];

  // Emit known fields in schema order for stable output.
  for (const key of KNOWN_FIELDS) {
    if (meta[key] === undefined) continue;
    lines.push(`${key}: ${yamlQuote(meta[key])}`);
  }
  // Audit the rest.
  for (const key of Object.keys(meta)) {
    if (key === 'category') dropped.push(key);
    else if (!KNOWN_FIELDS.includes(key as (typeof KNOWN_FIELDS)[number]))
      unknown.push(key);
  }
  lines.push('---', '');
  return { yaml: lines.join('\n'), dropped, unknown };
}

function main() {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const targets = args.filter((a) => !a.startsWith('--'));
  const roots = targets.length > 0 ? targets : ['content/guides'];

  const files = roots.flatMap((root) => {
    // CLI targets must stay inside the project — this is a repo-root tool, not
    // an arbitrary-file rewriter (also keeps the traversal surface closed).
    if (!insideProject(root)) {
      console.warn(`! target outside project root, skipped: ${root}`);
      return [];
    }
    if (!fs.existsSync(root)) {
      console.warn(`! target not found: ${root}`);
      return [];
    }
    return collectMdx(root);
  });

  if (files.length === 0) {
    console.log('No .mdx files found.');
    return;
  }

  let changed = 0;
  for (const file of files) {
    // Vet HERE, at the only place a filesystem-bound path is produced:
    // safeProjectPath REBUILDS the path from individually whitelisted segments
    // ([A-Za-z0-9._@-]+ each) under the project root, so the raw CLI/walk
    // string never reaches fs — `safe` below is the only fs-bound variable.
    const safe = safeProjectPath(file);
    if (!safe) {
      console.warn(`! skipped (outside project root): ${file}`);
      continue;
    }
    const source = fs.readFileSync(safe, 'utf-8');
    if (source.trimStart().startsWith('---')) {
      console.log(`  skip   ${file}  (already has frontmatter)`);
      continue;
    }
    const block = extractMetadataBlock(source);
    if (!block) {
      console.log(`  skip   ${file}  (no \`export const metadata\` block)`);
      continue;
    }
    let meta: Record<string, unknown>;
    try {
      // Object-literal parser (no eval): handles trailing commas and both quote
      // styles — JSON.parse would reject valid JS object syntax.
      meta = parseObjectLiteral(block.objectText);
    } catch (err) {
      console.log(
        `  skip   ${file}  (could not parse metadata: ${(err as Error).message})`
      );
      continue;
    }
    const { yaml, dropped, unknown } = toFrontmatter(meta);
    const rest = source.slice(0, block.start) + source.slice(block.end);
    const next = yaml + rest.trimStart();
    if (write) fs.writeFileSync(safe, next, 'utf-8');
    changed++;
    const notes: string[] = [];
    if (dropped.length) notes.push(`dropped ${dropped.join(', ')}`);
    if (unknown.length)
      notes.push(`UNKNOWN (not in schema): ${unknown.join(', ')}`);
    const label = write ? 'write ' : 'would ';
    console.log(
      `  ${label}  ${file}${notes.length ? `  [${notes.join('; ')}]` : ''}`
    );
  }

  console.log(
    `\n${changed} file(s) ${write ? 'converted' : 'to convert'}${write ? '' : ' — re-run with --write to apply'}.`
  );
}

main();
