#!/usr/bin/env node
/**
 * AI Employee Framework Orchestrator
 *
 * Menggunakan Claude Code CLI (OAuth) — tidak perlu ANTHROPIC_API_KEY.
 * Pastikan sudah login via: claude login
 *
 * Cara pakai:
 *   node orchestrator/index.js
 *   node orchestrator/index.js --member=strategist
 *   node orchestrator/index.js --mode=weekly-debrief
 */

'use strict';

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const readline = require('readline');

// ── Paths ─────────────────────────────────────────────────────────────────────

const ROOT        = path.resolve(__dirname, '..');
const FRAMEWORK   = path.join(ROOT, 'ai-employee-framework');
const ROLES_DIR   = path.join(FRAMEWORK, 'roles');
const CONSTITUTION = path.join(FRAMEWORK, 'CONSTITUTION.md');
const PROTOCOL    = path.join(FRAMEWORK, 'protocols', 'HANDOFF_PROTOCOL.md');

// ── Member registry ───────────────────────────────────────────────────────────

const MEMBERS = {
  'controller':       '00-CONTROLLER.md',
  'strategist':       '01-STRATEGIST.md',
  'content-engine':   '02-CONTENT-ENGINE.md',
  'closer':           '03-CLOSER.md',
  'support-agent':    '04-SUPPORT-AGENT.md',
  'analyst':          '05-ANALYST.md',
  'builder':          '06-BUILDER.md',
  'research-scout':   '07-RESEARCH-SCOUT.md',
  'finance-monitor':  '08-FINANCE-MONITOR.md',
};

// Alias → canonical key (untuk auto-routing dari output handoff)
const ALIASES = {
  'controller':       'controller',
  'strategist':       'strategist',
  'content engine':   'content-engine',
  'content-engine':   'content-engine',
  'closer':           'closer',
  'support agent':    'support-agent',
  'support-agent':    'support-agent',
  'analyst':          'analyst',
  'builder':          'builder',
  'research scout':   'research-scout',
  'research-scout':   'research-scout',
  'finance monitor':  'finance-monitor',
  'finance-monitor':  'finance-monitor',
};

// ── System prompt builder ─────────────────────────────────────────────────────

function buildSystemPrompt(memberKey) {
  const roleFile = path.join(ROLES_DIR, MEMBERS[memberKey]);

  if (!fs.existsSync(roleFile)) {
    throw new Error(`Role file tidak ditemukan: ${roleFile}`);
  }
  if (!fs.existsSync(CONSTITUTION)) {
    throw new Error(`CONSTITUTION.md tidak ditemukan: ${CONSTITUTION}\nIsi dulu sebelum menjalankan orchestrator.`);
  }

  const role         = fs.readFileSync(roleFile, 'utf8');
  const constitution = fs.readFileSync(CONSTITUTION, 'utf8');
  const protocol     = fs.existsSync(PROTOCOL)
    ? fs.readFileSync(PROTOCOL, 'utf8')
    : '';

  return [
    role,
    '---',
    '# BUSINESS CONSTITUTION (Single Source of Truth)',
    constitution,
    protocol ? '---\n# HANDOFF PROTOCOL\n' + protocol : '',
  ].filter(Boolean).join('\n\n');
}

// ── Claude CLI runner ─────────────────────────────────────────────────────────

function runClaude(memberKey, userMessage, opts = {}) {
  const systemPrompt = buildSystemPrompt(memberKey);

  // Tulis system prompt ke temp file supaya tidak kena batas panjang arg shell
  const tmpFile = path.join(os.tmpdir(), `ai-employee-${memberKey}-${Date.now()}.txt`);
  fs.writeFileSync(tmpFile, systemPrompt, 'utf8');

  try {
    const args = [
      '--print',
      '--system-prompt-file', tmpFile,
      '--output-format', opts.outputFormat || 'text',
    ];

    if (opts.model) args.push('--model', opts.model);

    args.push(userMessage);

    const result = spawnSync('claude', args, {
      encoding:   'utf8',
      timeout:    opts.timeout || 300_000, // 5 menit default
      maxBuffer:  20 * 1024 * 1024,
    });

    if (result.error) {
      throw new Error(`Claude CLI error: ${result.error.message}`);
    }
    if (result.status !== 0) {
      throw new Error(`Claude CLI exit ${result.status}: ${result.stderr || '(no stderr)'}`);
    }

    return result.stdout.trim();

  } finally {
    // Hapus temp file setelah selesai
    try { fs.unlinkSync(tmpFile); } catch (_) {}
  }
}

