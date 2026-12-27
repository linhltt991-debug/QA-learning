// Kiểm tra tài liệu dành cho agent không vượt quá 40 dòng (quy tắc trong AGENTS.md).
// Phạm vi: AGENTS.md, CLAUDE.md, docs/**/*.md, .claude/skills/**/*.md
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_LINES = 40;
const ROOT_FILES = ['AGENTS.md', 'CLAUDE.md'];
const DIRS = ['docs', '.claude/skills'];

function collectMarkdown(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return collectMarkdown(full);
    return name.endsWith('.md') ? [full] : [];
  });
}

const files = [...ROOT_FILES.filter((file) => existsSync(file)), ...DIRS.flatMap(collectMarkdown)];
const tooLong = files
  .map((file) => ({ file, lines: readFileSync(file, 'utf8').replace(/\r?\n$/, '').split(/\r?\n/).length }))
  .filter(({ lines }) => lines > MAX_LINES);

if (tooLong.length > 0) {
  for (const { file, lines } of tooLong) {
    console.error(`✗ ${file}: ${lines} dòng (tối đa ${MAX_LINES}) — tách nội dung sang file reference và link tới.`);
  }
  process.exit(1);
}
console.log(`✓ ${files.length} file .md đều ≤ ${MAX_LINES} dòng`);
