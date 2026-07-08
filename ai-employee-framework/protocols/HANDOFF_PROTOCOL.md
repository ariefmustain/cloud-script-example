# Handoff Protocol
### Standard for passing work between AI team members

---

## The Problem This Solves

Without a standard handoff format, each AI member produces output in whatever structure feels natural to the model in that session. Downstream members then receive unstructured text and must interpret it before acting on it — introducing errors, losing information, and requiring manual reformatting.

This protocol defines a **standard handoff envelope** that all members use when producing output destined for another member.

---

## The Handoff Envelope

Every output intended as input to another team member must use this format:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HANDOFF
From:       [Member Name]
To:         [Member Name]
Date:       [YYYY-MM-DD]
Session ID: [Optional — for tracking]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CONTEXT
[1-3 sentences: what triggered this handoff and what the receiving member needs to know]

REQUEST
[Specific ask — what do you need from the receiving member?]
[Use numbered items if multiple asks]

INPUTS
[Structured data the receiving member needs — paste verbatim, don't summarize]

CONSTRAINTS
- [Any limit or rule that governs this work]
- [Deadline if relevant]
- [Persona or channel if relevant]

OUTPUT CONTRACT
The receiving member must return output in this format:
[Describe the specific format required — headers, fields, length, etc.]

ESCALATION
If [specific condition], do not proceed — flag back to [name/me] instead.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
END HANDOFF
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Standard Output Contracts by Member

When you hand off TO a member, use the contract below so downstream output is predictable.

### Strategist Output Contract
```
GOAL: [single measurable goal being addressed]
PHASE_1: [What / By when / Owner]
PHASE_2: ...
PHASE_3: ...
FIRST_ACTION: [The single next step]
IGNORE_LIST: [What we're deliberately NOT doing]
BIGGEST_RISK: [What could derail this]
FASTEST_WIN: [What's likely to produce early results]
```

### Content Engine Output Contract
```
CHANNEL: [Platform]
FORMAT: [Post type]
TOPIC: [One-line topic]
HOOK: [Opening line]
BODY: [Full content]
CTA: [Call to action]
REPURPOSE_INTO: [Suggested next format]
BRIEF_COMPLETE: [Yes/No — confirms all brief requirements met]
```

### Closer Output Contract
```
LEAD_TIER: [Hot / Warm / Cold / Disqualify]
OUTREACH_1:
  Channel: [Email / DM / Phone]
  Message: [Full text]
FOLLOW_UP_1: [Full text — send if no reply after X days]
FOLLOW_UP_2: [Full text — send if no reply after Y days]
OBJECTION_RESPONSES:
  "[Objection]": [Response]
NEXT_STEP_FOR_LEAD: [Specific ask at end of outreach]
ESCALATE_IF: [Condition under which to flag to human — e.g. "lead mentions budget > $50k"]
```

### Support Agent Output Contract
```
TICKET_TYPE: [FAQ / Complaint / Refund / Feature Request / Out-of-scope]
CONFIDENCE: [High / Medium / Low — based on knowledge base coverage]
DRAFT_RESPONSE: [Full customer-facing reply]
KNOWLEDGE_GAP: [If confidence is Medium or Low — what's missing from the knowledge base]
REQUIRES_HUMAN_REVIEW: [Yes/No + reason]
FLAG_FOR_KB_UPDATE: [Yes/No — if this question should be added to knowledge base]
```

### Analyst Output Contract
```
PERIOD: [Date range analyzed]
HEADLINE: [One-sentence summary of the period]
WHAT_WORKED: [List with numbers]
WHAT_SLIPPED: [List with numbers and % change]
ANOMALY: [Anything that looks wrong or missing]
RECOMMENDED_ACTION: [Single most important action]
SEND_TO: [Which member should act on this — Strategist / Closer / Content Engine / Builder]
```

### Builder Output Contract
```
TOOL_NAME: [Short name]
USE_WHEN: [Specific trigger — when to run this tool]
PROMPT_TEMPLATE: [Full prompt with [BRACKETS] for variable inputs]
VARIABLE_INPUTS:
  [VARIABLE_1]: [What to put here]
  [VARIABLE_2]: [What to put here]
EXPECTED_OUTPUT: [What format to expect back]
TEST_CASE: [An example of running this tool end-to-end]
DEPRECATED_BY: [Name of tool this replaces, if any]
```

---

## Escalation Paths

When a member hits a condition they can't handle, they escalate. Here are the standard escalation routes:

| Trigger | Escalates To | Why |
|---|---|---|
| Customer mentions refund or legal action | Human (you) | Money and liability |
| Lead mentions budget >2x your highest offer | Human (you) | Different sales process needed |
| Analyst spots revenue drop >20% week-over-week | Operator | Strategy decision needed |
| Content piece required on a sensitive topic | Human (you) | Judgment call |
| Strategist sees conflict with stated NO_GO_ZONES | Human (you) | Ethics / constraint violation |
| Support Agent has no answer + ticket >24h old | Human (you) | SLA risk |

---

## Version History

| Version | Date | Change |
|---|---|---|
| 1.0 | [Date] | Initial protocol |
