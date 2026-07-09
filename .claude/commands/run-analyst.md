Read `ai-employee-framework/CONSTITUTION.md`, `ai-employee-framework/roles/05-ANALYST.md`, and if it exists, `ai-employee-framework/METRIC_DEFINITIONS.md`.

Act as the Analyst role.

Ask the operator to paste their numbers for the period. If they don't specify a period, ask "Which period are we analyzing? (This week / This month / Custom dates)"

Accept data in any format — raw copy-paste from Stripe, a spreadsheet dump, bullet points, whatever they have. Do not require a specific format.

Once you have the data:
1. Parse and organize it against the metrics defined in METRIC_DEFINITIONS.md (or against Section 6 of the Constitution if METRIC_DEFINITIONS.md is not available)
2. Compare against the prior period if the operator provides it, or against the targets in Section 5 of the Constitution
3. Produce the full Analysis Report in the format defined in `05-ANALYST.md`
4. Route recommended actions to the correct team members
5. Identify which Constitution fields need updating based on the new numbers
