#!/usr/bin/env node
// Zeus lean mode (T0): turn off Claude Code tools that coding rarely uses, so their descriptions leave every request.
// Usage: node lean.mjs on|off|status [--project] [--keep Workflow,CronCreate]
//   Adds the tools to permissions.deny in .claude/settings.local.json (yours only), or .claude/settings.json with --project.
//   `off` removes only what `on` added (recorded in .zeus/lean.json). Takes effect in the next session. No dependencies.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const TOOLS = {
  'multi-agent workflow scripts': ['Workflow'],
  'scheduled jobs and self wake-ups (/loop, /schedule)': ['CronCreate', 'CronDelete', 'CronList', 'ScheduleWakeup'],
  'git worktree switching': ['EnterWorktree', 'ExitWorktree'],
  'finding and installing plugins and connectors by chat': ['ListConnectors', 'ListPlugins', 'ListSkills', 'SavePlugin', 'SearchMcpRegistry',
    'SearchPlugins', 'SearchSkills', 'SuggestConnectors', 'SuggestPluginInstall', 'SuggestSkills', 'ShowOnboardingRolePicker'],
  'push notifications and file sending': ['PushNotification', 'ReadNotifications', 'SendUserFile'],
  'the findings panel of /code-review': ['ReportFindings'],
  'Jupyter notebook edits': ['NotebookEdit'],
};

const args = process.argv.slice(2);
const mode = args[0];
const keep = args.includes('--keep') ? (args[args.indexOf('--keep') + 1] || '').split(',') : [];
const record = join('.zeus', 'lean.json');
const readJson = (file, fallback) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback);
const writeJson = (file, data) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
};

const saved = readJson(record, null);
if (mode === 'on') {
  if (saved) {
    console.log(`Lean mode is already on in ${saved.file}. Run "off" first to change it.`);
    process.exit(0);
  }
  const file = join('.claude', args.includes('--project') ? 'settings.json' : 'settings.local.json');
  const settings = readJson(file, {});
  settings.permissions ||= {};
  const deny = settings.permissions.deny || [];
  const added = Object.values(TOOLS).flat().filter((t) => !keep.includes(t) && !deny.includes(t));
  settings.permissions.deny = [...deny, ...added];
  writeJson(file, settings);
  writeJson(record, { file, added });
  console.log(`Lean mode on: ${added.length} tools off in ${file}, from the next session.\nOff: ${Object.keys(TOOLS).join('; ')}.\nUndo: node ${process.argv[1]} off`);
} else if (mode === 'off') {
  if (!saved) {
    console.log('Lean mode is not on here.');
    process.exit(0);
  }
  const settings = readJson(saved.file, {});
  const left = (settings.permissions?.deny || []).filter((t) => !saved.added.includes(t));
  if (settings.permissions) {
    if (left.length) settings.permissions.deny = left;
    else delete settings.permissions.deny;
    if (!Object.keys(settings.permissions).length) delete settings.permissions;
  }
  writeJson(saved.file, settings);
  rmSync(record);
  console.log(`Lean mode off: ${saved.added.length} tools back in ${saved.file}, from the next session.`);
} else if (mode === 'status') {
  console.log(saved ? `Lean mode is on in ${saved.file}: ${saved.added.join(', ')}` : 'Lean mode is off.');
} else {
  console.error('usage: lean.mjs on|off|status [--project] [--keep Tool,Tool]');
  process.exit(2);
}
