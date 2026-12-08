import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

// Layouts don't re-run on client navigation and don't stop a page segment from rendering,
// so every DMS page, admin server action file and admin API route checks for staff itself.
function files(dir: string, name: RegExp): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p, name) : name.test(f) ? [p] : [];
  });
}

test('every DMS page checks the user is staff', () => {
  const pages = [...files('src/app/admin/(panel)', /^page\.tsx$/), ...files('src/app/admin/checks', /^page\.tsx$/), ...files('src/app/admin/print', /^page\.tsx$/)];
  assert.ok(pages.length > 20);
  const open = pages.filter((p) => !/await requireStaff\(/.test(readFileSync(p, 'utf8')));
  assert.deepEqual(open, []);
});

test('every admin server action checks the user is staff', () => {
  for (const f of files('src/app/admin', /actions\.ts$/)) {
    const src = readFileSync(f, 'utf8');
    const actions = src.match(/^export async function /gm)?.length ?? 0;
    const guards = src.match(/await requireStaff\(/g)?.length ?? 0;
    assert.ok(guards >= actions, `${f}: ${actions} actions, ${guards} staff checks`);
  }
});

test('every admin API route checks the user is staff', () => {
  const open = files('src/app/api/admin', /^route\.ts$/).filter((p) => !/requireStaff|STAFF_ROLES/.test(readFileSync(p, 'utf8')));
  assert.deepEqual(open, []);
});
