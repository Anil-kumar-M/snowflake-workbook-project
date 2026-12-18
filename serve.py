#!/usr/bin/env python3
import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler


PORT = int(os.environ.get("PORT", "4173"))
ROOT = os.path.dirname(os.path.abspath(__file__))


class WorkbookHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        ".html": "text/html",
        ".js": "application/javascript",
        ".css": "text/css",
        ".json": "application/json",
        ".sql": "application/sql",
        ".svg": "image/svg+xml",
        "": "application/octet-stream",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), WorkbookHandler)
    print(f"Snowflake Workbook running at http://localhost:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
