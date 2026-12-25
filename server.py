#!/usr/bin/env python3
"""仏語ニュース帳のローカルサーバー（標準ライブラリのみ、この Mac からだけ使える）。

ブラウザは他サイトの RSS を直接読めないので、/feed?url=… で代わりに取ってくる。
取りに行く先は topics.js に書いてあるホストだけに限る。
"""
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8136
MAX = 8 * 1024 * 1024


def allowed_hosts():
    return set(re.findall(r"https://([^/'\"\s]+)", (ROOT / "topics.js").read_text("utf-8")))


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        if u.path != "/feed":
            return super().do_GET()
        url = urllib.parse.parse_qs(u.query).get("url", [""])[0]
        p = urllib.parse.urlsplit(url)
        if p.scheme != "https" or p.netloc not in allowed_hosts():
            return self.send_error(403)
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; feed-reader)", "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml"})
            with urllib.request.urlopen(req, timeout=12) as r:
                body = r.read(MAX)
        except (urllib.error.URLError, OSError) as e:
            print("feed:", url, e, file=sys.stderr)
            return self.send_error(502)
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    print(f"http://localhost:{PORT}/")
    ThreadingHTTPServer(("127.0.0.1", PORT), partial(Handler, directory=str(ROOT))).serve_forever()
