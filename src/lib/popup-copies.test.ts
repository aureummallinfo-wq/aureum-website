import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('lead popup script', () => {
  it('keeps the standalone copy identical to the one the website serves', () => {
    // public/aureum-popup/popup.js is the source; copy it to aureum-popup/popup.js after every change.
    const served = readFileSync(path.join(process.cwd(), 'public/aureum-popup/popup.js'), 'utf8');
    const standalone = readFileSync(path.join(process.cwd(), 'aureum-popup/popup.js'), 'utf8');
    expect(standalone).toBe(served);
  });
});
