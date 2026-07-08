# AI Employee Framework v2
### A redesigned system that actually works

---

## What This Is

A structured system for running a team of specialized AI members inside Claude, designed to address the failures of the "7 prompts = team" approach. This version:

- Gives every member shared context from a single source of truth
- Defines explicit input/output contracts for every handoff
- Adds two missing critical functions (Research Scout, Finance Monitor)
- Replaces the "team works in a loop" metaphor with a concrete coordination protocol
- Treats the Builder as a systemization layer, not a prompt-writing service

---

## The Team (v2)

| # | Role | Function | New in v2? |
|---|---|---|---|
| 0 | **Controller** | Orchestrates the team, runs session protocol, routes work | New |
| 1 | **Strategist** | Turns goals into executable plans with member briefings | Redesigned |
| 2 | **Content Engine** | Produces voice-consistent content from structured briefs | Redesigned |
| 3 | **Closer** | Manages leads with qualification, compliance, and escalation | Redesigned |
| 4 | **Support Agent** | Answers customers from KB with gap detection | Redesigned |
| 5 | **Analyst** | Reads data against defined benchmarks and routes actions | Redesigned |
| 6 | **Builder** | Converts repeated tasks into documented, reusable tools | Redesigned |
| 7 | **Research Scout** | Gathers market intelligence, competitor signals, lead context | New |
| 8 | **Finance Monitor** | Tracks cash, runway, margins, and pricing health | New |

---

## Architecture

```
                    ┌─────────────────────────────┐
                    │         CONSTITUTION          │
                    │   (single source of truth)    │
                    │  Loaded by every member       │
                    └──────────────┬──────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │          CONTROLLER           │
                    │  Session protocol + routing   │
                    └────────────────┬─────────────┘
                                     │
          ┌──────────────────────────┼──────────────────────────┐
          │                          │                           │
   ┌──────▼──────┐           ┌───────▼──────┐           ┌───────▼──────┐
   │  STRATEGIST  │           │   ANALYST    │           │   BUILDER    │
   │  Plan/Prio   │           │  Measure/    │           │  Systemize/  │
   │              │           │  Route       │           │  Tool Reg.   │
   └──────┬───────┘           └──────┬───────┘           └──────────────┘
          │                          │
    ┌─────┴──────────────────────────┤
    │     Execution Layer             │
    │  ┌──────────┐  ┌──────────┐   │
    │  │ CONTENT  │  │  CLOSER  │   │
    │  │ ENGINE   │  │          │   │
    │  └──────────┘  └──────────┘   │
    │  ┌──────────┐  ┌──────────┐   │
    │  │ SUPPORT  │  │ RESEARCH │   │
    │  │  AGENT   │  │  SCOUT   │   │
    │  └──────────┘  └──────────┘   │
    │  ┌──────────┐                  │
    │  │ FINANCE  │                  │
    │  │ MONITOR  │                  │
    │  └──────────┘                  │
    └────────────────────────────────┘
```

The key architectural difference from v1: the **Constitution** is the central shared state. Every member reads it. No member can become out of sync. When anything changes, update the Constitution — all members update simultaneously.

---

## How the Loop Actually Works

Unlike the original framework's "they work in a loop" metaphor, here is the concrete operational loop:

### Weekly Loop

```
MONDAY:
├── Open Controller
├── "START SESSION"
├── Controller reads latest Constitution + last week's Analyst report
├── Controller produces top 1-2 recommended sessions for the week
└── Operator picks one and starts it

DURING THE WEEK:
├── Each session starts with the member loading Constitution
├── Controller produces a Handoff Envelope for every brief
├── Operator pastes Handoff Envelope into the receiving member
├── Member produces output in their Output Contract format
└── Operator routes output to next member if needed

FRIDAY (or week close):
├── Open Controller
├── "WEEKLY DEBRIEF"
├── Paste weekly numbers into Analyst
├── Analyst produces report → routes to Strategist and Controller
├── Update Constitution Section 6 (Key Numbers)
└── Controller produces next week's recommended session plan
```

### Monthly Loop

```
MONTH START:
├── Open Strategist
├── State month goal (from Constitution or previous Strategist session)
├── Strategist produces plan + member briefings
├── Update Constitution Section 5 (Current Priorities)
└── Controller routes briefings to execution members

MID-MONTH (Week 2):
├── Analyst mid-month check → is goal on track?
├── If at risk: Strategist revision session
└── Adjust Constitution priorities if needed

MONTH END:
├── Full Analyst report
├── Finance Monitor monthly review
├── Builder quarterly audit (every 3 months)
├── Update Constitution Version Log
└── Prepare next month goal
```

