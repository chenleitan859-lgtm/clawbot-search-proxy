import os, json, urllib.request
from http.server import HTTPServer, BaseHTTPRequestHandler

OR_KEY = os.environ.get("OR_KEY", "")
PORT = int(os.environ.get("PORT", 10000))

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length) if length else b"{}"
        try:
            from curl_cffi import requests as cffi
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {OR_KEY}",
                "HTTP-Referer": "https://clawbot.hk",
                "X-Title": "Clawbot",
            }
            r = cffi.post("https://openrouter.ai/api/v1/chat/completions",
                data=body, headers=headers, impersonate="chrome120", timeout=60)
            self.send_response(r.status_code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(r.content)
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
    def log_message(self, *a): pass

HTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
