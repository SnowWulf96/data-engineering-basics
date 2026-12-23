# Adversarial review

The course was reviewed for unsafe simplifications as well as runnable correctness.

- SQL retains an intentionally unmatched customer so inner joins cannot silently pass the final mart check. Grouped totals reconcile to the paid population of 95.
- Tests cover empty inputs, interval boundaries, duplicates across and within batches, older late versions, repeated ingestion, missing fields, Boolean values masquerading as integers, and totals that match despite invalid records.
- Ingestion lessons state cursor assumptions, timestamp boundary risks, delete handling, and the need to commit output before advancing progress.
- Streaming examples distinguish local deduplication from a complete stateful engine and avoid unconditional end-to-end exactly-once claims.
- Governance examples explicitly distinguish field minimisation from anonymisation and authentication. Recovery includes both code and data plans.
- Publication is a tested decision model; the lessons explain that real atomicity must come from the platform, not several unrelated file replacements.
- The browser runtime packages sqlite3 separately. It is loaded explicitly and its in-memory connections are closed after use.
- Both courses share the fixes for the skip link, stale worker messages, storage corruption, infinite-loop cancellation, and preserving output when answering quizzes.

All 32 examples and 32 solutions execute under pinned Pyodide 0.27.7, including SQLite. All 32 unfinished starters are rejected. Six runnable counterexamples cover lost join matches, inclusive interval boundaries, total-only quality checks, overlapping SCD boundary matches, Cartesian category joins, and inventory balances incorrectly added across dates. All 23 cheat-sheet programs execute with their own fixtures. This makes 125 execution checks. Ten Node tests also cover the learning engine, diagrams, fixtures, and preserving existing progress. Native GitHub Actions checks the curriculum on each push.

The architecture extension distinguishes medallion layers from table models and environments, snowflake schemas from the Snowflake product, Type 1 current-state reporting from Type 2 historical reporting, and additive event measures from semi-additive balances. Diagrams name relationships and sample data matches the executable fixture. Custom-schema reference examples use each lesson's own setup instead of the original shop tables.

Live browser verification covered SQL practice output, acceptance of a correct query, preserving output after answering a quiz, and mobile lesson-menu navigation. SQL exercises include readable sample tables with horizontal scrolling on small screens.

Limits: this is a beginner teaching environment, not a deployed data platform. Exercise checks catch the specified mistakes, not every possible incorrect program. Cross-engine SQL behaviour and real cloud performance need separate validation. Progress stays in this browser.

## Focused concept guides

All 32 lessons link to optional guides. Twenty course guides explain the relevant terminology with concrete examples and primary reading. Definitions open on separate pages and link back to the lesson; the shared editor preserves code, input, and output when returning. Every page includes a Learning hub link. The current recorded run passed 125 execution checks and 10 engine/metadata tests. The [central review](https://github.com/SnowWulf96/data-learning-hub/blob/main/REVIEW.md) records current rendering and publication checks.