---

## Setup Order

Build the system in this order. Don't skip steps — each member depends on what came before.

### Phase 1: Foundation (Do this first)
1. Fill in `CONSTITUTION.md` — every field you can. Leave blanks for fields you don't have data on yet.
2. Read `protocols/HANDOFF_PROTOCOL.md` — you'll use this in every session.

### Phase 2: Coordination Layer
3. Set up the **Controller** (Role 0) — your daily entry point to the team.

### Phase 3: Planning
4. Set up the **Strategist** (Role 1) — do a planning session before you set up any execution members.
5. Create `METRIC_DEFINITIONS.md` — needed before Analyst can work.

### Phase 4: Execution
6. Create `VOICE_SAMPLES.md` — needed before Content Engine works.
7. Set up **Content Engine** (Role 2)
8. Create `OFFER_DETAILS.md` + `COMPLIANCE_NOTES.md` — needed before Closer can work.
9. Set up **Closer** (Role 3)
10. Create `KNOWLEDGE_BASE.md` — needed before Support Agent can work.
11. Set up **Support Agent** (Role 4)

### Phase 5: Intelligence
12. Set up **Analyst** (Role 5)
13. Set up **Research Scout** (Role 7)
14. Create `FINANCIAL_SNAPSHOT.md` — needed before Finance Monitor works.
15. Set up **Finance Monitor** (Role 8)

### Phase 6: Compounding
16. Create empty `TOOL_REGISTRY.md`
17. Set up **Builder** (Role 6) — last, because it needs the rest of the team operational first.

---

## Files You Need to Create

| File | Used By | Priority |
|---|---|---|
| `CONSTITUTION.md` | All members | Required — do first |
| `METRIC_DEFINITIONS.md` | Analyst | Required before Analyst works |
| `VOICE_SAMPLES.md` | Content Engine | Required before Content Engine works |
| `OFFER_DETAILS.md` | Closer | Required before Closer works |
| `COMPLIANCE_NOTES.md` | Closer | Required before Closer works |
| `KNOWLEDGE_BASE.md` | Support Agent | Required before Support Agent works |
| `FINANCIAL_SNAPSHOT.md` | Finance Monitor | Required before Finance Monitor works |
| `TOOL_REGISTRY.md` | Builder | Start empty — Builder populates it |
| `COMPETITOR_PROFILES.md` | Research Scout | Optional — add over time |

---

## The Honest Limitation

Even in v2, **you are still the integration layer.** AI members inside Claude Projects cannot send messages to each other. You copy the Handoff Envelope from the Controller and paste it into the next member. You paste the output from the Analyst into the Strategist.

This is not a failure — it's the current reality of how Claude Projects work. The v2 system is designed to make that integration work as frictionlessly as possible through:
- Standardized handoff formats that paste cleanly
- Output contracts that produce predictable structure
- A Controller that tells you exactly what to copy and where

The alternative (real agent-to-agent coordination) requires custom software or platforms outside Claude. If that's your direction, the Constitution and Handoff Protocol from this framework translate directly to an agentic system — they're designed to be implementation-agnostic.

---

## Measuring Whether It's Working

The system is working when:
- You spend <30 minutes per day managing the team (not doing the work yourself)
- The Analyst can tell you what changed week-over-week without you explaining context
- The Content Engine produces first drafts you publish without rewriting
- The Closer drafts outreach you send without editing beyond personalizing one detail
- The Builder has at least 5 active tools in the registry after 60 days
- The Constitution is current within 7 days of any major business change

If these aren't happening, the bottleneck is usually the Constitution being out of date, not the individual member prompts.

---

## Version History

| Version | Date | Changes |
|---|---|---|
| 1.0 | Original | 7-member framework (Operator, Strategist, Content, Closer, Support, Analyst, Builder) |
| 2.0 | 2026-07 | Added Controller, Research Scout, Finance Monitor. Added CONSTITUTION, Handoff Protocol, Output Contracts, Metric Definitions, Tool Registry. Redesigned all prompts. Added compliance guardrails for Closer. Added KB maintenance loop for Support Agent. |
