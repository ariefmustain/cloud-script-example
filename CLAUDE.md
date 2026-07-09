# AI Employee Framework — Claude Code Workspace

This repository contains an AI Employee Framework v2 for running a coordinated team of specialized AI members.

## Quick Commands

| Command | What it does |
|---|---|
| `/start-session` | Daily session opener — Controller routes today's work |
| `/weekly-debrief` | Weekly team debrief — get status + next week plan |
| `/brief-member` | Generate a Handoff Envelope for any team member |
| `/run-strategist` | Full planning session with goal sharpening |
| `/run-analyst` | Paste in raw numbers — get a full analysis report |
| `/update-metrics` | Update Section 6 of Constitution with new numbers |
| `/sync-constitution` | Audit all Constitution sections for staleness |

## Team Members

| Role | File | Start here when... |
|---|---|---|
| Controller | `roles/00-CONTROLLER.md` | Every session start |
| Strategist | `roles/01-STRATEGIST.md` | Planning or prioritizing |
| Content Engine | `roles/02-CONTENT-ENGINE.md` | Need to produce content |
| Closer | `roles/03-CLOSER.md` | Working a lead or outreach |
| Support Agent | `roles/04-SUPPORT-AGENT.md` | Answering customer questions |
| Analyst | `roles/05-ANALYST.md` | Reading the numbers |
| Builder | `roles/06-BUILDER.md` | Systemizing a repeated task |
| Research Scout | `roles/07-RESEARCH-SCOUT.md` | Market or competitor intel |
| Finance Monitor | `roles/08-FINANCE-MONITOR.md` | Cash, runway, pricing review |

## Key Files

- `ai-employee-framework/CONSTITUTION.md` — The single source of truth. Update this first when anything changes.
- `ai-employee-framework/protocols/HANDOFF_PROTOCOL.md` — Standard format for all member-to-member transfers.
- `ai-employee-framework/FRAMEWORK_V2.md` — Full system documentation and setup guide.
- `ai-employee-framework/CRITICAL_REVIEW.md` — Analysis of the original framework and why v2 was designed differently.

## Daily Operating Flow

1. Run `/start-session` → Controller tells you what to focus on today
2. Run the relevant member slash command (e.g. `/run-strategist`, `/brief-member`)
3. Copy the Handoff Envelope output → paste into the corresponding Claude Project
4. Paste the member's output back here if routing to another member
5. End of week: run `/weekly-debrief` → update Constitution with `/update-metrics`

## Constitution Update Rule

**Always update `CONSTITUTION.md` before starting any session.** Every member reads it at session start. If it's stale, the member works from stale context. Run `/sync-constitution` at the start of each month.