// ── Handoff parser ────────────────────────────────────────────────────────────

function detectHandoff(output) {
  // Cari blok HANDOFF ... END HANDOFF
  const block = output.match(/HANDOFF\b[\s\S]+?END HANDOFF/i);
  if (!block) return null;

  // Ambil nilai "To:"
  const toLine = block[0].match(/^To:\s+(.+)$/im);
  if (!toLine) return null;

  const raw = toLine[1].trim().toLowerCase();
  const memberKey = ALIASES[raw];
  if (!memberKey || !MEMBERS[memberKey]) return null;

  return { memberKey, envelope: block[0] };
}

// ── Display helpers ───────────────────────────────────────────────────────────

const LINE   = '─'.repeat(62);
const DLINE  = '━'.repeat(62);
const LABELS = {
  'controller':      '🗂  CONTROLLER',
  'strategist':      '🧭  STRATEGIST',
  'content-engine':  '✍️   CONTENT ENGINE',
  'closer':          '📞  CLOSER',
  'support-agent':   '💬  SUPPORT AGENT',
  'analyst':         '📊  ANALYST',
  'builder':         '🛠   BUILDER',
  'research-scout':  '🔍  RESEARCH SCOUT',
  'finance-monitor': '💰  FINANCE MONITOR',
};

function printMemberHeader(memberKey) {
  console.log(`\n${DLINE}`);
  console.log(`  ${LABELS[memberKey] || memberKey.toUpperCase()}`);
  console.log(`${DLINE}\n`);
}

function printInfo(msg)    { console.log(`\n  ℹ  ${msg}`); }
function printWarn(msg)    { console.log(`\n  ⚠  ${msg}`); }
function printSuccess(msg) { console.log(`\n  ✅  ${msg}`); }

// ── CLI args ──────────────────────────────────────────────────────────────────

function parseArgs() {
  const args = process.argv.slice(2);
  const result = { member: null, mode: null };

  for (const arg of args) {
    const [key, val] = arg.replace(/^--/, '').split('=');
    if (key === 'member') result.member = val;
    if (key === 'mode')   result.mode   = val;
  }
  return result;
}

// ── Readline helper ───────────────────────────────────────────────────────────

function createRL() {
  return readline.createInterface({ input: process.stdin, output: process.stdout });
}

function ask(rl, question) {
  return new Promise(resolve => rl.question(question, resolve));
}

// ── Member menu ───────────────────────────────────────────────────────────────

function printMemberMenu() {
  console.log(`\n${LINE}`);
  console.log('  Pilih member berikutnya:\n');
  Object.keys(MEMBERS).forEach((key, i) => {
    console.log(`  ${String(i + 1).padStart(2)}. ${LABELS[key] || key}`);
  });
  console.log(`\n   0. Selesai / Exit`);
  console.log(LINE);
}

function resolveMemberFromInput(input) {
  const trimmed = input.trim();

  // Angka
  const idx = parseInt(trimmed, 10);
  if (!isNaN(idx) && idx >= 1 && idx <= Object.keys(MEMBERS).length) {
    return Object.keys(MEMBERS)[idx - 1];
  }

  // Nama / alias
  const key = ALIASES[trimmed.toLowerCase()];
  if (key && MEMBERS[key]) return key;

  return null;
}

// ── Modes ─────────────────────────────────────────────────────────────────────

