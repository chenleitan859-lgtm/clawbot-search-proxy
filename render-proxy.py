import os, json, urllib.request
from http.server import HTTPServer, BaseHTTPRequestHandler

OR_KEY = os.environ.get("OR_KEY", "")
OR_URL = "https://openrouter.ai/api/v1"
PORT = int(os.environ.get("PORT", 10000))

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length) if length else b"{}"
        auth = self.headers.get("Authorization", "")
        key = auth if auth else f"Bearer {OR_KEY}"
        headers = {"Content-Type": "application/json", "Authorization": key, "HTTP-Referer": "https://clawbot.hk"}
        try:
            data = json.loads(body)
            req = urllib.request.Request(OR_URL + self.path, json.dumps(data).encode(), headers)
            resp = urllib.request.urlopen(req, timeout=60)
            self.send_response(resp.status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(resp.read())
        except Exception as e:
            self.send_response(502)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": str(e)}).encode())
    def do_GET(self):
        if self.path == "/health":
            self.send_response(200); self.end_headers()
            self.wfile.write(b"OK")
            return
        self.do_POST()
    def log_message(self, *a): pass

HTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
