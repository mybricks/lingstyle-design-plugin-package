#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const stateFile = path.join(homedir(), '.lingstyle-design', 'daemon.json');
async function request(state, endpoint, body) {
  const response = await fetch(`http://127.0.0.1:${state.port}${endpoint}`, { method: 'POST', headers: { authorization: `Bearer ${state.token}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
  return result;
}
async function state() { return JSON.parse(await readFile(stateFile, 'utf8')); }
async function running() {
  try { const s = await state(); process.kill(s.pid, 0); const health = await request(s, '/health', {}); return { state: s, protocol: health.protocol }; } catch { return null; }
}
async function start() {
  const existing = await running();
  if (existing) {
    if (existing.protocol !== 7) throw new Error(`已有旧版 Lingstyle 服务运行（PID ${existing.state.pid}），请先停止该进程再重新打开设计器`);
    return existing.state;
  }
  const daemon = fileURLToPath(new URL('./daemon.mjs', import.meta.url));
  const child = spawn(process.execPath, [daemon], { detached: true, stdio: 'ignore' }); child.on('error', () => {}); child.unref();
  for (let i = 0; i < 100; i++) { await new Promise(r => setTimeout(r, 100)); try { const s = await state(); if (s.pid === child.pid) return s; } catch {} }
  throw new Error('本地服务启动失败，请确认 Skill 的 scripts 和 dist 目录完整');
}
function option(args, name) { const i = args.indexOf(name); if (i < 0) return undefined; if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`${name} 需要参数`); return args[i + 1]; }
async function resolveSession(s, args) {
  const explicit = option(args, '--session');
  if (explicit) return explicit;
  const { sessions } = await request(s, '/session/list', {});
  const active = sessions.filter(item => item.connected);
  if (active.length === 1) return active[0].sessionId;
  if (!active.length) throw new Error('Please open a project in the Lingstyle designer first.');
  throw new Error(`存在多个在线设计器，请通过 --session 指定目标：${active.map(item => item.sessionId).join(', ')}`);
}
async function jsonInput(args) {
  const input = option(args, '--input');
  if (!input) throw new Error('需要 --input 文件路径或 --input - 从标准输入读取 JSON');
  let content;
  if (input === '-') { content = ''; for await (const chunk of process.stdin) content += chunk; }
  else content = await readFile(input, 'utf8');
  return JSON.parse(content);
}
const help = `Usage:
  node cli.mjs init
  node cli.mjs user-context [--session ID]
  node cli.mjs check-status [--session ID]
  node cli.mjs sessions
  node cli.mjs read --path PATH [--session ID]
  node cli.mjs grep --pattern REGEX [--glob GLOB] [--component ID] [--session ID]
  node cli.mjs files get [--session ID]
  node cli.mjs files write|delete|edit --input FILE|- [--session ID]
  node cli.mjs bash --command COMMAND [--component ID] [--session ID]
只有一个在线设计器时无需 --session；多个在线时必须指定。`;
try {
  const [group, action, ...tail] = process.argv.slice(2);
  if (group === '--version') { console.log('0.2.0'); process.exit(0); }
  if (!group || group === '--help' || group === '-h') { console.log(help); process.exit(0); }
  if (group === 'init') {
    const s = await start(); const { sessionId } = await request(s, '/session/create', {});
    const card = process.argv.includes('--mcp-app') ? '&card=1' : '';
    const url = `http://127.0.0.1:${s.port}/?session=${sessionId}&token=${s.token}${card}#/`;
    console.log(JSON.stringify({ sessionId, url }));
  } else if (group === 'user-context' || group === 'check-status') {
    const args = [action, ...tail].filter(Boolean);
    const s = await start(); const sessionId = await resolveSession(s, args);
    const method = group === 'user-context' ? 'lingstyle_user_context' : 'lingstyle_check_status';
    const result = await request(s, '/session/execute', { sessionId, method, input: {} });
    console.log(JSON.stringify(result.result));
  } else if (group === 'sessions') {
    const current = await running();
    console.log(JSON.stringify(current ? await request(current.state, '/session/list', {}) : { sessions: [] }));
  } else if (group === 'grep') {
    const args = [action, ...tail].filter(Boolean); const pattern = option(args, '--pattern');
    if (!pattern) throw new Error('需要 --pattern 搜索表达式');
    const s = await start(); const sessionId = await resolveSession(s, args);
    const result = await request(s, '/session/execute', { sessionId, method: 'lingstyle_grep', input: { pattern, glob: option(args, '--glob'), component: option(args, '--component') } });
    console.log(JSON.stringify(result.result));
  } else if (group === 'read') {
    const args = [action, ...tail].filter(Boolean); const filePath = option(args, '--path');
    if (!filePath) throw new Error('需要 --path 项目文件路径');
    const s = await start(); const sessionId = await resolveSession(s, args);
    const result = await request(s, '/session/execute', { sessionId, method: 'lingstyle_read_file', input: { path: filePath } });
    console.log(JSON.stringify(result.result));
  } else if (group === 'files' && ['get', 'write', 'delete', 'edit'].includes(action)) {
    const s = await start(); const sessionId = await resolveSession(s, tail);
    const input = action === 'get' ? {} : await jsonInput(tail);
    const methods = { get: 'lingstyle_get_files', write: 'lingstyle_update_files', delete: 'lingstyle_delete_files', edit: 'lingstyle_multi_edit' };
    const result = await request(s, '/session/execute', { sessionId, method: methods[action], input });
    console.log(JSON.stringify(result.result));
    if (result.result?.partial) process.exitCode = 1;
  } else if (group === 'bash') {
    const args = [action, ...tail].filter(Boolean); const command = option(args, '--command');
    if (!command) throw new Error('需要 --command');
    const s = await start(); const sessionId = await resolveSession(s, args);
    const result = await request(s, '/session/execute', { sessionId, method: 'lingstyle_bash', input: { command, component: option(args, '--component') } });
    console.log(JSON.stringify(result.result));
    if (result.result?.exitCode) process.exitCode = 1;
  } else throw new Error(`未知命令\n${help}`);
} catch (error) { console.error(error.message); process.exitCode = 1; }
