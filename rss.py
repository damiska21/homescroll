
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.request import Request, urlopen
from urllib.parse import urlparse, parse_qs

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith("/rss-feed"):
            self.send_error(404)
            return

        url = parse_qs(urlparse(self.path).query).get("url", [None])[0]

        if not url:
            self.send_error(400, "Missing url parameter")
            return

        try:
            req = Request(url, headers={
                "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
                "Accept": "application/rss+xml, application/xml, text/xml, */*"
            })

            with urlopen(req, timeout=15) as response:
                data = response.read()

            self.send_response(200)
            self.send_header("Content-Type", "application/xml; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(data)

        except Exception as e:
            print(f"RSS ERROR: {e}")
            self.send_error(500, str(e))


HTTPServer(("0.0.0.0", 8000), Handler).serve_forever()
