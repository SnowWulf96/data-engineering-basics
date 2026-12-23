// Plain-language prerequisite explanations and primary reading links.
export const concepts = [
  {
    "id": "data-engineering-sources-and-consumers",
    "title": "Data engineering, sources, and consumers",
    "pattern": "engineer|source|consumer|lifecycle",
    "explanation": "Data engineering builds and operates the paths that move data from where it originates to where people or systems use it. A source supplies records; a consumer relies on the resulting dataset. Correctness includes meaning, availability, and recoverability, not just moving bytes.",
    "example": "A shop database supplies orders; a reporting team consumes validated daily revenue.",
    "reading": "https://learn.microsoft.com/en-us/azure/architecture/data-guide/"
  },
  {
    "id": "grain-keys-and-records",
    "title": "Grain, keys, and records",
    "pattern": "grain|key|record|row",
    "explanation": "Grain states exactly what one row represents. A key identifies that thing or event. A record is the group of fields about it. Decide the grain before joining or summing so that one real event is not counted several times.",
    "example": "One order may have three lines. Order grain and order-line grain answer different questions.",
    "reading": "https://www.postgresql.org/docs/current/ddl-constraints.html"
  },
  {
    "id": "csv-json-parquet-and-columnar-storage",
    "title": "CSV, JSON, Parquet, and columnar storage",
    "pattern": "CSV|JSON|Parquet|columnar|format",
    "explanation": "CSV stores text fields in rows; JSON expresses nested objects and arrays. Parquet is a typed binary columnar file format: values from the same column are organised together, allowing readers to avoid some unrelated columns and compress repeated patterns. The format alone does not guarantee valid business data.",
    "example": "A report reading two columns from a wide Parquet dataset may read less data than a full-row text scan, depending on the reader and layout.",
    "reading": "https://parquet.apache.org/docs/overview/"
  },
  {
    "id": "sql-filtering-grouping-and-joins",
    "title": "SQL filtering, grouping, and joins",
    "pattern": "SQL|WHERE|GROUP|JOIN|aggregat",
    "explanation": "SQL queries select and combine stored rows. Filtering keeps rows matching a condition, grouping summarises rows at a chosen grain, and a join combines related rows. Each operation can change which records or how many records appear in the result.",
    "example": "A LEFT JOIN retains customers with no orders; placing a right-side condition in WHERE can remove those unmatched rows.",
    "reading": "https://www.postgresql.org/docs/current/queries-table-expressions.html"
  },
  {
    "id": "etl-elt-and-transformations",
    "title": "ETL, ELT, and transformations",
    "pattern": "ETL|ELT|transform|ingest",
    "explanation": "Extract means obtaining source data, load means placing it in a destination, and transform means changing its structure or meaning for a purpose. ETL transforms before the main target load; ELT loads before transforming there. Real systems can combine the two patterns.",
    "example": "Load raw order records, then calculate governed reporting tables inside a warehouse: that is a common ELT shape.",
    "reading": "https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/etl"
  },
  {
    "id": "pagination-cursors-and-checkpoints",
    "title": "Pagination, cursors, and checkpoints",
    "pattern": "pagination|page|cursor|checkpoint",
    "explanation": "Pagination splits a result into pages. A cursor or continuation token tells a client how to request the next page. A checkpoint records safely completed progress for recovery; it should not advance past data that failed to commit.",
    "example": "After storing pages 1 and 2 successfully, save their agreed continuation point. Do not report the extraction complete just because page 1 succeeded.",
    "reading": "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design#filter-and-paginate-data"
  },
  {
    "id": "incremental-loads-watermarks-and-cdc",
    "title": "Incremental loads, watermarks, and CDC",
    "pattern": "incremental|watermark|CDC|changed",
    "explanation": "An incremental load processes a change interval instead of rebuilding everything. An extraction watermark is a saved boundary such as a source version or timestamp; it is not the same thing as a streaming late-data watermark. CDC means change data capture: obtaining inserts, updates, and deletes as changes.",
    "example": "A timestamp query that reads only newer inserted rows can miss updates, deletions, and records arriving late unless its design handles them.",
    "reading": "https://learn.microsoft.com/en-us/azure/data-factory/concepts-change-data-capture"
  },
  {
    "id": "idempotency-and-safe-reruns",
    "title": "Idempotency and safe reruns",
    "pattern": "idempoten|rerun|replay",
    "explanation": "An operation is idempotent when repeating the same logical request has the same intended effect as applying it once. A safe rerun needs stable identities and a defined update policy. It does not mean the operation does no work or always returns the same response text.",
    "example": "Loading order 42 twice should not count two sales if both deliveries represent the same order event.",
    "reading": "https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply"
  },
  {
    "id": "schemas-contracts-validation-and-quarantine",
    "title": "Schemas, contracts, validation, and quarantine",
    "pattern": "schema|contract|valid|quarantine|clean",
    "explanation": "A schema describes fields and types. A data contract adds meaning, required values, keys, timing, ownership, and handling rules. Validation checks those promises. Quarantine keeps rejected records and their reasons available for investigation without treating them as trusted output.",
    "example": "A quantity can be an integer and still be invalid if it is negative. Preserve the original bad row and rejection reason so it can be corrected and replayed.",
    "reading": "https://learn.microsoft.com/en-us/azure/databricks/lakehouse/medallion"
  },
  {
    "id": "medallion-architecture-bronze-silver-gold",
    "title": "Medallion architecture: bronze, silver, gold",
    "pattern": "medallion|bronze|silver|gold|layer",
    "explanation": "Medallion architecture organises data by its processing purpose. Bronze preserves source evidence; silver applies agreed structure and quality rules; gold serves consumer-facing business models or measures. The layer names are conventions, not automatic quality guarantees.",
    "example": "An order payload lands in bronze, a typed and deduplicated order becomes silver, and daily sales by product becomes a gold model. Validation still belongs at every boundary.",
    "reading": "https://learn.microsoft.com/en-us/azure/databricks/lakehouse/medallion"
  },
  {
    "id": "facts-dimensions-and-measures",
    "title": "Facts, dimensions, and measures",
    "pattern": "fact|dimension|measure",
    "explanation": "A fact records a business event or observation at a declared grain. A dimension describes the things used to filter or group those facts. A measure is a quantity or calculation, such as quantity sold or total revenue. Some measures can be added across one dimension but not another.",
    "example": "A sale line is a fact; product and customer descriptions are dimensions. A daily account balance should not be added across days to claim total money held.",
    "reading": "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema"
  },
  {
    "id": "star-schemas-and-snowflake-schemas",
    "title": "Star schemas and snowflake schemas",
    "pattern": "star|snowflake|normalis",
    "explanation": "A star schema connects a fact table directly to descriptive dimension tables. A snowflake schema splits part of a dimension into related tables, such as product and category. This is a modelling pattern; Snowflake the platform is a separate product name.",
    "example": "Sales joins to product and date in a star. Moving category details to a related category table makes that part a snowflake; the sales fact grain stays the same.",
    "reading": "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema"
  },
  {
    "id": "business-keys-surrogate-keys-and-conformed-dimensions",
    "title": "Business keys, surrogate keys, and conformed dimensions",
    "pattern": "business.key|surrogate|shared.dimension|conformed",
    "explanation": "A business key comes from a source or real-world identifier. A surrogate key is an assigned identifier used by the model. A conformed dimension uses agreed identities and meanings across models, so reports can compare the same thing consistently.",
    "example": "Two source systems can both use customer code 7 for different people. A warehouse must preserve source context rather than assuming those numbers identify one person.",
    "reading": "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema"
  },
  {
    "id": "slowly-changing-dimensions-scd-type-1-and-type-2",
    "title": "Slowly changing dimensions: SCD Type 1 and Type 2",
    "pattern": "slowly.changing|SCD|Type 1|Type 2|effective",
    "explanation": "Slowly changing dimensions describe how a model handles changing descriptive attributes. Type 1 overwrites the previous value. Type 2 keeps dated versions, commonly with a distinct surrogate key for each version, so historical facts can retain the appropriate description.",
    "example": "A Type 2 customer row can preserve which region applied when an order happened, rather than moving every past order to the customer’s current region.",
    "reading": "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema#slowly-changing-dimensions"
  },
  {
    "id": "orchestration-dags-and-dependencies",
    "title": "Orchestration, DAGs, and dependencies",
    "pattern": "orchestrat|dependenc|DAG|schedule",
    "explanation": "Orchestration coordinates tasks and their execution state. A dependency says one task needs another’s successful output. A DAG is a directed acyclic graph: arrows represent dependencies, and following them must not loop back to the start. A schedule says when to consider running work.",
    "example": "Transform orders after ingestion succeeds, then publish after quality checks succeed. Starting all three at midnight does not express those dependencies.",
    "reading": "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html"
  },
  {
    "id": "retries-backoff-and-transient-failures",
    "title": "Retries, backoff, and transient failures",
    "pattern": "retry|retries|backoff|transient",
    "explanation": "A retry repeats a failed attempt. A transient failure may disappear, such as a brief network outage; a permanent validation error needs a correction. Backoff increases the delay between attempts. Attempts and total waiting need limits, and repeated side effects must be safe.",
    "example": "Retrying an unavailable read can help; endlessly retrying an invalid field value will not repair the record.",
    "reading": "https://learn.microsoft.com/en-us/azure/architecture/patterns/retry"
  },
  {
    "id": "backfills-and-logical-intervals",
    "title": "Backfills and logical intervals",
    "pattern": "backfill|interval|rebuild",
    "explanation": "A backfill processes a chosen past interval to fill a gap or rebuild corrected results. The logical interval describes which source period the run is responsible for, rather than when the computer happens to execute it. Reruns need a defined replace/merge policy.",
    "example": "A run performed today can rebuild yesterday’s orders. It should not quietly use today’s date for the reporting partition.",
    "reading": "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html"
  },
  {
    "id": "reconciliation-freshness-and-publication-gates",
    "title": "Reconciliation, freshness, and publication gates",
    "pattern": "reconcil|freshness|publish|gate",
    "explanation": "Reconciliation compares results with expected identities, counts, or business totals. Freshness measures whether the available data is recent enough for its use. A publication gate withholds consumer-ready status when required evidence is missing. Successful execution alone proves neither completeness nor recency.",
    "example": "A green pipeline that loaded only 90 of 100 expected orders is incomplete. A correct table last refreshed a week ago may still be too stale for today’s report.",
    "reading": "https://learn.microsoft.com/en-us/azure/architecture/data-guide/"
  },
  {
    "id": "partitions-batch-streaming-and-event-time",
    "title": "Partitions, batch, streaming, and event time",
    "pattern": "partition|batch|stream|event.time|late",
    "explanation": "A partition divides data into manageable parts; the partition meaning depends on the storage or processing system. Batch processes bounded collections. Streaming processes ongoing arrivals. Event time says when a real-world event occurred; processing time says when a system handled it.",
    "example": "An order created at 23:59 can arrive after midnight. A streaming design needs an explicit policy for that late arrival.",
    "reading": "https://spark.apache.org/docs/latest/streaming/index.html"
  },
  {
    "id": "governance-lineage-and-recovery",
    "title": "Governance, lineage, and recovery",
    "pattern": "govern|lineage|access|recovery|capstone",
    "explanation": "Governance assigns ownership, definitions, and handling rules. Lineage records where data came from and how transformations led to an output. Recovery restores a usable service or dataset after a failure, with tested procedures and acceptable loss/time objectives.",
    "example": "A revenue total should have an owner, traceable source events, authorised consumers, and a way to rebuild or restore it after a bad release.",
    "reading": "https://learn.microsoft.com/en-us/azure/architecture/data-guide/"
  }
];
