# Data Engineering Basics

[Explore every course in the learning hub](https://snowwulf96.github.io/data-learning-hub/).

**Learn here: https://snowwulf96.github.io/data-engineering-basics/**

A vendor-neutral beginner course with 32 lessons in ten modules:

1. Data lifecycle, grain, keys, and file formats.
2. SQL filtering, aggregation, joins, and missing references.
3. Pagination, incremental extraction, and idempotent writes.
4. Cleaning, dimensional models, and layered transformations.
5. Medallion architecture: bronze, silver, gold, validation, quarantine, replay, and business marts.
6. Dimensional modelling: star and snowflake schemas, business and surrogate keys, conformed and role-playing dimensions, SCD Types 1/2, fact patterns, and measure additivity.
7. Dependencies, bounded retries, and backfills.
8. Contracts, reconciliation, and freshness.
9. Storage, partitions, streaming, governance, lineage, and recovery.
10. A three-part shop pipeline: versioned ingestion, a daily revenue mart, and a publication gate.

Twenty optional concept guides explain unfamiliar terms using course examples and official documentation. Guide links return to the lesson without losing edited code or output. Related techniques stay grouped around useful tasks.

Every lesson includes runnable examples, a checked exercise, hints, a worked solution, and a quiz. The course also includes a playground, searchable reference, downloadable code, and browser-local progress. Start with [Python Basics](https://snowwulf96.github.io/python-basics/) if Python lists, dictionaries, loops, and functions are new to you.

## How the exercises work

All data is fictional and local. SQL uses an in-memory SQLite database loaded with the documented sample tables. Python exercises model decisions such as deduplication and publication; they do not connect to actual cloud services, Airflow, or Spark. SQL dialects and real platform guarantees vary.

The pinned Pyodide 0.27.7 runtime and its SQLite module load from jsDelivr on first use. This needs internet and downloads several megabytes. Execution runs in a worker, supports Stop, and has a 15-second execution limit after loading. Each run gets a fresh namespace and temporary working folder. Files and databases are discarded after the run. The playground accepts Python; SQL reference examples are wrapped in a self-contained Python/SQLite script when opened there.

Progress and practice drafts live in localStorage on this browser. They do not sync across devices. Clearing browser data clears progress. Download code you want to keep. This educational runtime is not a security boundary for untrusted code. Do not paste secrets.

## Local development

Use Node.js 22+ and Python 3. No npm dependencies are required.

```sh
npm run dev
npm test
npm run test:python
npm run build
```

Open http://127.0.0.1:4173. Use HTTP rather than opening index.html as a file. The static build is in dist/. Relative assets and hash routes support the GitHub Pages repository path.

Content is in curriculum.js and architecture-lessons.js; site metadata is in course.js. The test harness runs every example, worked solution, and cheat-sheet program, confirms unfinished starters fail, and rejects deliberately wrong counterexamples. Node tests cover diagrams, custom table fixtures, old progress compatibility, routes, imports, storage validation, persistence, cancellation, concurrent execution, and stale worker messages. Validators provide teaching feedback rather than proving arbitrary programs correct.

## Publishing

The workflow checks and builds on pull requests and pushes. Main-branch pushes publish to GitHub Pages. Settings → Pages → Source must be GitHub Actions. No paid cloud resources are needed for this course.

Official follow-up reading: [SQLite SELECT](https://www.sqlite.org/lang_select.html), [Airflow DAGs](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html), [PostgreSQL transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html), and [Spark streaming](https://spark.apache.org/docs/latest/streaming/index.html).