function buildModeInput(mode) {
  const modes = {
    'session':        'START SESSION — jalankan session start protocol.',
    'weekly-debrief': 'WEEKLY DEBRIEF — jalankan weekly team debrief protocol.',
    'triage':         'TRIAGE — berikan forced-rank top 3 hal yang harus saya kerjakan dalam 2 jam berikutnya.',
  };
  return modes[mode] || null;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const cliArgs = parseArgs();
  const rl = createRL();

  console.log(`\n${DLINE}`);
  console.log('  🤖  AI Employee Framework Orchestrator');
  console.log('      Claude Code CLI · OAuth · no API key required');
  console.log(DLINE);

  // Validasi constitution
  if (!fs.existsSync(CONSTITUTION)) {
    console.error(`\n❌  CONSTITUTION.md tidak ditemukan di:\n    ${CONSTITUTION}`);
    console.error('\n    Isi file tersebut terlebih dahulu sebelum menjalankan orchestrator.');
    process.exit(1);
  }

  // Member awal
  let currentMember = cliArgs.member || 'controller';
  if (!MEMBERS[currentMember]) {
    printWarn(`Member "${currentMember}" tidak dikenal. Pakai controller.`);
    currentMember = 'controller';
  }

  // Input awal
  let currentInput;
  if (cliArgs.mode && buildModeInput(cliArgs.mode)) {
    currentInput = buildModeInput(cliArgs.mode);
    printInfo(`Mode: ${cliArgs.mode}`);
  } else {
    console.log('\n  Ketik tujuan atau task untuk hari ini.');
    console.log('  Contoh: "Saya mau buat konten tentang rebranding untuk Instagram"\n');
    currentInput = await ask(rl, '> ');
  }

  // ── Loop utama ────────────────────────────────────────────────────────────

  while (true) {
    printMemberHeader(currentMember);
    process.stdout.write('⏳ Sedang diproses...\n\n');

    let output;
    try {
      output = runClaude(currentMember, currentInput);
    } catch (err) {
      printWarn(`Error saat menjalankan ${currentMember}:`);
      console.error(`  ${err.message}`);

      const retry = await ask(rl, '\n  Coba lagi? [y/N] ');
      if (retry.toLowerCase() === 'y') continue;
      break;
    }

    console.log(output);

    // ── Auto-detect handoff ─────────────────────────────────────────────────

    const handoff = detectHandoff(output);

    if (handoff) {
      console.log(`\n${LINE}`);
      printInfo(`Handoff terdeteksi → ${LABELS[handoff.memberKey] || handoff.memberKey}`);

      const confirm = await ask(rl, '  Auto-route sekarang? [Y/n] ');

      if (confirm.toLowerCase() !== 'n') {
        currentMember = handoff.memberKey;
        currentInput  = handoff.envelope;
        continue;
      }
    }

    // ── Routing manual ──────────────────────────────────────────────────────

    printMemberMenu();
    const next = await ask(rl, '\n  Pilihan: ');

    if (!next || next.trim() === '0') break;

    const nextMember = resolveMemberFromInput(next);
    if (!nextMember) {
      printWarn(`Member "${next}" tidak dikenal. Kembali ke controller.`);
      currentMember = 'controller';
      currentInput  = await ask(rl, '\n  Apa yang ingin kamu sampaikan ke controller?\n> ');
      continue;
    }

    currentMember = nextMember;

    console.log(`\n  Apa yang ingin kamu sampaikan ke ${LABELS[nextMember] || nextMember}?`);
    console.log('  (Atau tekan Enter untuk meneruskan output di atas sebagai input)\n');
    const nextInput = await ask(rl, '> ');
    currentInput = nextInput.trim() || output;
  }

  // ── Selesai ───────────────────────────────────────────────────────────────

  printSuccess('Sesi selesai.');
  console.log(`\n  Tips: Update CONSTITUTION.md jika ada angka atau prioritas yang berubah.`);
  console.log(`  Command: /update-metrics atau /sync-constitution di Claude Code.\n`);

  rl.close();
}

main().catch(err => {
  console.error('\n❌ Fatal error:', err.message);
  process.exit(1);
});
