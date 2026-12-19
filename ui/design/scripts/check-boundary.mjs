// Screen boundary: screens arrange kit components and must not own appearance (.claude/rules/components.md).
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = 'src/screens';
const appearance = /(?:^|[\s;{"'])(color|background(?:-[a-z]+)?|border(?:-[a-z]+)*|outline(?:-[a-z]+)?|box-shadow|text-shadow|font(?:-[a-z]+)?|letter-spacing|line-height|text-decoration(?:-[a-z]+)?|text-transform|fill|stroke|filter|opacity)\s*:/g;
const customProperty = /(?:^|[\s;{"'])(--[\w-]+)\s*:/g;
const markup = [
  [/<svg\b/g, 'inline SVG: use the kit icon component'],
  [/(?<!this)\.shadowRoot\b/g, 'access to another component\'s shadow DOM: use public properties, slots or parts'],
];

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.ts'))
    .map((entry) => join(entry.parentPath, entry.name));

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

const findings = [];
for (const file of files(root)) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split('\n');
  const report = (index, message) => {
    const line = lineOf(text, index);
    if (/boundary-exception:\s*\S/.test(`${lines[line - 2] ?? ''}${lines[line - 1]}`)) return;
    findings.push(`${relative('.', file)}:${line}: ${message}`);
  };

  const styleBlocks = [/css`([\s\S]*?)`/g, /<style>([\s\S]*?)<\/style>/g, /style="([^"]*)"/g];
  for (const block of styleBlocks) {
    for (const match of text.matchAll(block)) {
      const start = match.index + match[0].indexOf(match[1]);
      for (const decl of match[1].matchAll(appearance)) {
        report(start + decl.index, `appearance property "${decl[1]}": move it into a kit component or layout`);
      }
      for (const decl of match[1].matchAll(customProperty)) {
        report(start + decl.index, `custom property "${decl[1]}" set by a screen: change semantic or component tokens in the kit`);
      }
    }
  }
  for (const [pattern, message] of markup) {
    for (const match of text.matchAll(pattern)) report(match.index, message);
  }
}

if (findings.length) {
  console.error(`Screen boundary: ${findings.length} finding(s)\n${findings.join('\n')}`);
  process.exit(1);
}
