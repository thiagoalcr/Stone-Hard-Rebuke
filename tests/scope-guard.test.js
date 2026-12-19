// Run: node tests/scope-guard.test.js
'use strict';

const assert = require('assert');
const { execFileSync } = require('child_process');
const path = require('path');
const { RULES, REMINDER } = require('../hooks/scope-guard.js');

const script = path.join(__dirname, '..', 'hooks', 'scope-guard.js');

function run(input, arg) {
  const args = arg ? [script, arg] : [script];
  const out = execFileSync('node', args, {
    input: typeof input === 'string' ? input : JSON.stringify(input),
  }).toString();
  return JSON.parse(out).hookSpecificOutput;
}

// Same short reminder on every prompt, whatever the language
for (const prompt of ['Write a haiku', 'Você fugiu do tema', '話題がずれています', 'Ты ушёл от темы', '']) {
  const out = run({ hook_event_name: 'UserPromptSubmit', prompt });
  assert.strictEqual(out.hookEventName, 'UserPromptSubmit');
  assert.strictEqual(out.additionalContext, REMINDER);
}

// Full rules once per session
const start = run({ hook_event_name: 'SessionStart', source: 'startup' });
assert.strictEqual(start.hookEventName, 'SessionStart');
assert.strictEqual(start.additionalContext, RULES);

// Event name from argv when stdin is not JSON; never crashes
assert.strictEqual(run('not json', 'SessionStart').additionalContext, RULES);
assert.strictEqual(run('not json').additionalContext, REMINDER);

// Token budget (rough estimate: 1 token ≈ 4 chars)
const tokens = (s) => Math.ceil(s.length / 4);
assert.ok(tokens(REMINDER) <= 35, 'reminder too long: ' + tokens(REMINDER));
assert.ok(tokens(RULES) <= 140, 'rules too long: ' + tokens(RULES));

console.log(`All tests passed. ~${tokens(REMINDER)} tokens/message, ~${tokens(RULES)} tokens/session.`);
