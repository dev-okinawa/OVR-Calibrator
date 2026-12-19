// Style brief: tokens and kit components are built only after the direction is recorded in the brief.
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const brief = '../docs/design/brief.md';
const hasTokens = /--[\w-]+\s*:/.test(readFileSync('src/tokens/tokens.css', 'utf8'));
const hasComponents =
  existsSync('src/components') &&
  readdirSync('src/components', { recursive: true }).some((file) => String(file).endsWith('.ts'));

if (hasTokens || hasComponents) {
  const text = existsSync(brief) ? readFileSync(brief, 'utf8') : '';
  if (!/^- Direction name[^:\n]*:[ \t]*\S/m.test(text)) {
    console.error(
      'Style brief: tokens or kit components exist, but docs/design/brief.md has no recorded direction.\n' +
        'Record the selected direction in the brief (configure-project, brand direction) before building tokens and components.',
    );
    process.exit(1);
  }
}
