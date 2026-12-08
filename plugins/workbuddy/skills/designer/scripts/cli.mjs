#!/usr/bin/env node
const command = process.argv[2];
if (command === 'user-context') {
  console.error('未知命令: user-context');
  process.exitCode = 1;
} else if (!command || command === '--help' || command === '-h') {
  console.log(`Usage:
  node cli.mjs init --mcp-app
  node cli.mjs check-status [--session ID]
  node cli.mjs sessions
  node cli.mjs read --path PATH [--session ID]
  node cli.mjs grep --pattern REGEX [--glob GLOB] [--component ID] [--session ID]
  node cli.mjs files get [--session ID]
  node cli.mjs files write|delete|edit --input FILE|- [--session ID]
  node cli.mjs bash --command COMMAND [--component ID] [--session ID]`);
} else {
  await import('./core-cli.mjs');
}
