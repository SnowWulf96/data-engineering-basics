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

All 24 examples and 24 solutions execute under pinned Pyodide 0.27.7, including the actual SQLite module. All 24 unfinished starters are rejected. Node tests cover the learning engine. Native GitHub Actions also checks the Python/SQL curriculum on each push.

Limits: this is a beginner teaching environment, not a deployed data platform. Exercise checks catch the specified mistakes, not every possible incorrect program. Cross-engine SQL behaviour and real cloud performance need separate validation. Progress stays in this browser.
