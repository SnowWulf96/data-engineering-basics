// Concepts and exercises are authored for this course; SQL uses local SQLite.
const medallionSource = ['Medallion architecture', 'https://learn.microsoft.com/en-us/azure/databricks/lakehouse/medallion'];
const modelSource = ['Star and snowflake models', 'https://learn.microsoft.com/en-us/power-bi/guidance/star-schema'];
const keysSource = ['Dimension surrogate keys', 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/dimension-surrogate-key/'];
const scdSource = ['Type 2 dimensions', 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/'];
const factsSource = ['Fact table patterns', 'https://www.kimballgroup.com/2008/11/fact-tables/'];

const salesRows = [[1,'A100',20260101,10,2,20],[2,'A100',20260101,20,1,15],[3,'A101',20260102,10,1,10],[4,'A102',20260102,30,3,30]];
const factSales = {name:'fact_sales',columns:['sale_key','order_id','date_key','product_key','quantity','sales_amount'],rows:salesRows,
  ddl:'CREATE TABLE fact_sales(sale_key INTEGER PRIMARY KEY, order_id TEXT, date_key INTEGER, product_key INTEGER, quantity INTEGER, sales_amount INTEGER)'};
const dimDate = {name:'dim_date',columns:['date_key','calendar_date'],rows:[[20260101,'2026-01-01'],[20260102,'2026-01-02']],
  ddl:'CREATE TABLE dim_date(date_key INTEGER PRIMARY KEY, calendar_date TEXT)'};
const starTables = [factSales,
  {name:'dim_product',columns:['product_key','product_name','category'],rows:[[10,'Tea','Drinks'],[20,'Mug','Home'],[30,'Coffee','Drinks']],
   ddl:'CREATE TABLE dim_product(product_key INTEGER PRIMARY KEY, product_name TEXT, category TEXT)'},dimDate];
const snowflakeTables = [factSales,
  {name:'dim_product',columns:['product_key','product_name','category_key'],rows:[[10,'Tea',100],[20,'Mug',200],[30,'Coffee',100]],
   ddl:'CREATE TABLE dim_product(product_key INTEGER PRIMARY KEY, product_name TEXT, category_key INTEGER)'},
  {name:'dim_category',columns:['category_key','category_name'],rows:[[100,'Drinks'],[200,'Home']],
   ddl:'CREATE TABLE dim_category(category_key INTEGER PRIMARY KEY, category_name TEXT)'},dimDate];
const historyTables = [
  {name:'customer_history',columns:['customer_key','customer_id','region','valid_from','valid_to'],
   rows:[[101,1,'North','2026-01-01','2026-02-01'],[102,1,'South','2026-02-01',null],[201,2,'West','2026-01-01',null]],
   ddl:'CREATE TABLE customer_history(customer_key INTEGER PRIMARY KEY, customer_id INTEGER, region TEXT, valid_from TEXT, valid_to TEXT)'},
  {name:'staged_sales',columns:['sale_id','customer_id','sale_date','amount'],rows:[[1,1,'2026-01-15',20],[2,1,'2026-02-01',30],[3,2,'2026-02-02',40]],
   ddl:'CREATE TABLE staged_sales(sale_id INTEGER PRIMARY KEY, customer_id INTEGER, sale_date TEXT, amount INTEGER)'}
];
const inventoryTables = [{name:'fact_inventory',columns:['snapshot_date','product_key','closing_stock'],
  rows:[['2026-01-01',10,10],['2026-01-01',20,4],['2026-01-02',10,6],['2026-01-02',20,5]],
  ddl:'CREATE TABLE fact_inventory(snapshot_date TEXT, product_key INTEGER, closing_stock INTEGER, PRIMARY KEY(snapshot_date,product_key))'}];

function databaseSetup(tables) {
  return `import sqlite3\nimport json\nconnection = sqlite3.connect(":memory:")\nfor table in json.loads(${JSON.stringify(JSON.stringify(tables))}):\n    connection.execute(table["ddl"])\n    placeholders = ",".join("?" for _ in table["columns"])\n    connection.executemany("INSERT INTO " + table["name"] + " VALUES (" + placeholders + ")", table["rows"])\n`;
}
const node = (id,title,lines,role='dimension') => ({id,title,lines,role});
const relationship = (from,to,label='many to one') => ({from,to,label});
const medallionDiagram = {
  kind:'layers',title:'One pipeline, three different responsibilities',
  description:'Data moves from source evidence, through validation, to useful consumer models. A failed check stops promotion; retained bronze supports replay.',
  nodes:[node('bronze','Bronze',['Source-shaped payloads','Source ID, arrival time, batch ID'],'bronze'),node('silver','Silver',['Typed, validated records','Declared grain and deduplication'],'silver'),node('gold','Gold',['Business models and metrics','Star or snowflake models can live here'],'gold')],
  relationships:[relationship('bronze','silver','parse, validate, reconcile'),relationship('silver','gold','model, aggregate, test')]
};
const starDiagram = {
  kind:'schema',title:'Star schema: dimensions connect directly to facts',
  description:'One fact row is one sales line. Several sales lines may reference one product or one date. Dimension keys are unique.',
  nodes:[node('sales','fact_sales',['sale_key — sales-line identity','date_key, product_key','quantity, sales_amount'],'fact'),node('product','dim_product',['product_key — unique','product_name, category']),node('date','dim_date',['date_key — unique','calendar_date'])],
  relationships:[relationship('sales','product'),relationship('sales','date')]
};
const snowflakeDiagram = {
  kind:'schema',title:'Snowflake schema: a dimension has another dimension',
  description:'Category is stored once in dim_category. A sales-to-category query follows fact_sales → dim_product → dim_category.',
  nodes:[node('sales','fact_sales',['sale_key, date_key, product_key','quantity, sales_amount'],'fact'),node('product','dim_product',['product_key — unique','product_name, category_key']),node('category','dim_category',['category_key — unique','category_name']),node('date','dim_date',['date_key — unique','calendar_date'])],
  relationships:[relationship('sales','product'),relationship('product','category'),relationship('sales','date')]
};

export function createArchitectureModules(make) {
  function lesson(config) {
    const item = make(config.id,config.title,config.paragraphs,config.analogy,config.takeaways,config.gotcha,config.example,
      config.prompt,config.starter,config.solution,config.tests,config.hints,config.question,config.options,config.correct || 0,config.tables ? 'sql' : 'python');
    if (config.tables) {
      // Replace the base shop tables and its introductory note as one unit.
      item.setup = databaseSetup(config.tables);
      item.tables = config.tables;
      item.paragraphs = [...config.paragraphs,'Inspect the tables below. Each run restores these sample records. Amounts use one currency and whole units in this exercise.'];
      item.steps = ['Read the diagram and sample tables; identify the grain and join keys.','Run the query and inspect the result.','Change a join, date boundary, or grouping and explain the difference.'];
    }
    return {...item,minutes:config.minutes || 12,diagram:config.diagram,sources:config.sources};
  }

  const overview = lesson({
    id:'medallion-architecture',title:'Medallion architecture: bronze, silver, gold',diagram:medallionDiagram,sources:[medallionSource],
    paragraphs:[
      'Medallion architecture organises data by responsibility and increasing readiness. Bronze keeps source evidence. Silver applies a reliable record-level contract. Gold presents models and measures that consumers understand. It is a design pattern, not a product you must buy.',
      'The layers describe how data becomes trustworthy; a star or snowflake schema describes how tables relate. These are compatible choices: a gold layer can hold a dimensional model. Gold can contain detailed facts as well as summaries, and validation belongs at every boundary.',
      'Choose layer contracts, ownership, retention, and failure rules. Record source identity and ingestion metadata in bronze so permitted reprocessing is possible. A rejected record needs a reason and a repair route. Merely naming three folders bronze, silver, and gold establishes none of these guarantees.'
    ],
    analogy:'Keep the original receipts, check them into a dependable ledger, then build the reports people use.',
    takeaways:['Medallion layers describe responsibilities, not table shapes.','Bronze preserves evidence; silver establishes a contract; gold serves consumers.','Gold can contain star or snowflake models, not only aggregates.'],
    gotcha:'Do not confuse medallion layers with dev/test/prod environments. Each environment can contain all three layers.',
    example:'layers = {"bronze":"original payload + source metadata", "silver":"validated order-line records", "gold":"sales facts, dimensions, and reports"}\nfor name, purpose in layers.items():\n    print(name, purpose)\n',
    prompt:'Set destinations to map original_payload to bronze, validated_orders to silver, and daily_revenue to gold. Print destinations.',
    starter:'destinations = {}\nprint(destinations)\n',
    solution:'destinations = {"original_payload":"bronze", "validated_orders":"silver", "daily_revenue":"gold"}\nprint(destinations)\n',
    tests:'assert destinations == {"original_payload":"bronze","validated_orders":"silver","daily_revenue":"gold"}, "Match evidence, contracted records, and consumer metrics to the correct layers."\nassert "bronze" in __output__, "Print the layer plan."',
    hints:['Use a dictionary with one key per output.','Preserve originals in bronze, establish trusted records in silver, and publish business metrics in gold.'],
    question:'Can a gold layer contain a star schema?',options:['Yes: layers and table models describe different design choices','No: gold must be one aggregate table','Only on a specific cloud platform']
  });

  const silver = lesson({
    id:'silver-quality-replay',title:'Silver: contracts, quarantine, and replay',diagram:medallionDiagram,sources:[medallionSource],
    paragraphs:[
      'A silver contract makes a row dependable: declare its grain, parse fields, check allowed values, resolve duplicates, and account for failures. Keep the permitted bronze evidence so a corrected transformation can rebuild silver without asking the source to recreate the past.',
      'In this small feed, order_id is a positive integer-like string, amount is a non-negative integer-like string, and duplicate IDs represent identical replays. Produce one typed order per ID and separately retain invalid records. Conflicting versions would need an additional version policy; this exercise does not invent one.',
      'A production promotion also needs durable writes, reconciliation, and a safe checkpoint protocol. A list in memory demonstrates the transformation only. A quarantine without monitoring and a repair owner can become silent data loss.'
    ],
    analogy:'Accept a checked receipt once, keep the original, and label a rejected receipt so someone can repair it.',
    takeaways:['A silver contract includes grain, types, duplicate policy, and rejection handling.','Replay should not create duplicate logical records.','Retain and account for rejected records.'],
    gotcha:'Do not turn invalid text into zero just to make a cast succeed. In SQLite, CAST of unsuitable numeric text can produce a misleading zero.',
    example:'bronze = [{"order_id":"101","amount":"20"},{"order_id":"101","amount":"20"},{"order_id":"102","amount":"bad"}]\nvalid, rejected, seen = [], [], set()\nfor raw in bronze:\n    try:\n        order_id, amount = int(raw["order_id"]), int(raw["amount"])\n        if order_id <= 0 or amount < 0:\n            raise ValueError("invalid business value")\n    except (KeyError, ValueError, TypeError):\n        rejected.append({"raw":dict(raw),"reason":"invalid order"})\n        continue\n    if order_id not in seen:\n        valid.append({"order_id":order_id,"amount":amount})\n        seen.add(order_id)\nprint(valid)\nprint(rejected)\n',
    prompt:'Define clean_orders(raw_rows) returning (valid, rejected). Parse positive order IDs and non-negative amounts from text; keep one valid record per ID, and put invalid original records in rejected. Preserve arrival order and do not mutate raw_rows. Duplicate IDs have identical payloads in this feed.',
    starter:'def clean_orders(raw_rows):\n    pass\n\nprint(clean_orders([{"order_id":"101","amount":"20"}]))\n',
    solution:'def clean_orders(raw_rows):\n    valid, rejected, seen = [], [], set()\n    for raw in raw_rows:\n        try:\n            order_id = int(raw["order_id"])\n            amount = int(raw["amount"])\n            if order_id <= 0 or amount < 0:\n                raise ValueError("invalid business value")\n        except (KeyError, ValueError, TypeError):\n            rejected.append(dict(raw))\n            continue\n        if order_id not in seen:\n            valid.append({"order_id":order_id,"amount":amount})\n            seen.add(order_id)\n    return valid, rejected\n\nprint(clean_orders([{"order_id":"101","amount":"20"}]))\n',
    tests:'import copy\n_source = [{"order_id":"101","amount":"20"},{"order_id":"101","amount":"20"},{"order_id":"102","amount":"bad"},{"order_id":"103","amount":"0"},{"order_id":"104","amount":"-1"},{"order_id":"0","amount":"5"},{}]\n_original = copy.deepcopy(_source)\n_valid, _rejected = clean_orders(_source)\nassert _valid == [{"order_id":101,"amount":20},{"order_id":103,"amount":0}], "Parse valid records and remove identical replays; zero is a valid amount."\nassert _rejected == [_source[2],_source[4],_source[5],_source[6]], "Account for every invalid original record in arrival order."\nassert _source == _original, "Preserve bronze evidence."\nassert clean_orders([]) == ([],[]), "Handle an empty batch."',
    hints:['Build valid, rejected, and a seen-ID set. Parse and validate before deduplicating.','Catch KeyError, ValueError, and TypeError. Copy invalid raw rows into rejected, and append a valid typed row only on its first ID.'],
    question:'A record fails the silver contract. What should happen?',options:['Change it to zero and publish it','Keep its source evidence and a rejection reason for repair','Discard it without a count'],correct:1
  });

  const gold = lesson({
    id:'gold-business-marts',title:'Gold: business models and consistent measures',sources:[medallionSource,modelSource],tables:starTables,diagram:starDiagram,
    paragraphs:[
      'A gold output translates trusted records into a business contract. State the population, grain, currency, time basis, and ownership of every measure. A dimensional mart may provide detailed sales facts and reusable dimensions, with derived summaries on top.',
      'Medallion architecture does not force each report to duplicate a different definition of revenue. Reuse an agreed model and reconcile its outputs. In this dataset every fact is an included sales line in one currency; total quantity is 7 and sales_amount totals 75.',
      'The example aggregates across all dates. Your exercise produces one row per date with both quantity and revenue. These are teaching measures; real revenue recognition, returns, discounts, and tax need an explicit business definition.'
    ],
    analogy:'Give the shop one agreed ledger and clearly labelled views, rather than a different calculator for every dashboard.',
    takeaways:['A gold model is a consumer-facing contract.','Declare the grain and population of every measure.','Reconcile summaries back to included detailed facts.'],
    gotcha:'Gold does not mean only totals. Keep appropriate detailed facts so consumers can explain and drill into a summary.',
    example:'SELECT SUM(quantity) AS units, SUM(sales_amount) AS revenue FROM fact_sales;',
    prompt:'Return calendar_date, total quantity, and total sales_amount. Join fact_sales to dim_date; group and order by calendar_date.',
    starter:'SELECT calendar_date FROM dim_date ORDER BY calendar_date;',
    solution:'SELECT d.calendar_date, SUM(f.quantity) AS units, SUM(f.sales_amount) AS revenue FROM fact_sales f JOIN dim_date d ON f.date_key=d.date_key GROUP BY d.calendar_date ORDER BY d.calendar_date;',
    tests:'assert rows == [("2026-01-01",3,35),("2026-01-02",4,40)], "Aggregate the included sales lines at date grain."\nassert sum(r[2] for r in rows) == 75, "Reconcile revenue to the detailed facts."',
    hints:['Join using date_key.','Select the date and two SUM expressions, then GROUP BY and ORDER BY the date.'],
    question:'What must be defined before publishing a revenue measure?',options:['Only the dashboard colour','Its population, grain, time basis, currency, and business rules','Only the table name'],correct:1
  });

  const star = lesson({
    id:'star-schema',title:'Star schemas: facts surrounded by dimensions',tables:starTables,diagram:starDiagram,sources:[modelSource,factsSource],
    paragraphs:[
      'A star schema keeps a fact table at a declared event grain, with descriptive dimensions connected directly to it. Here fact_sales has one row per sales line, not per order: order A100 appears twice. Product category is stored directly in dim_product.',
      'Many fact rows can refer to one dimension row. Unique dimension keys keep those joins from multiplying measurements. Quantity and extended sales amount belong at the sales-line grain. Product labels and category are descriptive attributes, not extra measurements.',
      'A flattened dimension can make analytical queries easier to understand. Repeated category labels are a deliberate modelling choice, not automatic evidence of bad design. Choose around consumers and governance; physical performance still needs measurement.'
    ],
    analogy:'Put the measurable sales lines in the centre, with product and date cards around them.',
    takeaways:['A star has dimensions connected directly to its fact table.','Declare the fact grain before choosing measures.','Dimension keys must be unique at the intended version grain.'],
    gotcha:'Do not sum order-level totals after joining to sales lines. The repeated order identifier is not the sales-line grain.',
    example:'SELECT p.product_name, SUM(f.sales_amount) AS revenue FROM fact_sales f JOIN dim_product p ON f.product_key=p.product_key GROUP BY p.product_key,p.product_name ORDER BY p.product_name;',
    prompt:'Using the star model, return category, total quantity, and total sales_amount, ordered by category.',
    starter:'SELECT category FROM dim_product ORDER BY category;',
    solution:'SELECT p.category, SUM(f.quantity), SUM(f.sales_amount) FROM fact_sales f JOIN dim_product p ON f.product_key=p.product_key GROUP BY p.category ORDER BY p.category;',
    tests:'assert rows == [("Drinks",6,60),("Home",1,15)], "Join sales lines to their product dimension and aggregate each category once."',
    hints:['Join fact_sales.product_key to dim_product.product_key.','Group by category and sum both fact measures.'],
    question:'In this star model, what does one fact_sales row mean?',options:['One product category','One whole order','One sales line'],correct:2
  });

  const snowflake = lesson({
    id:'snowflake-schema',title:'Snowflake schemas: normalise a dimension',tables:snowflakeTables,diagram:snowflakeDiagram,sources:[modelSource],
    paragraphs:[
      'A snowflake schema separates part of a dimension into another related table. Here dim_product stores category_key, and dim_category stores the category name. A category report follows sales to product to category. The fact grain is unchanged.',
      'This centralises category attributes and reduces repeated category descriptions, while adding joins and another relationship to govern. A star can keep the same attributes together for a simpler analytical interface. Neither shape makes every workload faster: measure the actual engine and queries.',
      'A snowflake schema is a modelling pattern. Snowflake, the cloud data platform, is a separate name: that product can host stars, snowflakes, and other models. The local SQLite exercise demonstrates the pattern without requiring a Snowflake account.'
    ],
    analogy:'A product card points to a shared category card instead of copying the category description onto every product.',
    takeaways:['A snowflake normalises part of a dimension into related tables.','The fact grain and business totals should remain unchanged.','The schema pattern is independent of the Snowflake product.'],
    gotcha:'Follow both key relationships. Joining every product to every category creates believable-looking but inflated totals.',
    example:'SELECT p.product_name, c.category_name FROM dim_product p JOIN dim_category c ON p.category_key=c.category_key ORDER BY p.product_name;',
    prompt:'Using the snowflake model, return category_name, total quantity, and total sales_amount. Follow sales → product → category and order by category_name. The result must match the star lesson.',
    starter:'SELECT category_name FROM dim_category ORDER BY category_name;',
    solution:'SELECT c.category_name, SUM(f.quantity), SUM(f.sales_amount) FROM fact_sales f JOIN dim_product p ON f.product_key=p.product_key JOIN dim_category c ON p.category_key=c.category_key GROUP BY c.category_name ORDER BY c.category_name;',
    tests:'assert rows == [("Drinks",6,60),("Home",1,15)], "Follow both many-to-one joins and preserve the star model totals."\nassert sum(r[2] for r in rows) == 75, "Changing dimension shape must not change revenue."',
    hints:['Join the fact to product by product_key, then product to category by category_key.','Group using c.category_name; the SUM expressions still use fact columns.'],
    question:'What changes when this star is snowflaked?',options:['The fact grain changes to category','Category attributes move to a related dimension table','Revenue must increase'],correct:1
  });

  const keys = lesson({
    id:'dimension-keys',title:'Business keys, surrogate keys, and shared dimensions',sources:[keysSource,modelSource],
    paragraphs:[
      'A natural or business key identifies an entity in a source, such as customer_id. A warehouse surrogate key identifies a dimension row independently of that source. The same customer_id from two source systems may identify different people, so source identity belongs in the lookup contract.',
      'For Type 2 history, each version gets a new surrogate key while the business identity continues. Facts normally store the resolved dimension-version key. A declared unknown-member row can handle late dimensions according to policy; never silently attach a fact to an arbitrary customer.',
      'Conformed dimensions give multiple fact models consistent entity definitions. A role-playing date dimension supplies distinct roles such as order date and ship date; each role needs a clear relationship. Do not confuse sharing definitions with assuming every source ID is globally unique.'
    ],
    analogy:'A source customer number is a name on an incoming form; the warehouse key is the exact card, including its historical version, that you filed.',
    takeaways:['Distinguish business identity from a dimension-row surrogate key.','Qualify source IDs when integrating systems.','Shared dimensions require agreed definitions and relationships.'],
    gotcha:'A surrogate key does not remove the need to check business-key mappings, missing references, and overlapping historical versions.',
    example:'dimension = [{"source":"web","customer_id":1,"customer_key":101},{"source":"store","customer_id":1,"customer_key":201}]\nlookup = {(r["source"],r["customer_id"]):r["customer_key"] for r in dimension}\nprint(lookup)\n',
    prompt:'Define key_lookup(dimension), returning a dictionary from (source, customer_id) tuples to customer_key. Leave the input unchanged. This exercise assumes one current mapping per source/business-key pair.',
    starter:'def key_lookup(dimension):\n    pass\n\nprint(key_lookup([]))\n',
    solution:'def key_lookup(dimension):\n    return {(r["source"],r["customer_id"]):r["customer_key"] for r in dimension}\n\nprint(key_lookup([]))\n',
    tests:'import copy\n_dim = [{"source":"web","customer_id":1,"customer_key":101},{"source":"store","customer_id":1,"customer_key":201},{"source":"web","customer_id":2,"customer_key":102}]\n_before = copy.deepcopy(_dim)\nassert key_lookup(_dim) == {("web",1):101,("store",1):201,("web",2):102}, "Use source and business key together; the source IDs collide."\nassert key_lookup([]) == {}, "Handle an empty dimension."\nassert _dim == _before, "Preserve the dimension input."',
    hints:['Dictionary keys can be tuples.','Use (r["source"], r["customer_id"]) as the key and r["customer_key"] as its value.'],
    question:'When a Type 2 attribute change creates a new dimension version, what happens to its surrogate key?',options:['Reuse the previous version key','Allocate a new dimension-row key','Replace the business identity in the source'],correct:1
  });

  const scd = lesson({
    id:'slowly-changing-dimensions',title:'Slowly changing dimensions: Type 1 and Type 2',tables:historyTables,sources:[scdSource,keysSource],minutes:15,
    paragraphs:[
      'Type 1 overwrites a descriptive attribute, so old facts viewed through that row use the new description. Type 2 adds a versioned row, preserving how the entity was described during an effective interval. Choose the policy per attribute and reporting requirement.',
      'In this example customer 1 moves from North to South on 1 February. Resolve each staged sale using its business customer ID and sale date. Intervals are half-open: valid_from is included and valid_to is excluded. NULL valid_to means no known end. The resolved customer_key can then be stored on the fact for normal dimension joins.',
      'Version intervals for one business entity must not overlap; otherwise a fact can match twice. Late-arriving corrections need explicit handling, and a current-row filter cannot answer an as-was question. Compare effective times consistently in a production timestamp model.'
    ],
    analogy:'Keep the customer’s old address card with its dates, and file a new card when they move.',
    takeaways:['Type 1 replaces an attribute; Type 2 preserves version history.','Resolve historical facts using the effective interval.','Version intervals must not overlap for the same business entity.'],
    gotcha:'A sale exactly on 1 February belongs to the new South version, not both versions and not the old North version.',
    example:'SELECT customer_key, customer_id, region FROM customer_history WHERE valid_to IS NULL ORDER BY customer_id;',
    prompt:'Return sale_id, historical region, and amount for each staged sale, ordered by sale_id. Match customer_id and the sale-date interval: sale_date >= valid_from and (sale_date < valid_to OR valid_to IS NULL).',
    starter:'SELECT s.sale_id, h.region, s.amount FROM staged_sales s JOIN customer_history h ON s.customer_id=h.customer_id ORDER BY s.sale_id;',
    solution:'SELECT s.sale_id, h.region, s.amount FROM staged_sales s JOIN customer_history h ON s.customer_id=h.customer_id AND s.sale_date>=h.valid_from AND (s.sale_date<h.valid_to OR h.valid_to IS NULL) ORDER BY s.sale_id;',
    tests:'assert rows == [(1,"North",20),(2,"South",30),(3,"West",40)], "Use each sale date to select exactly one historical version; check the 1 February boundary."\nassert len(rows) == 3 and sum(r[2] for r in rows) == 90, "The history join must not multiply sales."',
    hints:['Joining only on customer_id matches both versions for customer 1.','Add the included start and excluded end to the ON condition; allow NULL end for the current open interval.'],
    question:'A sale occurs exactly at the old version’s valid_to and new version’s valid_from. Which version applies?',options:['Both versions','The old version','The new version'],correct:2,
    diagram:{kind:'layers',title:'Customer 1: one identity, two dimension versions',description:'The business key stays 1. The warehouse version key changes, and effective intervals meet without overlap.',nodes:[node('north','customer_key 101',['customer_id 1 · North','1 Jan ≤ date < 1 Feb'],'silver'),node('south','customer_key 102',['customer_id 1 · South','1 Feb ≤ date · no known end'],'gold')],relationships:[relationship('north','south','Type 2 change at 1 February')]}
  });

  const facts = lesson({
    id:'fact-patterns-measures',title:'Fact table patterns and measures you can add',tables:inventoryTables,sources:[factsSource],minutes:15,
    paragraphs:[
      'Transaction facts describe individual events, such as a sales line. Periodic snapshots describe a regular reporting interval, such as daily product stock. Accumulating snapshots describe the progress of a process, with milestone dates that are updated as the process moves forward.',
      'Match measures to their grain. Extended sales amounts can be additive across suitable dimensions in a consistent currency and population. Inventory balances are semi-additive: you may sum products for one snapshot, but summing the same stock across days double-counts a balance. Ratios and unit prices are generally non-additive; recompute from appropriate components.',
      'Both products appear on both dates in this sample. Stock totals are 14 on 1 January and 11 on 2 January. To answer “latest stock”, select the latest complete snapshot first, then aggregate. If products arrive on different schedules, define completeness and an as-of policy before mixing dates.'
    ],
    analogy:'Receipts measure activity. A shelf count measures a balance at a point in time. Adding yesterday’s and today’s shelf counts does not tell you today’s stock.',
    takeaways:['Choose transaction, periodic snapshot, or accumulating snapshot around the process.','Declare which dimensions a measure can be summed across.','Balances across time and ratios need special aggregation rules.'],
    gotcha:'The sum of every closing_stock value is 25, but latest stock is 11. Also avoid averaging averages without the appropriate weights.',
    example:'SELECT snapshot_date, SUM(closing_stock) AS stock FROM fact_inventory GROUP BY snapshot_date ORDER BY snapshot_date;',
    prompt:'Return snapshot_date and total closing_stock for the latest complete snapshot only. Use the maximum snapshot_date in this sample.',
    starter:'SELECT SUM(closing_stock) FROM fact_inventory;',
    solution:'SELECT snapshot_date, SUM(closing_stock) FROM fact_inventory WHERE snapshot_date=(SELECT MAX(snapshot_date) FROM fact_inventory) GROUP BY snapshot_date;',
    tests:'assert rows == [("2026-01-02",11)], "Select the latest snapshot before summing products; never sum balances across dates."',
    hints:['Use a scalar subquery to get MAX(snapshot_date).','Filter to that date, then group by it and sum closing_stock.'],
    question:'Why is inventory balance semi-additive?',options:['It can be summed across suitable products at one time, but not blindly across time','It cannot be stored in a fact table','It is always an event count']
  });

  return [
    {id:'medallion',title:'Medallion architecture',tagline:'Bronze evidence, silver contracts, gold business models.',color:'#d0b274',lessons:[overview,silver,gold]},
    {id:'dimensional-models',title:'Star and snowflake models',tagline:'Table relationships, historical dimensions, and trustworthy measures.',color:'#a9c7e6',lessons:[star,snowflake,keys,scd,facts]}
  ];
}
