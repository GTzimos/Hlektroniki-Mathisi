import hashlib
import json
import os
import sqlite3
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, cast

DB_PATH = "eportfolio.db"


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db_connection()
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


class AppHandler(SimpleHTTPRequestHandler):
    def _send_json(self, code: int, payload: dict[str, Any]) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length)
        if not raw:
            return {}
        parsed = json.loads(raw.decode("utf-8"))
        if not isinstance(parsed, dict):
            raise ValueError("Expected JSON object")
        return cast(dict[str, Any], parsed)

    def do_POST(self):
        if self.path == "/api/signup":
            return self.handle_signup()
        if self.path == "/api/login":
            return self.handle_login()
        return self._send_json(404, {"error": "Endpoint not found"})

    def handle_signup(self):
        try:
            data = self._read_json_body()
        except Exception:
            return self._send_json(400, {"error": "Μη έγκυρα δεδομένα"})

        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip().lower()
        password = str(data.get("password", ""))

        if not name or not email or not password:
            return self._send_json(400, {"error": "Συμπλήρωσε όλα τα πεδία"})
        if len(password) < 6:
            return self._send_json(400, {"error": "Το password πρέπει να έχει τουλάχιστον 6 χαρακτήρες"})

        conn = get_db_connection()
        try:
            exists = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
            if exists:
                return self._send_json(409, {"error": "Υπάρχει ήδη λογαριασμός με αυτό το email"})

            conn.execute(
                "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
                (name, email, hash_password(password), datetime.now(timezone.utc).isoformat()),
            )
            conn.commit()
        finally:
            conn.close()

        return self._send_json(201, {"ok": True, "user": {"name": name, "email": email}})

    def handle_login(self):
        try:
            data = self._read_json_body()
        except Exception:
            return self._send_json(400, {"error": "Μη έγκυρα δεδομένα"})

        email = str(data.get("email", "")).strip().lower()
        password = str(data.get("password", ""))
        if not email or not password:
            return self._send_json(400, {"error": "Συμπλήρωσε email και password"})

        conn = get_db_connection()
        try:
            row = conn.execute(
                "SELECT name, email, password_hash FROM users WHERE email = ?",
                (email,),
            ).fetchone()
        finally:
            conn.close()

        if not row or row["password_hash"] != hash_password(password):
            return self._send_json(401, {"error": "Λάθος στοιχεία σύνδεσης"})

        return self._send_json(200, {"ok": True, "user": {"name": row["name"], "email": row["email"]}})


def main():
    init_db()
    port = int(os.environ.get("PORT", "5500"))
    server = ThreadingHTTPServer(("127.0.0.1", port), AppHandler)
    print(f"Server started at http://127.0.0.1:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
