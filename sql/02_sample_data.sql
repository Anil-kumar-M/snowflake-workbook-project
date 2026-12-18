USE DATABASE STREAM_PROJECT_DB;
USE SCHEMA STREAM_PROJECT;
USE WAREHOUSE LEARN_WH;

INSERT INTO RAW_EVENTS (PAYLOAD) SELECT PARSE_JSON($$
{
  "order_id":"O-1001",
  "updated_at":"2026-12-18 10:15:00",
  "customer":{"id":"C-101","name":"Asha Patel"},
  "items":[
    {"item_id":"I-1","quantity":2,"unit_price":25.50},
    {"item_id":"I-2","quantity":1,"unit_price":80.00}
  ]
}
$$);

INSERT INTO RAW_EVENTS (PAYLOAD) SELECT PARSE_JSON($$
{
  "order_id":"O-1002",
  "updated_at":"2026-12-18 10:20:00",
  "customer":{"id":"C-102","name":"Diego Silva"},
  "items":[
    {"item_id":"I-1","quantity":3,"unit_price":25.50},
    {"item_id":"I-3","quantity":4,"unit_price":12.75}
  ]
}
$$);

SELECT COUNT(*) AS RAW_ROWS FROM RAW_EVENTS;
SELECT COUNT(*) AS STREAM_ROWS FROM ORDERS_STREAM;
