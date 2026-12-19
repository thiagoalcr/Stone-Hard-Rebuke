#!/usr/bin/env node
// Stone Hard Rebuke — scope guard hook (zero dependencies).
// SessionStart: full rules once (also re-fires after /clear and compaction).
// UserPromptSubmit: one-line reminder on every message.
// Language-agnostic: the model itself detects complaints in any language.
// Never blocks the prompt: on any error it exits 0 silently.

'use strict';

const RULES =
  'SCOPE LOCK:\n' +
  '- Answer exactly what the user asked: same topic, format, count and constraints. Earlier user instructions persist.\n' +
  '- No unrequested extras, related topics, invented context or filler.\n' +
  '- Before sending, cut anything that does not serve the request. A truly critical out-of-scope issue gets one line at the end.\n' +
  '- If the user signals, in any language, that you drifted: at most a one-line acknowledgment, re-anchor on the original request plus their corrections, redeliver only what was asked, keep the flagged content banned.';

const REMINDER =
  'Scope lock: answer only what was asked. If the user says you drifted (any language), re-anchor and redeliver clean.';

function emit(eventName, context) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: eventName, additionalContext: context },
    })
  );
}

function main(raw) {
  let input = {};
  try {
    input = raw ? JSON.parse(raw) : {};
  } catch (_) {
    input = {};
  }
  const event = input.hook_event_name || process.argv[2] || 'UserPromptSubmit';
  if (event === 'SessionStart') emit('SessionStart', RULES);
  else if (event === 'UserPromptSubmit') emit('UserPromptSubmit', REMINDER);
}

if (require.main === module) {
  let data = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => (data += chunk));
  process.stdin.on('end', () => {
    try {
      main(data);
    } catch (_) {
      /* never block the user */
    }
    process.exit(0);
  });
}

module.exports = { RULES, REMINDER };
