USE DATABASE STREAM_PROJECT_DB;
USE SCHEMA STREAM_PROJECT;
USE WAREHOUSE LEARN_WH;

-- Record content is flat: each raw row represents one order item.
-- Record metadata is also a flat VARIANT object.
INSERT INTO RAW_EVENTS (RECORD_CONTENT, RECORD_METADATA)
SELECT PARSE_JSON('{
  "order_id":"O-1001",
  "updated_at":"2026-12-18 10:15:00",
  "customer_id":"C-101",
  "customer_name":"Asha Patel",
  "item_id":"I-1",
  "quantity":2,
  "unit_price":25.50
}'), PARSE_JSON('{"source_system":"training","event_type":"order_item"}');

INSERT INTO RAW_EVENTS (RECORD_CONTENT, RECORD_METADATA)
SELECT PARSE_JSON('{
  "order_id":"O-1001",
  "updated_at":"2026-12-18 10:15:00",
  "customer_id":"C-101",
  "customer_name":"Asha Patel",
  "item_id":"I-2",
  "quantity":1,
  "unit_price":80.00
}'), PARSE_JSON('{"source_system":"training","event_type":"order_item"}');

INSERT INTO RAW_EVENTS (RECORD_CONTENT, RECORD_METADATA)
SELECT PARSE_JSON('{
  "order_id":"O-1002",
  "updated_at":"2026-12-18 10:20:00",
  "customer_id":"C-102",
  "customer_name":"Diego Silva",
  "item_id":"I-1",
  "quantity":3,
  "unit_price":25.50
}'), PARSE_JSON('{"source_system":"training","event_type":"order_item"}');

INSERT INTO RAW_EVENTS (RECORD_CONTENT, RECORD_METADATA)
SELECT PARSE_JSON('{
  "order_id":"O-1002",
  "updated_at":"2026-12-18 10:20:00",
  "customer_id":"C-102",
  "customer_name":"Diego Silva",
  "item_id":"I-3",
  "quantity":4,
  "unit_price":12.75
}'), PARSE_JSON('{"source_system":"training","event_type":"order_item"}');

SELECT COUNT(*) AS RAW_ROWS FROM RAW_EVENTS;
SELECT COUNT(*) AS STREAM_ROWS FROM ORDERS_STREAM;
