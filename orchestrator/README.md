# AI Employee Orchestrator

Menjalankan AI Employee Framework secara otomatis menggunakan **Claude Code CLI**.  
Tidak perlu `ANTHROPIC_API_KEY` — menggunakan OAuth session yang sudah ada dari `claude login`.

---

## Prasyarat

```bash
# 1. Pastikan Claude Code CLI sudah terinstall
claude --version

# 2. Pastikan sudah login via OAuth
claude login

# 3. Pastikan Node.js >= 18
node --version

# 4. Pastikan CONSTITUTION.md sudah diisi
# Edit: ai-employee-framework/CONSTITUTION.md
```

---

## Cara Pakai

```bash
# Dari root repo:

# Session harian (mulai dari Controller)
node orchestrator/index.js

# Mode khusus
node orchestrator/index.js --mode=session         # Session start protocol
node orchestrator/index.js --mode=weekly-debrief  # Weekly debrief
node orchestrator/index.js --mode=triage          # Prioritas darurat

# Langsung ke member tertentu
node orchestrator/index.js --member=strategist
node orchestrator/index.js --member=analyst
node orchestrator/index.js --member=closer

# Atau via npm scripts (dari dalam folder orchestrator):
cd orchestrator
npm run session
npm run weekly-debrief
npm run strategist
npm run analyst
```

---

## Cara Kerja

```
User input
    │
    ▼
Controller (claude CLI, system-prompt = CONSTITUTION + role file)
    │
    │  Output mengandung HANDOFF envelope?
    ├─ Ya → Auto-route ke member berikutnya (konfirmasi dulu)
    │         └→ Member baru dijalankan dengan envelope sebagai input
    │
    └─ Tidak → Tampilkan menu, pilih member manual
```

Setiap member call = satu subprocess `claude --print`:

```bash
# Yang dijalankan di balik layar untuk tiap member:
claude --print \
  --system-prompt-file /tmp/ai-employee-{member}-{timestamp}.txt \
  --output-format text \
  "{user_message}"
```

System prompt = gabungan dari:
- Role file member (`ai-employee-framework/roles/XX-MEMBER.md`)
- Constitution (`ai-employee-framework/CONSTITUTION.md`)
- Handoff Protocol (`ai-employee-framework/protocols/HANDOFF_PROTOCOL.md`)

---

## Perbedaan dengan Manual Claude Projects

| | Manual (Claude Projects) | Orchestrator |
|---|---|---|
| Routing | Copy-paste Handoff Envelope manual | Otomatis via handoff detection |
| Context | Upload CONSTITUTION.md per Project | Baca langsung dari file, selalu terbaru |
| Auth | OAuth via browser | OAuth via `claude login` CLI |
| API key | Tidak perlu | Tidak perlu |
| State | Tersebar di 9 Projects | Satu file `CONSTITUTION.md` di git |

---

## Troubleshooting

**`claude: command not found`**  
→ Install Claude Code: https://claude.ai/code

**`Error: CONSTITUTION.md tidak ditemukan`**  
→ Isi file `ai-employee-framework/CONSTITUTION.md` terlebih dahulu.  
→ Gunakan contoh di `ai-employee-framework/examples/` sebagai referensi.

**Response terpotong atau timeout**  
→ Default timeout 5 menit. Edit `opts.timeout` di `index.js` jika perlu lebih lama.

**Handoff tidak terdeteksi padahal ada**  
→ Pastikan member output menggunakan format dari `HANDOFF_PROTOCOL.md` (dengan baris `To:` di dalam blok `HANDOFF...END HANDOFF`).
