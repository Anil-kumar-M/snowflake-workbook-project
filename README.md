# Snowflake Workbook

## Purpose

Snowflake Workbook is a self-paced, browser-based training site for learning Snowflake through 17 hands-on modules and a practical project. It is intended for learners who want to run SQL in Snowflake while following tutor introductions, guided walkthroughs, exercises, solutions, and quizzes.

The repository contains the complete static workbook, runnable project SQL, search data, and progress-management behavior. It can be used for individual study, classroom instruction, workshops, or internal onboarding without requiring a build step or application framework.

The hands-on project brings Streams, flat semi-structured records, JavaScript stored procedures, audit logging, and stream-triggered Tasks together in an end-to-end pipeline. Raw records use separate `RECORD_CONTENT` and `RECORD_METADATA` `VARIANT` columns and do not require nested objects or arrays.

## Run locally

Requirements: Python 3.

```bash
cd snowflake-workbook-project
python3 serve.py
```

Open http://localhost:4173 (set `PORT=8080` to use another port).

In VS Code, run **Tasks: Run Task**, then choose **Snowflake Workbook: Start**.

## What learners can do

- **Course outline** (top bar): every module with its status, a Continue button, and a Reset button for shared machines.
- **Progress** is saved in the browser: parts marked done, quiz results, exercise answers, project steps. It carries across all pages.
- **Exercise boxes**: type an answer to each task in Part 4. It autosaves and appears above the tutor's solution when revealed.
- **Quizzes** are scored, allow two tries per question, and can be retried.
- **Search** (press `/` or `Ctrl+K`): full-text search across all modules and the project.
- **Project page**: tick the run-guide steps, copy each script, or download the `.sql` files.
- Light and dark theme toggle.

Progress lives in each learner's own browser (`localStorage`), so it is not shared between people or devices.

## Project layout

```
index.html            home page
projects.html         hands-on project
modules/module-N.html one page per module (content only)
assets/app.css        all styles
assets/app.js         all behaviour, including the per-module explorers
assets/search-index.js  generated: module list and search index
sql/                  runnable project scripts
tools/build_search_index.py  regenerates assets/search-index.js
```

## Editing content

Edit the module HTML directly. After changing module text, titles, or adding a module, regenerate the search index and module list:

```bash
python3 tools/build_search_index.py
```

Each module page keeps the same structure: five `<section class="part" id="mN-...">` parts, a `.task` list with an `<ol>` in the exercise, and a `.quiz` with `.q` blocks (`data-answer` is the index of the right option). The scripts rely on that structure.

## Deploy as static files

Upload `index.html`, `projects.html`, `modules/`, `assets/` and `sql/` to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, nginx, Apache). No build step is required.

## Docker

```bash
docker build -t snowflake-workbook .
docker run --rm -p 8080:80 snowflake-workbook
```

Open http://localhost:8080.

## Snowflake project

Run the files in `sql/` in numeric order in a Snowflake worksheet. `01_setup.sql` creates the project objects and `06_task.sql` creates the task that runs only when `ORDERS_STREAM` has data. Suspend the task when finished:

```sql
ALTER TASK STREAM_PROJECT_DB.STREAM_PROJECT.T_UPSERT_ORDER_ITEMS SUSPEND;
```
