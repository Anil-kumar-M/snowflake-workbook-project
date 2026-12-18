USE DATABASE STREAM_PROJECT_DB;
USE SCHEMA STREAM_PROJECT;

CREATE OR REPLACE PROCEDURE SP_UPSERT_ORDER_ITEMS()
RETURNS STRING
LANGUAGE JAVASCRIPT
EXECUTE AS OWNER
AS
$$
function execute(sqlText) {
  return snowflake.createStatement({sqlText: sqlText}).execute();
}

function sqlString(value) {
  return String(value == null ? '' : value).replace(/'/g, "''");
}

execute("INSERT INTO PROCEDURE_AUDIT_LOG " +
  "(PROCEDURE_NAME, STATUS, MESSAGE) " +
  "VALUES ('SP_UPSERT_ORDER_ITEMS', 'STARTED', 'Procedure execution started')");

try {
  var countResult = execute("SELECT COUNT(*) FROM V_ORDER_ITEMS");
  countResult.next();
  var streamRowCount = countResult.getColumnValue(1);

  execute("MERGE INTO ORDER_ITEMS_CURATED t " +
    "USING (" +
      "SELECT * FROM V_ORDER_ITEMS " +
      "QUALIFY ROW_NUMBER() OVER (" +
        "PARTITION BY CUSTOMER_ID, ITEM_ID " +
        "ORDER BY SOURCE_TIME DESC, METADATA$ROW_ID DESC) = 1" +
    ") s " +
    "ON t.CUSTOMER_ID = s.CUSTOMER_ID AND t.ITEM_ID = s.ITEM_ID " +
    "WHEN MATCHED THEN UPDATE SET " +
      "CUSTOMER_NAME = s.CUSTOMER_NAME, QUANTITY = s.QUANTITY, " +
      "UNIT_PRICE = s.UNIT_PRICE, ORDER_TOTAL = s.QUANTITY * s.UNIT_PRICE, " +
      "SOURCE_TIME = s.SOURCE_TIME, LOADED_AT = CURRENT_TIMESTAMP() " +
    "WHEN NOT MATCHED THEN INSERT (" +
      "CUSTOMER_ID, ITEM_ID, CUSTOMER_NAME, QUANTITY, UNIT_PRICE, ORDER_TOTAL, SOURCE_TIME" +
    ") VALUES (" +
      "s.CUSTOMER_ID, s.ITEM_ID, s.CUSTOMER_NAME, s.QUANTITY, " +
      "s.UNIT_PRICE, s.QUANTITY * s.UNIT_PRICE, s.SOURCE_TIME)");

  execute("INSERT INTO PROCEDURE_AUDIT_LOG " +
    "(PROCEDURE_NAME, STATUS, STREAM_ROW_COUNT, MESSAGE) " +
    "VALUES ('SP_UPSERT_ORDER_ITEMS', 'SUCCESS', " + streamRowCount +
    ", 'Order items upserted')");

  return 'Order items upserted';
} catch (error) {
  execute("INSERT INTO PROCEDURE_AUDIT_LOG " +
    "(PROCEDURE_NAME, STATUS, ERROR_MESSAGE) " +
    "VALUES ('SP_UPSERT_ORDER_ITEMS', 'ERROR', '" +
    sqlString(error.message) + "')");
  throw error;
}
$$;

CALL SP_UPSERT_ORDER_ITEMS();
SELECT * FROM PROCEDURE_AUDIT_LOG ORDER BY RUN_AT;
SELECT * FROM ORDER_ITEMS_CURATED ORDER BY CUSTOMER_ID, ITEM_ID;
