import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GURU_VERSION } from './guru';

describe('guru', () => {
  // The showcase prints the version this site runs: a bump of the dependency must update it
  it('names the installed version of react-amiga-guru-meditation', () => {
    const { version } = JSON.parse(
      readFileSync(
        join(process.cwd(), 'node_modules/react-amiga-guru-meditation/package.json'),
        'utf8'
      )
    );
    expect(GURU_VERSION).toBe(version);
  });
});
