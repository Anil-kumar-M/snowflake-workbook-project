/* Snowflake Workbook: shared behaviour for every page.
   Sections: 1) SQL highlighting  2) per-module explorers  3) core (progress, outline, search, quiz, exercises) */
(function(){
  /* ---------- SQL highlighting ---------- */
  var KW = ['SELECT','FROM','WHERE','GROUP','BY','ORDER','JOIN','INNER','LEFT','ON','AS','AND','OR','NOT','IN','IS','NULL','LIMIT','USE','ROLE','WAREHOUSE','DATABASE','SCHEMA','CREATE','REPLACE','TABLE','IF','EXISTS','ALTER','SESSION','SET','SHOW','TABLES','GRANT','TO','IMPORTED','PRIVILEGES','SUSPEND','RESUME','TRUE','FALSE','DESC','ASC','COUNT','SUM','AVG','MIN','MAX','ROUND','ILIKE','LIKE','TABLE','SHARE','DESCRIBE','VIEW','SCHEMAS','COLUMNS','WAREHOUSES','DATABASES','ROLES','UNSET','USER','COMMENT','DEFAULT_ROLE','DEFAULT_WAREHOUSE','QUERY_TAG','INT','VARCHAR','DROP','DATEADD','WAREHOUSE_SIZE','AUTO_SUSPEND','AUTO_RESUME','INITIALLY_SUSPENDED','MIN_CLUSTER_COUNT','MAX_CLUSTER_COUNT','SCALING_POLICY','STATEMENT_TIMEOUT_IN_SECONDS','STATEMENT_QUEUED_TIMEOUT_IN_SECONDS','USE_CACHED_RESULT','COPY','INTO','FILE','FORMAT','FORMAT_NAME','FILE_FORMAT','STAGE','PIPE','PIPES','LIST','REMOVE','VALIDATION_MODE','ON_ERROR','FORCE','HEADER','OVERWRITE','MAX_FILE_SIZE','SKIP_HEADER','UNION','ALL','AUTO_INGEST','REFRESH','DATE','NUMBER','STORAGE','INTEGRATION','URL','COMPRESSION','LATERAL','FLATTEN','VARIANT','INPUT','OUTER','INSERT','VALUES','WITH','USING','TEMPLATE','MATCH_BY_COLUMN_NAME','WITHIN','TYPEOF','ARRAY_SIZE','ARRAY_SLICE','ARRAY_AGG','OBJECT_CONSTRUCT','PARSE_JSON','TRY_PARSE_JSON','COALESCE','INFER_SCHEMA','AT','BEFORE','OFFSET','STATEMENT','TIMESTAMP','UNDROP','CLONE','SWAP','TRANSIENT','HISTORY','DATA_RETENTION_TIME_IN_DAYS','MINUS','DELETE','UPDATE','COUNT_IF','PARAMETERS','SECURE','SHARES','ACCOUNTS','MANAGED','GRANTS','REVOKE','USAGE','ADMIN_NAME','ADMIN_PASSWORD','READER','REFERENCE_USAGE','MASKING','POLICY','ROW','ACCESS','TAG','FUTURE','IDENTIFIER','BODY','BOOLEAN','CASE','WHEN','THEN','ELSE','END','STRING','CONCAT','RIGHT','IS_ROLE_IN_SESSION','CURRENT_ROLE','RETURNS','MODIFY','COLUMN','ADD','ALLOWED_VALUES','POLICY_REFERENCES','TAG_REFERENCES_ALL_COLUMNS','MANAGED','SECONDARY','ROLES','NONE','STREAM','STREAMS','TASK','TASKS','DYNAMIC','TARGET_LAG','SCHEDULE','MERGE','MATCHED','EXECUTE','RESUME','APPEND_ONLY','TASK_HISTORY','DYNAMIC_TABLE_REFRESH_HISTORY','AFTER','CRON','DOWNSTREAM','CLUSTER','RECLUSTER','SEARCH','OPTIMIZATION','MATERIALIZED','EQUALITY','ENABLE_QUERY_ACCELERATION','QUERY_ACCELERATION_MAX_SCALE_FACTOR','BETWEEN','YEAR','MONTH','KEY','RESOURCE','MONITOR','MONITORS','CREDIT_QUOTA','FREQUENCY','START_TIMESTAMP','TRIGGERS','PERCENT','NOTIFY','SUSPEND_IMMEDIATE','RESOURCE_MONITOR','RATIO_TO_REPORT','OVER','NULLIF','POWER','DATE_TRUNC','MONTHLY','WEEKLY','IMMEDIATELY','NULLS','TRANSIENT','TEMPORARY','ICEBERG','EXTERNAL','SECURE','CATALOG','EXTERNAL_VOLUME','BASE_LOCATION','UNDROP','REFRESH','AUTO_REFRESH','LOCATION','FUNCTION','PROCEDURE','RETURNS','LANGUAGE','HANDLER','RUNTIME_VERSION','PACKAGES','CALL','DECLARE','BEGIN','END','FOR','DO','CURSOR','DEFAULT','EXECUTE','CALLER','OWNER','RETURN','LEFT','CORTEX','SENTIMENT','COMPLETE','SUMMARIZE','TRANSLATE','CLASSIFY_TEXT','FORECAST','FORECASTING_PERIODS','TIMESTAMP_COLNAME','TARGET_COLNAME','INPUT_DATA','LISTAGG','WITHIN','CLONE','GIT','REPOSITORY','FETCH','INTEGRATION','API_PROVIDER','API_ALLOWED_PREFIXES','ORIGIN','IDENTIFIER','DATEDIFF','MATCHED','USING','HAVING','ALERT','METRIC','DATA_METRIC_SCHEDULE','SCHEDULE','EXISTS','COUNT_IF','IFF','SCHEDULED_TIME','ROW','ACCESS','POLICY','MASKING','TAG','DYNAMIC','TARGET_LAG','BEFORE','STATEMENT','IS_ROLE_IN_SESSION','SECONDARY','ROLES','NONE'].join('|');
  var RE = new RegExp("(--[^\\n]*)|('(?:[^']|'')*')|\\b(" + KW + ")\\b|\\b(\\d+(?:\\.\\d+)?)\\b", 'gi');
  function esc(t){ return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function paint(el){
    var src = el.textContent;
    el.innerHTML = esc(src).replace(RE, function(m,c,s,k,n){
      if(c) return '<span class="c">'+c+'</span>';
      if(s) return '<span class="s">'+s+'</span>';
      if(k) return '<span class="k">'+k+'</span>';
      if(n) return '<span class="n">'+n+'</span>';
      return m;
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('code.sql'), paint);

  /* ===== Per-module explorers (each one only wakes up when its elements exist) ===== */
  /* ---------- layer explorer ---------- */
  var LAYERS = [
    { name:'Cloud Services', tag:'The brain',
      does:['Checks who you are and what you may do','Parses and optimizes your SQL','Keeps all metadata, such as table sizes and column ranges','Manages transactions and coordinates the other layers'],
      pay:'Credits, but generally covered by a free allowance of up to 10% of your daily warehouse credits.',
      see:'Run SHOW TABLES or a plain COUNT(*) and notice that no scan happens.' },
    { name:'Compute', tag:'The muscle',
      does:['Runs your queries on virtual warehouses, which are clusters of machines','Scales up (bigger size) or out (more clusters) independently of storage','Caches recently read data on local disks','Lets many warehouses read the same data at the same time'],
      pay:'Credits per second while a warehouse is running, with a 60-second minimum each time it starts. Suspended warehouses use none.',
      see:'Your LEARN_WH warehouse resuming on your first query.' },
    { name:'Storage', tag:'The memory',
      does:['Holds every table on the cloud provider’s object storage','Stores data compressed and in columns, split into micro-partitions','Keeps one copy of the data that every warehouse can read','Is managed entirely by Snowflake, so you never touch the files'],
      pay:'A flat monthly rate per terabyte of compressed data, billed separately from compute.',
      see:'The size_mb column you queried from INFORMATION_SCHEMA.TABLES.' }
  ];
  var detail = document.getElementById('layer-detail');
  var layerBtns = document.querySelectorAll('.layer');
  function show(i){
    if(!detail) return;
    var L = LAYERS[i];
    detail.innerHTML = '<h4>' + L.name + ' <span style="font-weight:400;color:var(--muted);font-size:.9rem">' + L.tag + '</span></h4>' +
      '<dl><div><dt>What it does</dt><dd><ul>' + L.does.map(function(x){return '<li>'+x+'</li>';}).join('') + '</ul></dd></div>' +
      '<div><dt>What you pay for</dt><dd>' + L.pay + '</dd></div>' +
      '<div><dt>Where you will see it</dt><dd>' + L.see + '</dd></div></dl>';
    Array.prototype.forEach.call(layerBtns, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === String(i))); });
  }
  Array.prototype.forEach.call(layerBtns, function(b){ b.addEventListener('click', function(){ show(+b.getAttribute('data-l')); }); });
  if(detail) show(0);

  /* ---------- module 2: Snowsight area explorer ---------- */
  var NAVS = [
    { name:'Projects', tag:'Where your work lives',
      what:['Worksheets for SQL, saved and organized in folders','Notebooks for mixing SQL, Python and notes','Dashboards built from query results','Streamlit apps that run inside Snowflake'],
      use:'You will live in worksheets for most of this course.' },
    { name:'Data', tag:'Browse and add data',
      what:['Databases: the full tree of schemas, tables and views, with details and privileges','Marketplace: data that other providers share with you (Module 7)','Add Data: upload or load files into tables (Module 4)'],
      use:'Open a table here to preview rows without writing a query.' },
    { name:'Monitoring', tag:'What ran, and how it went',
      what:['Query History: every query, with its Query Profile','Copy History: the status of data loads','Task History: scheduled runs (Module 9)','Dynamic Tables: refresh status (Module 9)'],
      use:'This is where you check why a query was slow, as we did in Module 1.' },
    { name:'Admin', tag:'Run the account',
      what:['Warehouses: create, resize, suspend and resume compute','Cost Management: credit usage and budgets (Module 11)','Users and Roles: who exists and what they can do (Module 8)','Accounts and security settings for administrators'],
      use:'What you see here depends on your active role.' },
    { name:'Account menu', tag:'Who you are right now',
      what:['Switch your active role','Find your account identifier and locator','Open your profile and settings','Reach Snowflake documentation and support'],
      use:'Check it first whenever something behaves oddly.' }
  ];
  var nd = document.getElementById('nav-detail');
  var chips = document.querySelectorAll('.navchip');
  function showNav(i){
    var N = NAVS[i];
    nd.innerHTML = '<h4>' + N.name + ' <span style="font-weight:400;color:var(--muted);font-size:.9rem">' + N.tag + '</span></h4>' +
      '<dl><div><dt>What you will find</dt><dd><ul>' + N.what.map(function(x){return '<li>'+x+'</li>';}).join('') + '</ul></dd></div>' +
      '<div><dt>How we use it</dt><dd>' + N.use + '</dd></div></dl>';
    Array.prototype.forEach.call(chips, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-n') === String(i))); });
  }
  Array.prototype.forEach.call(chips, function(b){ b.addEventListener('click', function(){ showNav(+b.getAttribute('data-n')); }); });
  if(nd) showNav(0);

  /* ---------- module 3: credit meter ---------- */
  var SZ = [['XS',1],['S',2],['M',4],['L',8],['XL',16],['2XL',32],['3XL',64],['4XL',128]];
  var selSize = document.getElementById('c-size');
  if(selSize){
    var selCl = document.getElementById('c-clusters');
    var rng = document.getElementById('c-min');
    var rngOut = document.getElementById('c-min-out');
    var outBig = document.getElementById('c-credits');
    var outDet = document.getElementById('c-detail');
    var ladder = document.getElementById('c-ladder');
    ladder.innerHTML = SZ.map(function(z, i){
      return '<div class="rung" data-i="' + i + '"><span>' + z[0] + '</span><span class="track"><span class="fill" style="width:' + (z[1] / 128 * 100) + '%"></span></span><span>' + z[1] + ' / hr</span></div>';
    }).join('');
    function fmtMin(m){ return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); }
    function fmtNum(x){ return x.toLocaleString(undefined, {maximumFractionDigits: 2}); }
    function calc(){
      var i = +selSize.value, c = +selCl.value, m = +rng.value;
      var rate = SZ[i][1];
      var credits = rate * c * m / 60;
      rngOut.textContent = fmtMin(m);
      outBig.textContent = fmtNum(credits) + (credits === 1 ? ' credit' : ' credits');
      outDet.textContent = rate + ' credits per hour × ' + c + (c === 1 ? ' cluster' : ' clusters') + ' × ' + fmtMin(m);
      Array.prototype.forEach.call(ladder.children, function(r){ r.classList.toggle('on', +r.getAttribute('data-i') === i); });
    }
    selSize.addEventListener('change', calc);
    selCl.addEventListener('change', calc);
    rng.addEventListener('input', calc);
    calc();
  }

  /* ---------- module 4: loading situations ---------- */
  var LOADS = [
    { name:'One file, once', tag:'Manual, small, occasional',
      use:'Upload the file to an internal stage (Add Data in Snowsight, or PUT from SnowSQL), then run COPY INTO.',
      why:'There is nothing to automate. A one-off load needs only a stage, a file format and a single statement.',
      sketch:'PUT file://orders.csv @my_stage; COPY INTO orders FROM @my_stage;' },
    { name:'Daily batch', tag:'Predictable files on a schedule',
      use:'An external stage on your bucket, plus a scheduled COPY INTO (a task, covered in Module 9) on a small warehouse.',
      why:'Batches are easy to reason about, and an auto-suspending warehouse makes them cheap. Freshness is measured in hours, which is fine for most reporting.',
      sketch:'COPY INTO orders FROM @ext_orders ON_ERROR = \'SKIP_FILE\';' },
    { name:'Files all day', tag:'Near real time from cloud storage',
      use:'Snowpipe with AUTO_INGEST = TRUE on an external stage.',
      why:'Serverless and event-driven. New files load within minutes, with no warehouse to size or schedule.',
      sketch:'CREATE PIPE p AUTO_INGEST = TRUE AS COPY INTO orders FROM @ext_orders;' },
    { name:'Row events', tag:'Applications, Kafka, change streams',
      use:'Snowpipe Streaming, or the Snowflake connector for Kafka.',
      why:'There are no files at all. Rows are written straight into a table with low latency, which avoids the cost of creating tiny files.',
      sketch:'Rows go through a client SDK or connector, not through SQL.' },
    { name:'Data going out', tag:'Another system needs files',
      use:'COPY INTO a stage from a table or a query, then download or let the other system read the bucket.',
      why:'Unloading can write CSV, JSON or Parquet, split into files, and it can read from any query, not just a table.',
      sketch:'COPY INTO @out_stage/report_ FROM (SELECT ...) FILE_FORMAT = (TYPE = \'PARQUET\');' }
  ];
  var ld = document.getElementById('load-detail');
  var lchips = ld ? ld.parentNode.querySelectorAll('.lchip') : [];
  function showLoad(i){
    var L = LOADS[i];
    ld.innerHTML = '<h4>' + L.name + ' <span style="font-weight:400;color:var(--muted);font-size:.9rem">' + L.tag + '</span></h4>' +
      '<dl><div><dt>What I use</dt><dd>' + L.use + '</dd></div>' +
      '<div><dt>Why</dt><dd>' + L.why + '</dd></div>' +
      '<div><dt>In short</dt><dd><code>' + L.sketch + '</code></dd></div></dl>';
    Array.prototype.forEach.call(lchips, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-n') === String(i))); });
  }
  Array.prototype.forEach.call(lchips, function(b){ b.addEventListener('click', function(){ showLoad(+b.getAttribute('data-n')); }); });
  if(ld) showLoad(0);

  /* ---------- module 5: path expression explorer ---------- */
  var PATHS = [
    { expr:'doc:customer.name', result:'"Customer#000000370"', type:'VARIANT',
      note:'A colon steps into the document and dots step further down. The result is still a VARIANT, so the text keeps its double quotes.' },
    { expr:'doc:customer.name::STRING', result:'Customer#000000370', type:'VARCHAR',
      note:'The :: cast turns the VARIANT into a real string. Cast every value you compare, join or group on.' },
    { expr:'doc:lines[1].ship_mode::STRING', result:'MAIL', type:'VARCHAR',
      note:'Square brackets pick an array element. Positions start at 0, so [1] is the second line item.' },
    { expr:'ARRAY_SIZE(doc:lines)', result:'2', type:'NUMBER',
      note:'ARRAY_SIZE counts the elements, so here it tells you how many line items the order has.' },
    { expr:'doc:Customer.name', result:'NULL', type:'no error',
      note:'Keys are case-sensitive and the key is customer, not Customer. Snowflake returns NULL and says nothing, so check your output.' },
    { expr:'doc:lines[5].part_id', result:'NULL', type:'no error',
      note:'There are only two line items, so position 5 does not exist. A missing element also gives NULL rather than an error.' }
  ];
  var pd = document.getElementById('path-detail');
  var pchips = document.querySelectorAll('.pchip');
  function showPath(i){
    var P = PATHS[i];
    pd.innerHTML = '<h4><code>' + esc(P.expr) + '</code></h4>' +
      '<dl><div><dt>Result</dt><dd><code>' + esc(P.result) + '</code> <span style="color:var(--muted)">(' + esc(P.type) + ')</span></dd></div>' +
      '<div><dt>What is happening</dt><dd>' + esc(P.note) + '</dd></div></dl>';
    Array.prototype.forEach.call(pchips, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-n') === String(i))); });
  }
  Array.prototype.forEach.call(pchips, function(b){ b.addEventListener('click', function(){ showPath(+b.getAttribute('data-n')); }); });
  if(pd) showPath(0);

  /* ---------- module 6: recovery window ---------- */
  var lfType = document.getElementById('lf-type');
  if(lfType){
    var lfEd = document.getElementById('lf-ed');
    var lfDays = document.getElementById('lf-days');
    var lfOut = document.getElementById('lf-days-out');
    var lfBig = document.getElementById('lf-big');
    var lfDet = document.getElementById('lf-detail');
    var lfTT = document.getElementById('lf-tt');
    var lfFS = document.getElementById('lf-fs');
    var lfKey = document.getElementById('lf-key');
    var SCALE = 97;
    function dayWord(n){ return n + (n === 1 ? ' day' : ' days'); }
    function lifeUpdate(){
      var type = lfType.value, ed = lfEd.value, want = +lfDays.value;
      var cap = (type === 'perm' && ed === 'ent') ? 90 : 1;
      var tt = Math.min(want, cap);
      var fs = type === 'perm' ? 7 : 0;
      lfOut.textContent = dayWord(want);
      lfBig.textContent = tt === 0 ? 'No Time Travel' : dayWord(tt);
      if(want > cap){
        lfDet.textContent = 'The limit here is ' + dayWord(cap) + ', so Snowflake would refuse a longer setting.';
      } else if(type === 'temp'){
        lfDet.textContent = 'Temporary tables also disappear when the session ends.';
      } else if(tt === 0){
        lfDet.textContent = 'Changed data is not kept for you to query or restore.';
      } else {
        lfDet.textContent = 'You can query, clone and UNDROP for this long.';
      }
      lfTT.style.left = '0%';
      lfTT.style.width = (tt / SCALE * 100) + '%';
      lfTT.style.minWidth = tt > 0 ? '4px' : '0';
      lfFS.style.left = (tt / SCALE * 100) + '%';
      lfFS.style.width = (fs / SCALE * 100) + '%';
      lfFS.style.minWidth = fs > 0 ? '4px' : '0';
      var rows = [];
      rows.push('<li><i class="k-tt"></i><b>Time Travel: ' + dayWord(tt) + '.</b> You can query, clone and restore this data yourself.</li>');
      if(fs > 0){
        rows.push('<li><i class="k-fs"></i><b>Fail-safe: ' + dayWord(fs) + '.</b> Only Snowflake Support can recover it, and you cannot change this period.</li>');
      } else {
        rows.push('<li><i class="k-none"></i><b>Fail-safe: none.</b> Transient and temporary tables do not have it.</li>');
      }
      rows.push('<li><i class="k-none"></i><b>Changed data is stored and billed for ' + dayWord(tt + fs) + '</b>, then it is purged.</li>');
      lfKey.innerHTML = rows.join('');
    }
    lfType.addEventListener('change', lifeUpdate);
    lfEd.addEventListener('change', lifeUpdate);
    lfDays.addEventListener('input', lifeUpdate);
    lifeUpdate();
  }

  /* ---------- module 7: ways to share ---------- */
  var SHARES = [
    { name:'Share to a Snowflake account', tag:'The core feature',
      storage:'You, the provider, pay once for the data.',
      compute:'The consumer, with their own warehouse.',
      fresh:'Live. A new row is visible on the consumer’s next query.',
      effort:'Create a share, grant objects, add the account. The consumer runs one CREATE DATABASE.',
      best:'Partners, customers and other business units that already use Snowflake.' },
    { name:'Reader account', tag:'For people with no Snowflake',
      storage:'You pay for the data.',
      compute:'You pay, because the reader account is one you create and manage.',
      fresh:'Live, the same as any share.',
      effort:'Create a managed account, add it to the share, and give your partner a login.',
      best:'Small partners with no Snowflake contract. Add a resource monitor to cap the cost.' },
    { name:'Free Marketplace listing', tag:'Public datasets',
      storage:'The provider pays for the data.',
      compute:'You pay, when you query it.',
      fresh:'Live, refreshed on the provider’s own schedule. Check the listing for how often.',
      effort:'A few clicks: find the listing, choose Get, and pick a database name.',
      best:'Enriching your own data with weather, geography, demographics and similar sources.' },
    { name:'Paid Marketplace listing', tag:'Commercial data products',
      storage:'The provider pays for the data.',
      compute:'You pay for compute, and you also pay the provider’s price for the data.',
      fresh:'Live, on the provider’s schedule and terms.',
      effort:'Request access or subscribe, and the provider approves. Billing runs through Snowflake.',
      best:'Premium data you would otherwise buy as files, such as financial, market or company data.' },
    { name:'Files and FTP', tag:'The old way',
      storage:'Everyone pays, because each side keeps its own copy.',
      compute:'The receiver needs a load process, which uses compute.',
      fresh:'Stale. It is only as new as the last file that was sent and loaded.',
      effort:'Build exports, transfers, loads and monitoring. Then maintain them when a format changes.',
      best:'When the other side cannot use Snowflake in any form, and a reader account is not an option.' }
  ];
  var sd = document.getElementById('share-detail');
  var schips = document.querySelectorAll('.schip');
  function showShare(i){
    var S = SHARES[i];
    sd.innerHTML = '<h4>' + esc(S.name) + ' <span style="font-weight:400;color:var(--muted);font-size:.9rem">' + esc(S.tag) + '</span></h4>' +
      '<dl>' +
      '<div><dt>Who pays for storage</dt><dd>' + esc(S.storage) + '</dd></div>' +
      '<div><dt>Who pays for compute</dt><dd>' + esc(S.compute) + '</dd></div>' +
      '<div><dt>How fresh is it</dt><dd>' + esc(S.fresh) + '</dd></div>' +
      '<div><dt>Effort</dt><dd>' + esc(S.effort) + '</dd></div>' +
      '<div><dt>Best when</dt><dd>' + esc(S.best) + '</dd></div>' +
      '</dl>';
    Array.prototype.forEach.call(schips, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-n') === String(i))); });
  }
  Array.prototype.forEach.call(schips, function(b){ b.addEventListener('click', function(){ showShare(+b.getAttribute('data-n')); }); });
  if(sd) showShare(0);

  /* ---------- module 8: role explorer ---------- */
  var ROLES8 = [
    { name:'M8_ANALYST', tag:'The base role',
      direct:'USAGE on the warehouse, the database and the schema. SELECT on all current and future tables in the schema.',
      inherits:'Nothing. It is at the bottom of the hierarchy.',
      read:'Yes',
      write:'No',
      pii:'No. Names and phones are masked, and balances come back empty.' },
    { name:'M8_ENGINEER', tag:'Analyst plus write access',
      direct:'INSERT, UPDATE and DELETE on all current and future tables, and CREATE TABLE on the schema.',
      inherits:'M8_ANALYST, so it can read everything the analyst can read.',
      read:'Yes',
      write:'Yes',
      pii:'No. Engineers can change data but still see masked values.' },
    { name:'M8_PII_ANALYST', tag:'Analyst plus unmasked data',
      direct:'No privileges of its own. The masking policies name this role.',
      inherits:'M8_ANALYST, so it can read the tables.',
      read:'Yes',
      write:'No',
      pii:'Yes. The policies return the real values for this role.' },
    { name:'SYSADMIN', tag:'Owns the objects, sits on top',
      direct:'Ownership of the database, schema and tables, and the right to grant privileges on them.',
      inherits:'M8_ENGINEER and M8_PII_ANALYST, and through them M8_ANALYST.',
      read:'Yes',
      write:'Yes',
      pii:'Yes. It inherits M8_PII_ANALYST, and IS_ROLE_IN_SESSION follows the hierarchy.' }
  ];
  var rd = document.getElementById('role-detail');
  var rchips = document.querySelectorAll('.rchip');
  function showRole(i){
    var R = ROLES8[i];
    rd.innerHTML = '<h4>' + esc(R.name) + ' <span style="font-weight:400;color:var(--muted);font-size:.9rem">' + esc(R.tag) + '</span></h4>' +
      '<dl>' +
      '<div><dt>Granted directly</dt><dd>' + esc(R.direct) + '</dd></div>' +
      '<div><dt>Inherits</dt><dd>' + esc(R.inherits) + '</dd></div>' +
      '<div><dt>Can read the data</dt><dd>' + esc(R.read) + '</dd></div>' +
      '<div><dt>Can change the data</dt><dd>' + esc(R.write) + '</dd></div>' +
      '<div><dt>Sees real personal data</dt><dd>' + esc(R.pii) + '</dd></div>' +
      '</dl>';
    Array.prototype.forEach.call(rchips, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-n') === String(i))); });
  }
  Array.prototype.forEach.call(rchips, function(b){ b.addEventListener('click', function(){ showRole(+b.getAttribute('data-n')); }); });
  if(rd) showRole(0);

  /* ---------- module 9: stream events ---------- */
  var EVENTS9 = [
    { name:'A new row arrives', tag:'An INSERT',
      rows:[['INSERT','FALSE','The new values']],
      note:'One row. The update flag is false, so you know this is a brand new row.' },
    { name:'A row is updated', tag:'An UPDATE',
      rows:[['DELETE','TRUE','The old values'],['INSERT','TRUE','The new values']],
      note:'Two rows. Both have the update flag set to true. Filter out the DELETE half if you only want to apply the new values.' },
    { name:'A row is deleted', tag:'A DELETE',
      rows:[['DELETE','FALSE','The values the row had']],
      note:'One row. The update flag is false, so this is a real deletion and not half of an update.' },
    { name:'Inserted, then updated', tag:'Both before you read',
      rows:[['INSERT','FALSE','The latest values']],
      note:'One row. The stream reports the net change, which for you is just a new row with its final values.' },
    { name:'Inserted, then deleted', tag:'Both before you read',
      rows:[],
      note:'No rows at all. The row came and went between two reads, so there is nothing to apply.' }
  ];
  var ev = document.getElementById('event-detail');
  var echips = document.querySelectorAll('.echip');
  function showEvent(i){
    var E = EVENTS9[i];
    var body = E.rows.length
      ? '<div class="tablewrap" style="margin:10px 0"><table><thead><tr><th>METADATA$ACTION</th><th>METADATA$ISUPDATE</th><th>Column values</th></tr></thead><tbody>' +
        E.rows.map(function(r){ return '<tr><td><code>' + esc(r[0]) + '</code></td><td><code>' + esc(r[1]) + '</code></td><td>' + esc(r[2]) + '</td></tr>'; }).join('') +
        '</tbody></table></div>'
      : '<p style="margin:10px 0"><b>The stream returns no rows.</b></p>';
    ev.innerHTML = '<h4>' + esc(E.name) + ' <span style="font-weight:400;color:var(--muted);font-size:.9rem">' + esc(E.tag) + '</span></h4>' +
      '<dl><div><dt>What the stream shows</dt><dd>' + body + '</dd></div>' +
      '<div><dt>What it means</dt><dd>' + esc(E.note) + '</dd></div></dl>';
    Array.prototype.forEach.call(echips, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-n') === String(i))); });
  }
  Array.prototype.forEach.call(echips, function(b){ b.addEventListener('click', function(){ showEvent(+b.getAttribute('data-n')); }); });
  if(ev) showEvent(0);

  /* ---------- module 9: which tool ---------- */
  var TOOLS9 = [
    { name:'A summary within 5 minutes', tag:'Revenue by region, kept fresh',
      pick:'A dynamic table with a target lag of 5 minutes.',
      why:'The summary is just a query. You declare the query and the lag, and Snowflake handles when and how to refresh, incrementally where it can.',
      watch:'A shorter lag means more refreshes. Choose the longest lag the business can live with.' },
    { name:'Apply changes to a table', tag:'Including deletes, with custom rules',
      pick:'A stream on the source, with a task that runs a MERGE.',
      why:'You control exactly how inserts, updates and deletes are applied, and you can add rules that a plain query cannot express.',
      watch:'Run it, then verify with row counts and a MINUS check. Suspend the task when you no longer need it.' },
    { name:'React to new rows', tag:'Call a procedure or send an alert',
      pick:'A stream with a task that has a WHEN condition, calling a stored procedure.',
      why:'A dynamic table only maintains a result set. It cannot run a procedure or cause a side effect. A task can run any statement.',
      watch:'Make the task safe to run twice, because a failed run leaves the stream unconsumed and it will be retried.' },
    { name:'Layers: raw, clean, report', tag:'Four steps in a chain',
      pick:'A chain of dynamic tables, with DOWNSTREAM lag on the upstream ones.',
      why:'Snowflake works out the refresh order and keeps the layers consistent. You set one real lag on the final table and the rest follow it.',
      watch:'Some functions and query shapes cannot be refreshed incrementally and fall back to a full refresh. Check the refresh history.' },
    { name:'A job at 2 a.m. every night', tag:'Fixed time, any SQL',
      pick:'A task with a CRON schedule.',
      why:'It is not about change tracking at all. You want a statement or a procedure to run at a set time, and tasks are the scheduler.',
      watch:'Remember the time zone in the schedule, and add a task graph if several steps must run in order.' }
  ];
  var td = document.getElementById('tool-detail');
  var tchips = document.querySelectorAll('.tchip');
  function showTool(i){
    var T = TOOLS9[i];
    td.innerHTML = '<h4>' + esc(T.name) + ' <span style="font-weight:400;color:var(--muted);font-size:.9rem">' + esc(T.tag) + '</span></h4>' +
      '<dl><div><dt>What I would use</dt><dd>' + esc(T.pick) + '</dd></div>' +
      '<div><dt>Why</dt><dd>' + esc(T.why) + '</dd></div>' +
      '<div><dt>Watch out for</dt><dd>' + esc(T.watch) + '</dd></div></dl>';
    Array.prototype.forEach.call(tchips, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-n') === String(i))); });
  }
  Array.prototype.forEach.call(tchips, function(b){ b.addEventListener('click', function(){ showTool(+b.getAttribute('data-n')); }); });
  if(td) showTool(0);

  /* ---------- module 10: pruning simulator ---------- */
  var prGrid = document.getElementById('pr-grid');
  if(prGrid){
    var N = 40, DAYS = 360, WIN = 30, SLICE = DAYS / N;
    var prLayout = document.getElementById('pr-layout');
    var prStart = document.getElementById('pr-start');
    var prStartOut = document.getElementById('pr-start-out');
    var prBig = document.getElementById('pr-big');
    var prDet = document.getElementById('pr-detail');
    function rnd(i, k){ var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }
    function rangeFor(i, layout){
      var lo, hi;
      if(layout === 'sorted'){
        lo = i * SLICE; hi = lo + SLICE - 1;
      } else if(layout === 'partial'){
        var c = i * SLICE + SLICE / 2, w = 14 + rnd(i, 1) * 40;
        lo = Math.max(0, c - w); hi = Math.min(DAYS - 1, c + w);
      } else {
        lo = rnd(i, 2) * 40; hi = 320 + rnd(i, 3) * 39;
      }
      return [Math.round(lo), Math.round(hi)];
    }
    var cells = [];
    for(var ci = 0; ci < N; ci++){
      var d = document.createElement('div');
      d.className = 'pcell';
      prGrid.appendChild(d);
      cells.push(d);
    }
    function prUpdate(){
      var layout = prLayout.value, f0 = +prStart.value, f1 = f0 + WIN - 1;
      var hit = 0;
      for(var i = 0; i < N; i++){
        var r = rangeFor(i, layout);
        var on = r[1] >= f0 && r[0] <= f1;
        if(on) hit++;
        cells[i].classList.toggle('hit', on);
        cells[i].title = 'Partition ' + (i + 1) + ': days ' + r[0] + ' to ' + r[1];
      }
      prStartOut.textContent = f0;
      prBig.textContent = hit + ' of ' + N;
      prDet.textContent = hit === N
        ? 'Every block might hold a match, so nothing can be skipped.'
        : 'Snowflake skips ' + (N - hit) + ' blocks without reading them (' + Math.round((N - hit) / N * 100) + '%).';
      prGrid.setAttribute('aria-label', hit + ' of ' + N + ' micro-partitions must be read for days ' + f0 + ' to ' + f1);
    }
    prLayout.addEventListener('change', prUpdate);
    prStart.addEventListener('input', prUpdate);
    prUpdate();
  }

  /* ---------- module 11: cost estimator ---------- */
  var coSize = document.getElementById('co-size');
  if(coSize){
    var coBilled = document.getElementById('co-billed');
    var coBusy = document.getElementById('co-busy');
    var coBilledOut = document.getElementById('co-billed-out');
    var coBusyOut = document.getElementById('co-busy-out');
    var coDays = document.getElementById('co-days');
    var coPrice = document.getElementById('co-price');
    var coTb = document.getElementById('co-tb');
    var coTbPrice = document.getElementById('co-tbprice');
    var coTotal = document.getElementById('co-total');
    var coDetail = document.getElementById('co-detail');
    var coKey = document.getElementById('co-key');
    function num(el){ var v = parseFloat(el.value); return isFinite(v) && v > 0 ? v : 0; }
    function money(x){ return '$' + x.toLocaleString(undefined, {maximumFractionDigits: 0}); }
    function creditsFmt(x){ return x.toLocaleString(undefined, {maximumFractionDigits: 0}); }
    function coUpdate(){
      var rate = +coSize.value;
      var billed = +coBilled.value;
      var busy = +coBusy.value;
      if(busy > billed){ busy = billed; coBusy.value = String(busy); }
      coBilledOut.textContent = billed;
      coBusyOut.textContent = busy;
      var days = num(coDays), price = num(coPrice), tb = num(coTb), tbPrice = num(coTbPrice);
      var credits = rate * billed * days;
      var idleCredits = rate * (billed - busy) * days;
      var computeCost = credits * price;
      var idleCost = idleCredits * price;
      var storageCost = tb * tbPrice;
      var total = computeCost + storageCost;
      var idleShare = credits > 0 ? Math.round(idleCredits / credits * 100) : 0;
      coTotal.textContent = money(total) + ' a month';
      coDetail.textContent = 'Compute plus storage, at your placeholder rates.';
      coKey.innerHTML =
        '<li><i class="k-tt"></i><b>Compute: ' + creditsFmt(credits) + ' credits, about ' + money(computeCost) + '.</b> The warehouse is billed while it runs.</li>' +
        '<li><i class="k-fs"></i><b>Idle inside that: ' + creditsFmt(idleCredits) + ' credits, about ' + money(idleCost) + ' (' + idleShare + '% of compute).</b> Running but not busy.</li>' +
        '<li><i class="k-none"></i><b>Storage: about ' + money(storageCost) + '.</b> Per terabyte of compressed data, including history.</li>';
    }
    [coSize, coBilled, coBusy, coDays, coPrice, coTb, coTbPrice].forEach(function(el){
      el.addEventListener('input', coUpdate);
      el.addEventListener('change', coUpdate);
    });
    coUpdate();
  }

  /* ---------- module 12: table type explorer ---------- */
  var ttSel = document.getElementById('tt-type');
  if(ttSel){
    var TT = {
      perm:  ['Permanent: full protection', 'Time Travel of 1 day, or up to 90 days on Enterprise edition and above, then a 7-day Fail-safe. You pay storage for all of it. Use for curated business data.'],
      trans: ['Transient: no Fail-safe', 'Time Travel of 0 or 1 day and no Fail-safe. It stays until dropped. Use for staging and rebuildable data, ideally in a transient schema.'],
      temp:  ['Temporary: gone with the session', 'Like a transient table, and it disappears when the session ends. Other sessions cannot see it, and it hides a same-named table in your own session.'],
      ext:   ['External: files stay put', 'Read-only. The files remain in your cloud bucket, rows appear in a VALUE column, there is no Time Travel and no Fail-safe. Use to query files without loading them.'],
      ice:   ['Iceberg: open format', 'Data and metadata sit in your bucket in the Iceberg format, so other engines can read them. With Snowflake as the catalog it is writable. Use to share one copy across tools.']
    };
    var ttHead = document.getElementById('tt-head');
    var ttDetail = document.getElementById('tt-detail');
    function ttUpdate(){ var d = TT[ttSel.value]; ttHead.textContent = d[0]; ttDetail.textContent = d[1]; }
    ttSel.addEventListener('change', ttUpdate);
    ttUpdate();
  }

  /* ---------- module 13: object chooser ---------- */
  var spSel = document.getElementById('sp-need');
  if(spSel){
    var SP = {
      rule:  ['SQL UDF', 'One SQL expression that returns a value per row. It can be inlined, so it is cheap, and every query shares the same rule.'],
      text:  ['Python UDF', 'Row-by-row logic that SQL cannot express well, or a Python package. Slower than SQL, so use it only when SQL falls short.'],
      param: ['Table function (UDTF)', 'Returns rows and takes parameters, and you call it with TABLE() in the FROM clause. Think of it as a view with arguments.'],
      admin: ['Scripting procedure', 'Snowflake Scripting gives you variables, loops, branches and cursors, plus the ability to run DDL and DML, and you start it with CALL.'],
      frame: ['Snowpark procedure', 'Python with DataFrames that compile to SQL, so the work runs on the warehouse. Good for teams that prefer Python to SQL.']
    };
    var spHead = document.getElementById('sp-head');
    var spDetail = document.getElementById('sp-detail');
    function spUpdate(){ var d = SP[spSel.value]; spHead.textContent = d[0]; spDetail.textContent = d[1]; }
    spSel.addEventListener('change', spUpdate);
    spUpdate();
  }

  /* ---------- module 14: function chooser ---------- */
  var cxSel = document.getElementById('cx-need');
  if(cxSel){
    var CX = {
      mood:    ['SENTIMENT', 'Returns a score from -1 to 1 per text. Average it by week or product to track mood over time.'],
      route:   ['CLASSIFY_TEXT', 'Give it the categories billing, shipping and product, and it returns the best match for each ticket.'],
      short:   ['SUMMARIZE', 'Shortens long notes. For many rows at once, join them with LISTAGG first and summarize the result.'],
      extract: ['COMPLETE', 'A prompt to a language model. State the task, limit the answer length and pass the text. Validate what comes back.'],
      future:  ['FORECAST', 'An ML function trained on your daily history. It returns predictions with lower and upper bounds.']
    };
    var cxHead = document.getElementById('cx-head');
    var cxDetail = document.getElementById('cx-detail');
    function cxUpdate(){ var d = CX[cxSel.value]; cxHead.textContent = d[0]; cxDetail.textContent = d[1]; }
    cxSel.addEventListener('change', cxUpdate);
    cxUpdate();
  }

  /* ---------- module 15: materialization chooser ---------- */
  var plSel = document.getElementById('pl-mat');
  if(plSel){
    var PL = {
      view: ['view', 'Stores only the query. Always fresh and free to store, but the cost is paid every time someone reads it. Good for light staging models.'],
      table: ['table', 'Rebuilds the whole table on every run. Fast to read and simple, but the run gets slower as the data grows.'],
      incr: ['incremental', 'Processes only new or changed rows and merges them in. Cheap for big tables, and you must handle updates and deletes on purpose.'],
      snap: ['snapshot', 'Keeps history of changing rows, with valid-from and valid-to dates, in the style of a slowly changing dimension.'],
      eph: ['ephemeral', 'Builds nothing. The model is inlined as a subquery into whatever uses it. Good for small reusable steps.']
    };
    var plHead = document.getElementById('pl-head');
    var plDetail = document.getElementById('pl-detail');
    function plUpdate(){ var d = PL[plSel.value]; plHead.textContent = d[0]; plDetail.textContent = d[1]; }
    plSel.addEventListener('change', plUpdate);
    plUpdate();
  }

  /* ---------- module 16: symptom chooser ---------- */
  var dqSel = document.getElementById('dq-sym');
  if(dqSel){
    var DQ = {
      late:   ['Freshness check and alert', 'Check the newest load time with the FRESHNESS metric or a MAX(loaded_at) query, and alert when it is older than the schedule allows.'],
      wrong:  ['Value checks', 'Add a custom data metric function or a SQL check that counts bad values, run it on a schedule, and gate the pipeline on the result.'],
      who:    ['ACCESS_HISTORY', 'It records the base objects each query read, so you can list the users and queries that touched the table, even through views.'],
      impact: ['OBJECT_DEPENDENCIES and lineage', 'List what is built on the column or table before you change it. Snowsight lineage shows the same thing as a graph.'],
      fail:   ['Query, task and copy history', 'Use QUERY_HISTORY, TASK_HISTORY and COPY_HISTORY to group failures by error. A pattern usually appears quickly.']
    };
    var dqHead = document.getElementById('dq-head');
    var dqDetail = document.getElementById('dq-detail');
    function dqUpdate(){ var d = DQ[dqSel.value]; dqHead.textContent = d[0]; dqDetail.textContent = d[1]; }
    dqSel.addEventListener('change', dqUpdate);
    dqUpdate();
  }

  /* ---------- module 17: exam domain guide ---------- */
  var exSel = document.getElementById('ex-dom');
  if(exSel){
    var EX = {
      arch:  ['About 25%: features and architecture', 'The three layers, editions, virtual warehouses, storage and the tools you use. Revisit Modules 1, 2, 3 and 12.'],
      sec:   ['About 20%: account access and security', 'Roles and grants, system roles, masking and row access policies, network and authentication controls. Revisit Module 8.'],
      perf:  ['About 15%: performance concepts', 'Micro-partitions, pruning, clustering, caches, the Query Profile and warehouse sizing. Revisit Modules 10, 3 and 11.'],
      load:  ['About 10%: data loading and unloading', 'Stages, file formats, COPY INTO, Snowpipe and unloading to files. Revisit Modules 4 and 5.'],
      xform: ['About 20%: data transformations', 'SQL, semi-structured data, UDFs, stored procedures, streams and tasks. Revisit Modules 5, 9 and 13.'],
      prot:  ['About 10%: data protection and sharing', 'Time Travel, Fail-safe, cloning, replication and secure data sharing. Revisit Modules 6 and 7.']
    };
    var exHead = document.getElementById('ex-head');
    var exDetail = document.getElementById('ex-detail');
    function exUpdate(){ var d = EX[exSel.value]; exHead.textContent = d[0]; exDetail.textContent = d[1]; }
    exSel.addEventListener('change', exUpdate);
    exUpdate();
  }

  /* =====================================================================
     CORE: progress store, course outline, search, theme, module features
     ===================================================================== */
  var D = window.SFW || { modules: [], index: [], project: { steps: 7 } };
  var body = document.body;
  var ROOT = body.getAttribute('data-root') || '';
  var PAGE = body.getAttribute('data-page') || '';
  var MOD  = +body.getAttribute('data-module') || 0;
  var PARTS = 5;
  var TOTAL = (D.modules && D.modules.length) || 17;

  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function modUrl(n, id){ return ROOT + 'modules/module-' + n + '.html' + (id ? '#' + id : ''); }
  function modTitle(n){ for(var i = 0; i < D.modules.length; i++) if(D.modules[i].n === n) return D.modules[i].title; return 'Module ' + n; }

  /* ---------- progress store (one key, shared by every page, this browser only) ---------- */
  var KEY = 'sfw.v1';
  function loadStore(){
    var o = {};
    try{ o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; }catch(e){ o = {}; }
    o.parts = o.parts || {}; o.quiz = o.quiz || {}; o.attempts = o.attempts || {};
    o.tasks = o.tasks || {}; o.project = o.project || {}; o.completed = o.completed || {};
    if(!o.migrated){            /* bring over progress saved by the earlier per-module keys */
      for(var n = 1; n <= 40; n++){
        try{
          var old = JSON.parse(localStorage.getItem('snowflake-workbook-m' + n) || 'null');
          if(old){ o.parts[n] = o.parts[n] || {}; for(var k in old) if(old[k]) o.parts[n][k] = true; }
        }catch(e){}
      }
      o.migrated = 1;
    }
    return o;
  }
  var S = loadStore();
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
  save();

  function doneCount(n){ var p = S.parts[n] || {}, c = 0; for(var i = 1; i <= PARTS; i++) if(p[i]) c++; return c; }
  function touched(n){
    function has(o){ return o && Object.keys(o).length > 0; }
    return has(S.quiz[n]) || has(S.attempts[n]) || has(S.tasks[n]);
  }
  function status(n){
    if(S.completed[n] === true) return 'complete';
    if(S.completed[n] === false) return 'none';
    var c = doneCount(n);
    if(c >= PARTS) return 'complete';
    return (c > 0 || touched(n)) ? 'progress' : 'none';
  }
  function statusLabel(n){
    if(S.completed[n] === false) return 'Not completed';
    var s = status(n);
    return s === 'complete' ? 'Completed' : s === 'progress' ? (doneCount(n) + ' of ' + PARTS + ' parts') : 'Not started';
  }
  function modulesComplete(){ var c = 0; for(var n = 1; n <= TOTAL; n++) if(status(n) === 'complete') c++; return c; }
  function projectDone(){ var c = 0, p = S.project; for(var k in p) if(p[k]) c++; return c; }
  function anyProgress(){ for(var n = 1; n <= TOTAL; n++) if(status(n) !== 'none') return true; return false; }

  /* where "Continue" should take the learner */
  function resumeTarget(){
    var last = S.last;
    if(last && last.m && status(last.m) !== 'complete') return { href: modUrl(last.m, last.id), text: 'Continue Module ' + last.m, m: last.m };
    for(var n = 1; n <= TOTAL; n++){
      if(status(n) !== 'complete') return { href: modUrl(n), text: (anyProgress() ? 'Continue Module ' : 'Start Module ') + n, m: n };
    }
    return { href: ROOT + 'projects.html', text: 'Open the hands-on project', m: 0 };
  }

  var saveTimer = null;
  function saveSoon(){ clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); }

  /* ---------- theme ---------- */
  function effectiveTheme(){
    var t = document.documentElement.getAttribute('data-theme');
    if(t) return t;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  var themeBtn = $('#theme-toggle');
  function paintThemeBtn(){
    if(!themeBtn) return;
    var dark = effectiveTheme() === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
    themeBtn.innerHTML = dark
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  }
  if(themeBtn){
    themeBtn.addEventListener('click', function(){
      var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try{ localStorage.setItem('sfw.theme', next); }catch(e){}
      paintThemeBtn();
    });
    paintThemeBtn();
  }

  /* ---------- copy buttons (works on every page, including code added later) ---------- */
  function copyText(text, done, fail){
    function legacy(){
      try{
        var ta = el('textarea'); ta.value = text; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy'); document.body.removeChild(ta);
        ok ? done() : fail();
      }catch(e){ fail(); }
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, legacy);
    } else { legacy(); }
  }
  document.addEventListener('click', function(ev){
    var btn = ev.target.closest && ev.target.closest('button.copy');
    if(!btn) return;
    var box = btn.closest('.code');
    var code = box && box.querySelector('code');
    if(!code) return;
    function flash(msg){ btn.textContent = msg; clearTimeout(btn._t); btn._t = setTimeout(function(){ btn.textContent = 'Copy'; }, 2000); }
    copyText(code.textContent, function(){ flash('Copied'); }, function(){
      try{ var r = document.createRange(); r.selectNodeContents(code); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }catch(e){}
      flash('Press Ctrl+C');
    });
  });

  /* ---------- course outline drawer ---------- */
  var pane = $('#course-pane'), backdrop = $('.course-backdrop'), outline = $('#course-outline');
  var toggle = $('.outline-toggle'), closeBtn = $('.pane-close');
  var lastFocus = null;
  function setPane(open){
    if(!pane) return;
    pane.classList.toggle('open', open);
    if(backdrop) backdrop.classList.toggle('open', open);
    body.classList.toggle('course-open', open);
    pane.setAttribute('aria-hidden', String(!open));
    if(open){ pane.removeAttribute('inert'); } else { pane.setAttribute('inert', ''); }
    if(toggle) toggle.setAttribute('aria-expanded', String(open));
    if(open){ lastFocus = document.activeElement; setTimeout(function(){ if(closeBtn) closeBtn.focus(); }, 30); }
    else if(lastFocus && lastFocus.focus){ lastFocus.focus(); }
  }
  if(pane){
    pane.setAttribute('inert', '');
    D.modules.forEach(function(m){
    var row = el('div', 'outline-row');
    row.setAttribute('data-module', m.n);
      var a = el('a', 'outline-module');
      a.href = modUrl(m.n);
      a.innerHTML = '<span class="num"></span><span class="name"></span><span class="state"></span>';
      a.querySelector('.num').textContent = m.n;
      a.querySelector('.name').textContent = m.title;
    var complete = el('button', 'outline-complete');
    complete.type = 'button';
    complete.innerHTML = '&#10003;';
    complete.setAttribute('aria-pressed', 'false');
    complete.addEventListener('click', function(){
      S.completed[m.n] = complete.getAttribute('aria-pressed') === 'true' ? false : true;
      save();
      refreshAll();
    });
    row.appendChild(a);
    row.appendChild(complete);
    outline.appendChild(row);
    });
    outline.appendChild(el('div', 'outline-sep', 'Practice'));
    var pa = el('a', 'outline-module');
    pa.href = ROOT + 'projects.html'; pa.setAttribute('data-project', '1');
    pa.innerHTML = '<span class="num">&#9881;</span><span class="name">Hands-on project: Flat JSON to curated orders</span><span class="state"></span>';
    outline.appendChild(pa);

    if(toggle) toggle.addEventListener('click', function(){ setPane(!pane.classList.contains('open')); });
    if(closeBtn) closeBtn.addEventListener('click', function(){ setPane(false); });
    if(backdrop) backdrop.addEventListener('click', function(){ setPane(false); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && pane.classList.contains('open')) setPane(false); });
    var rs = $('#reset-progress');
    if(rs) rs.addEventListener('click', function(){
      if(!window.confirm('Reset all progress, quiz results and saved exercise answers in this browser? This cannot be undone.')) return;
      try{ localStorage.removeItem(KEY); }catch(e){}
      S = { parts: {}, quiz: {}, attempts: {}, tasks: {}, project: {}, completed: {}, migrated: 1 };
      save(); window.location.reload();
    });
  }

  function refreshOutline(){
    if(outline){
      $$('.outline-row[data-module]', outline).forEach(function(row){
        var n = +row.getAttribute('data-module'), st = status(n), a = $('.outline-module', row), complete = $('.outline-complete', row);
        a.querySelector('.state').textContent = statusLabel(n);
        a.classList.toggle('completed', st === 'complete');
        a.classList.toggle('progress', st === 'progress');
        a.classList.toggle('current', n === MOD && PAGE === 'module');
        var checked = S.completed[n] === true || (typeof S.completed[n] === 'undefined' && st === 'complete');
        complete.setAttribute('aria-pressed', String(checked));
        complete.title = checked ? 'Mark Module ' + n + ' not completed' : 'Mark Module ' + n + ' complete';
        complete.setAttribute('aria-label', complete.title);
      });
      var pa = $('.outline-module[data-project]', outline);
      if(pa){
        var pc = projectDone(), pt = D.project.steps;
        pa.querySelector('.state').textContent = pc >= pt ? 'Completed' : pc > 0 ? pc + ' of ' + pt + ' steps' : 'Not started';
        pa.classList.toggle('completed', pc >= pt);
        pa.classList.toggle('progress', pc > 0 && pc < pt);
        pa.classList.toggle('current', PAGE === 'project');
      }
    }
    var done = modulesComplete();
    var txt = $('#course-progress-text'); if(txt) txt.textContent = done + ' of ' + TOTAL + ' modules complete';
    var bar = $('#course-progress-bar'); if(bar) bar.style.width = (done / TOTAL * 100) + '%';
    var rl = $('#resume-link'); if(rl){ var t = resumeTarget(); rl.href = t.href; rl.textContent = t.text; }
  }

  /* ---------- home page: live module cards + continue button ---------- */
  function refreshHome(){
    $$('a.module-card[data-module]').forEach(function(card){
      var n = +card.getAttribute('data-module'), st = status(n);
      var pill = card.querySelector('.pill');
      pill.textContent = statusLabel(n);
      pill.className = 'pill ' + (st === 'complete' ? 'complete' : st === 'progress' ? 'in-progress' : 'not-started');
      card.querySelector('.track > i').style.width = (doneCount(n) / PARTS * 100) + '%';
    });
    var cta = $('#hero-cta');
    if(cta){ var t = resumeTarget(); cta.href = t.href; cta.textContent = t.text; }
    var line = $('#resume-line');
    if(line){
      var done = modulesComplete();
      if(anyProgress()){
        line.hidden = false;
        line.innerHTML = '<b>' + done + ' of ' + TOTAL + '</b> modules complete. Your progress is saved in this browser.';
      } else { line.hidden = true; }
    }
  }

  /* ---------- module page: progress bar, parts, scroll-spy ---------- */
  var article = MOD ? document.getElementById('module-' + MOD) : null;
  var mprog = null;
  function refreshModule(){
    if(!article) return;
    var c = doneCount(MOD);
    if(mprog){
      mprog.classList.toggle('complete', c >= PARTS);
      mprog.querySelector('.track > i').style.width = (c / PARTS * 100) + '%';
      mprog.querySelector('.mprog-text').textContent = c >= PARTS ? 'Module complete' : c + ' of ' + PARTS + ' parts done';
    }
    $$('.toc a', article).forEach(function(a, i){ a.classList.toggle('is-done', !!(S.parts[MOD] && S.parts[MOD][i + 1])); });
  }
  function refreshAll(){ refreshOutline(); refreshHome(); refreshModule(); refreshProject(); }

  function initModule(){
    if(!article) return;
    var head = $('.m-head', article), toc = $('.toc', article);
    mprog = el('div', 'mprog', '<div class="track"><i></i></div><span class="mprog-text"></span>');
    if(head) head.insertBefore(mprog, toc);

    $$('.done input[data-part]', article).forEach(function(b){
      var k = b.getAttribute('data-part');
      b.checked = !!(S.parts[MOD] && S.parts[MOD][k]);
      b.addEventListener('change', function(){
        S.parts[MOD] = S.parts[MOD] || {};
        if(b.checked) S.parts[MOD][k] = true; else delete S.parts[MOD][k];
        save(); refreshAll();
      });
    });

    /* scroll-spy: highlight the part you are reading and remember where you were */
    var secs = $$('.part[id]', article), links = $$('.toc a', article);
    if('IntersectionObserver' in window){
      var spy = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(!en.isIntersecting) return;
          var id = en.target.id;
          links.forEach(function(a){ a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + id)); });
          S.last = { m: MOD, id: id }; saveSoon();
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      secs.forEach(function(s){ spy.observe(s); });
    }

    initQuiz();
    initExercise();
    initPager();
  }

  /* ---------- quiz: scored, persistent, retryable ---------- */
  function initQuiz(){
    var quiz = $('.quiz', article);
    if(!quiz) return;
    var qs = $$('.q', quiz);
    S.quiz[MOD] = S.quiz[MOD] || {};
    var sum = el('div', 'quiz-sum', '<span class="score" role="status"></span><button type="button" class="btn-sm">Retry quiz</button>');
    quiz.parentNode.insertBefore(sum, quiz.nextSibling);
    var retry = $('button', sum), score = $('.score', sum);

    function paintQ(q, st){
      var ans = +q.getAttribute('data-answer'), fb = $('.fb', q), btns = $$('.opts button', q);
      btns.forEach(function(b, i){
        b.classList.remove('ok', 'miss'); b.disabled = false;
        if(st && st.miss && st.miss.indexOf(i) > -1){ b.classList.add('miss'); b.disabled = true; }
        if(st && st.done && i === ans){ b.classList.add('ok'); }
        if(st && st.done) b.disabled = true;
      });
      if(!st || (!st.done && !(st.miss && st.miss.length))){ fb.hidden = true; fb.textContent = ''; return; }
      fb.hidden = false;
      if(st.done && st.ok){ fb.className = 'fb ok'; fb.textContent = 'Correct. ' + q.getAttribute('data-why'); }
      else if(st.done){ fb.className = 'fb hint'; fb.textContent = 'The answer is highlighted. ' + q.getAttribute('data-why'); }
      else { fb.className = 'fb miss'; fb.textContent = 'Not quite. Try another answer.'; }
    }
    function paintAll(){
      var right = 0, answered = 0;
      qs.forEach(function(q, i){
        var st = S.quiz[MOD][i]; paintQ(q, st);
        if(st && st.done){ answered++; if(st.ok) right++; }
      });
      var any = Object.keys(S.quiz[MOD]).length > 0;
      sum.classList.toggle('pass', answered === qs.length && right === qs.length);
      retry.hidden = !any;
      if(!any) score.textContent = 'Pick an answer to start. You get two tries per question.';
      else if(answered < qs.length) score.textContent = right + ' correct so far, ' + (qs.length - answered) + ' to go.';
      else score.textContent = 'You got ' + right + ' of ' + qs.length + ' right.' + (right === qs.length ? ' Nicely done.' : ' Retry to improve it.');
    }
    qs.forEach(function(q, i){
      var ans = +q.getAttribute('data-answer');
      $$('.opts button', q).forEach(function(b, j){
        b.addEventListener('click', function(){
          var st = S.quiz[MOD][i] || (S.quiz[MOD][i] = { miss: [], done: false, ok: false });
          if(st.done) return;
          if(j === ans){ st.done = true; st.ok = true; }
          else {
            st.miss.push(j);
            if(st.miss.length >= 2){ st.done = true; st.ok = false; }
          }
          save(); paintAll(); refreshOutline();
        });
      });
    });
    retry.addEventListener('click', function(){ S.quiz[MOD] = {}; save(); paintAll(); refreshOutline(); });
    paintAll();
  }

  /* ---------- exercise workspace: write answers, tick tasks, compare in the solution ---------- */
  function initExercise(){
    var sec = $('section[id$="-exercise"]', article);
    if(!sec) return;
    var items = $$('.task ol > li', sec);
    if(!items.length) return;
    S.attempts[MOD] = S.attempts[MOD] || {}; S.tasks[MOD] = S.tasks[MOD] || {};
    var sum = el('p', 'ex-sum'); sec.querySelector('.task').appendChild(sum);
    function paintSum(){
      var c = 0; items.forEach(function(_, i){ if(S.tasks[MOD][i]) c++; });
      sum.textContent = c + ' of ' + items.length + ' tasks marked as tried';
    }
    items.forEach(function(li, i){
      var has = !!S.attempts[MOD][i];
      var d = el('details', 'ex-pad');
      d.open = has;
      d.innerHTML = '<summary>Write your answer <label class="ex-tick"><input type="checkbox"> I have tried this task</label></summary>' +
        '<textarea rows="7" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your SQL for task ' + (i + 1) + '" placeholder="-- Your SQL for task ' + (i + 1) + '. It saves automatically in this browser."></textarea>' +
        '<div class="ex-tools"><span class="ex-saved" role="status"></span><button type="button" class="link-btn ex-clear">Clear</button></div>';
      li.appendChild(d);
      var ta = $('textarea', d), tick = $('input', d), saved = $('.ex-saved', d);
      ta.value = S.attempts[MOD][i] || '';
      tick.checked = !!S.tasks[MOD][i];
      $('label', d).addEventListener('click', function(e){ e.stopPropagation(); });
      var t = null;
      ta.addEventListener('input', function(){
        clearTimeout(t);
        t = setTimeout(function(){
          if(ta.value.trim()){ S.attempts[MOD][i] = ta.value; } else { delete S.attempts[MOD][i]; }
          save(); saved.textContent = 'Saved'; refreshOutline();
        }, 350);
      });
      tick.addEventListener('change', function(){
        if(tick.checked) S.tasks[MOD][i] = true; else delete S.tasks[MOD][i];
        save(); paintSum(); refreshOutline();
      });
      $('.ex-clear', d).addEventListener('click', function(){
        if(ta.value.trim() && !window.confirm('Clear your answer to task ' + (i + 1) + '?')) return;
        ta.value = ''; delete S.attempts[MOD][i]; save(); saved.textContent = 'Cleared';
      });
    });
    paintSum();

    /* the solution panel shows what you wrote, next to the tutor's answer */
    var rev = $('details.reveal', article);
    if(!rev) return;
    var inner = $('.inner', rev);
    var panel = el('div', 'attempts'); inner.insertBefore(panel, inner.firstChild);
    function paintPanel(){
      var keys = Object.keys(S.attempts[MOD] || {}).sort(function(a, b){ return a - b; });
      if(!keys.length){
        panel.innerHTML = '<h4>Your attempts</h4><p>You have not written anything in the exercise boxes yet. Try a task first, then compare it with the solution below. <a href="#' + sec.id + '">Back to the exercise</a></p>';
        return;
      }
      panel.innerHTML = '<h4>Your attempts</h4><p>This is what you saved in Part 4. Compare it with my solution below.</p>';
      keys.forEach(function(k){
        var box = el('div', 'code');
        box.innerHTML = '<div class="code-bar"><span>your_task_' + (+k + 1) + '.sql</span><button type="button" class="copy">Copy</button></div><pre><code class="sql"></code></pre>';
        $('code', box).textContent = S.attempts[MOD][k];
        paint($('code', box));
        panel.appendChild(box);
      });
    }
    rev.addEventListener('toggle', function(){ if(rev.open) paintPanel(); });
    $('summary', rev).addEventListener('click', paintPanel);
    paintPanel();
  }

  /* ---------- previous / next module ---------- */
  function initPager(){
    var nav = el('nav', 'pager'); nav.setAttribute('aria-label', 'Module navigation');
    var html = '';
    if(MOD > 1) html += '<a class="pv" href="' + modUrl(MOD - 1) + '"><small>Previous</small><b>Module ' + (MOD - 1) + ': ' + esc(modTitle(MOD - 1)) + '</b></a>';
    if(MOD < TOTAL) html += '<a class="nx' + (MOD === 1 ? ' solo' : '') + '" href="' + modUrl(MOD + 1) + '"><small>Next</small><b>Module ' + (MOD + 1) + ': ' + esc(modTitle(MOD + 1)) + '</b></a>';
    else html += '<a class="nx" href="' + ROOT + 'projects.html"><small>Next</small><b>Hands-on project: Flat JSON to curated orders</b></a>';
    nav.innerHTML = html;
    article.appendChild(nav);
  }

  /* ---------- hands-on project: step checklist ---------- */
  var pbox = null;
  function refreshProject(){
    if(PAGE !== 'project' || !pbox) return;
    var c = projectDone(), t = D.project.steps;
    pbox.querySelector('.track > i').style.width = (c / t * 100) + '%';
    pbox.querySelector('.mprog-text').textContent = c >= t ? 'Project complete' : c + ' of ' + t + ' steps done';
    pbox.classList.toggle('complete', c >= t);
  }
  function initProject(){
    if(PAGE !== 'project') return;
    var h = $$('h3').filter(function(x){ return /run guide/i.test(x.textContent); })[0];
    var ol = h && h.nextElementSibling;
    if(!ol || ol.tagName !== 'OL') return;
    ol.className = 'checklist';
    $$('li', ol).forEach(function(li, i){
      var k = String(i + 1);
      li.innerHTML = '<label><input type="checkbox"><span>' + li.innerHTML + '</span></label>';
      var cb = $('input', li);
      cb.checked = !!S.project[k]; li.classList.toggle('is-done', cb.checked);
      cb.addEventListener('change', function(){
        if(cb.checked) S.project[k] = true; else delete S.project[k];
        li.classList.toggle('is-done', cb.checked);
        save(); refreshAll();
      });
    });
    h.textContent = 'Step-by-step run guide (tick each step as you finish it)';
    pbox = el('div', 'pprog mprog', '<div class="track"><i></i></div><span class="mprog-text"></span>');
    var sub = $('.sub'); if(sub) sub.parentNode.insertBefore(pbox, sub.nextSibling);
  }

  /* ---------- search ---------- */
  var dlg = null, sInput, sList, sel = -1, hits = [];
  function buildSearch(){
    dlg = el('dialog', 'search'); dlg.setAttribute('aria-label', 'Search the course');
    dlg.innerHTML = '<div class="search-box"><div class="search-input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="search" placeholder="Search modules, SQL and concepts" aria-label="Search the course" autocomplete="off" spellcheck="false"></div>' +
      '<ul class="search-results" role="listbox"></ul>' +
      '<div class="search-foot"><span><kbd>&uarr;</kbd> <kbd>&darr;</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span></div></div>';
    body.appendChild(dlg);
    sInput = $('input', dlg); sList = $('.search-results', dlg);
    sInput.addEventListener('input', runSearch);
    dlg.addEventListener('click', function(e){ if(e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function(e){
      if(e.key === 'ArrowDown'){ e.preventDefault(); move(1); }
      else if(e.key === 'ArrowUp'){ e.preventDefault(); move(-1); }
      else if(e.key === 'Enter'){ var a = $$('a', sList)[sel]; if(a){ e.preventDefault(); window.location.href = a.href; dlg.close(); } }
    });
    sList.addEventListener('click', function(e){ if(e.target.closest('a')) dlg.close(); });
  }
  function move(d){
    var links = $$('a', sList); if(!links.length) return;
    sel = (sel + d + links.length) % links.length;
    links.forEach(function(a, i){ a.classList.toggle('sel', i === sel); });
    links[sel].scrollIntoView({ block: 'nearest' });
  }
  function hl(text, terms){
    var out = esc(text);
    terms.forEach(function(t){
      if(!t) return;
      out = out.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>');
    });
    return out;
  }
  function runSearch(){
    var q = sInput.value.trim().toLowerCase(), html = '';
    sel = -1;
    if(!q){
      html += '<li class="search-group">Jump to a module</li>';
      D.modules.forEach(function(m){
        html += '<li><a href="' + modUrl(m.n) + '"><b>Module ' + m.n + ': ' + esc(m.title) + '</b><span>' + statusLabel(m.n) + '</span></a></li>';
      });
      html += '<li><a href="' + ROOT + 'projects.html"><b>Hands-on project: Flat JSON to curated orders</b><span>Streams, flat VARIANT records, a JavaScript procedure and a stream-triggered task</span></a></li>';
      sList.innerHTML = html; return;
    }
    var terms = q.split(/\s+/).filter(Boolean);
    hits = [];
    D.index.forEach(function(e){
      var title = (e.t + ' ' + (e.m ? modTitle(e.m) : 'project')).toLowerCase(), text = e.x.toLowerCase(), score = 0, ok = true;
      terms.forEach(function(t){
        var inT = title.indexOf(t) > -1, inX = text.indexOf(t) > -1;
        if(!inT && !inX) ok = false;
        score += (inT ? 6 : 0) + (inX ? 1 : 0);
      });
      if(ok) hits.push({ e: e, s: score });
    });
    hits.sort(function(a, b){ return b.s - a.s; });
    hits = hits.slice(0, 25);
    if(!hits.length){ sList.innerHTML = '<li><p class="search-empty">No match for &ldquo;' + esc(sInput.value) + '&rdquo;. Try a shorter word, like <i>stream</i> or <i>warehouse</i>.</p></li>'; return; }
    hits.forEach(function(h){
      var e = h.e, i = e.x.toLowerCase().indexOf(terms[0]);
      var snip = i < 0 ? e.x.slice(0, 130) : (i > 60 ? '\u2026' : '') + e.x.slice(Math.max(0, i - 60), i + 90) + '\u2026';
      var href = e.m ? modUrl(e.m, e.id) : ROOT + 'projects.html#' + e.id;
      var label = e.m ? 'Module ' + e.m + ' \u00b7 ' + esc(e.t) : 'Project \u00b7 ' + esc(e.t);
      html += '<li><a href="' + href + '"><b>' + label + '</b><span>' + hl(snip, terms) + '</span></a></li>';
    });
    sList.innerHTML = html; move(1);
  }
  function openSearch(){
    if(!dlg) buildSearch();
    if(!dlg.open) dlg.showModal();
    sInput.value = ''; runSearch(); sInput.focus();
  }
  $$('#search-open, [data-open-search]').forEach(function(b){ b.addEventListener('click', openSearch); });
  document.addEventListener('keydown', function(e){
    var tag = (e.target && e.target.tagName) || '';
    var typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable);
    if(((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey)){
      e.preventDefault(); openSearch();
    }
  });

  /* ---------- reveal-on-scroll for parts (respects reduced motion) ---------- */
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
    body.classList.add('motion-ready');
    var po = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('visible'); po.unobserve(en.target); } });
    }, { threshold: .05 });
    $$('.part').forEach(function(p){ po.observe(p); });
  }

  window.addEventListener('storage', function(e){
    if(e.key === KEY){ S = loadStore(); refreshAll(); }
  });
  initModule();
  initProject();
  refreshAll();

})();
