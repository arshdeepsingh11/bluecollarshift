/**
 * Regression guard (blank-page bug, Dec 2026): an effect written as `useEffect(() => someCall(), …)` returns
 * whatever someCall returns. Browsers now return a Promise from scrollTo/scrollIntoView, which React then calls
 * as a cleanup function and the whole page goes blank. Effect bodies must use braces (or `void`).
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (n === 'node_modules' || n.startsWith('.')) return [];
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|jsx?)$/.test(n) ? [p] : [];
  });
}

describe('effects never return a value by accident', () => {
  it('no useEffect(() => expression) in web or mobile code', () => {
    const root = join(__dirname, '..', '..');
    const bad: string[] = [];
    for (const f of [...files(join(root, 'src')), ...files(join(root, 'mobile', 'app')), ...files(join(root, 'mobile', 'src'))]) {
      readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
        // Allowed: `() => {`, `() => () =>` (cleanup), `() => void x`, `() => subscribe(...)` returning an unsubscribe is listed below.
        const m = line.match(/use(Layout)?Effect\(\(\) => (?!\{|\(\) =>|void )(.*)/);
        if (m && !/onLocaleChange|engine\.subscribe/.test(m[2])) bad.push(`${f.replace(root, '')}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(bad).toEqual([]);
  });
});
