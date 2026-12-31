#!/usr/bin/env python3
"""serve.py — dev server with no-store caching for local testing.

Plain `python3 -m http.server` lets browsers heuristically cache index.html
itself, so after a deploy/edit the page can load stale app.js/style.css refs
(2026-12-31: caused a real stale-cache confusion). This wrapper serves the
same folder but sends Cache-Control: no-store on every response, so the app
always loads fresh during development. The production site on GitHub Pages is
untouched — cache-bust query params (?v=...) remain the production strategy.

Usage:
    python3 tools/serve.py            # http://localhost:8000
    python3 tools/serve.py 8080       # custom port
"""
import http.server
import sys
from functools import partial


class NoStoreHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    handler = partial(NoStoreHandler, directory=".")
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as httpd:
        print(f"Serving {handler.keywords.get('directory', '.')} on http://localhost:{port} (no-store)")
        httpd.serve_forever()


if __name__ == "__main__":
    main()