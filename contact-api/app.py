"""jonni-ai.com contact endpoint. Python stdlib only, no cookies.
POST /api/contact  (JSON: name, email, message, consent, lang, ts, website[honeypot])
GET  /api/contact/health
Stores messages in SQLite (/data/messages.db), purges >365 days, optional SMTP notification.
IPs are only kept in memory (hashed) for rate limiting and never written to disk."""
import json, os, re, sqlite3, smtplib, ssl, time, hashlib, threading
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

DB = os.environ.get('DB_PATH', '/data/messages.db')
RETENTION_DAYS = int(os.environ.get('RETENTION_DAYS', '365'))
SMTP = {k: os.environ.get('SMTP_' + k) for k in ('HOST', 'PORT', 'USER', 'PASS', 'FROM', 'TO')}
ALLOWED_ORIGIN = os.environ.get('ALLOWED_ORIGIN', 'https://jonni-ai.com')
EMAIL_RE = re.compile(r'^[^@\s]{1,64}@[^@\s]+\.[^@\s]{2,}$')
LIMITS = [(600, 3), (86400, 10)]          # max 3 per 10 min, 10 per day per IP
_hits, _lock = {}, threading.Lock()
_salt = os.urandom(16)

def db():
    c = sqlite3.connect(DB)
    c.execute('CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY, created INTEGER, lang TEXT, name TEXT, email TEXT, message TEXT, notified INTEGER DEFAULT 0)')
    return c

def purge():
    with db() as c:
        c.execute('DELETE FROM messages WHERE created < ?', (int(time.time()) - RETENTION_DAYS * 86400,))

def rate_ok(ip):
    key = hashlib.sha256(_salt + ip.encode()).hexdigest()
    now = time.time()
    with _lock:
        h = [t for t in _hits.get(key, []) if now - t < 86400]
        if any(sum(1 for t in h if now - t < win) >= n for win, n in LIMITS):
            _hits[key] = h; return False
        h.append(now); _hits[key] = h
        if len(_hits) > 5000:
            for k in [k for k, v in _hits.items() if not v or now - v[-1] > 86400]: _hits.pop(k, None)
    return True

def notify(name, email, message, lang):
    if not (SMTP['HOST'] and SMTP['TO']): return 0
    m = EmailMessage()
    m['Subject'] = '[jonni-ai.com] Nuevo mensaje de ' + re.sub(r'[\r\n\x00-\x1f]+', ' ', name)[:80]
    m['From'] = SMTP['FROM'] or SMTP['USER']; m['To'] = SMTP['TO']; m['Reply-To'] = email
    m.set_content(f'Nombre: {name}\nCorreo: {email}\nIdioma: {lang}\n\n{message}\n')
    with smtplib.SMTP(SMTP['HOST'], int(SMTP['PORT'] or 587), timeout=15) as s:
        s.starttls(context=ssl.create_default_context())
        if SMTP['USER']: s.login(SMTP['USER'], SMTP['PASS'])
        s.send_message(m)
    return 1

class H(BaseHTTPRequestHandler):
    server_version = 'contact'
    def _send(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(b)
    def log_message(self, *a): pass  # no access logs with IPs
    def do_GET(self):
        self._send(200, {'ok': True}) if self.path.rstrip('/') == '/api/contact/health' else self._send(404, {'ok': False})
    def do_POST(self):
        if self.path.rstrip('/') != '/api/contact': return self._send(404, {'ok': False})
        origin = self.headers.get('Origin', '')
        if origin and origin != ALLOWED_ORIGIN: return self._send(403, {'ok': False})
        n = int(self.headers.get('Content-Length') or 0)
        if n <= 0 or n > 20000: return self._send(413, {'ok': False})
        try: d = json.loads(self.rfile.read(n))
        except Exception: return self._send(400, {'ok': False})
        if str(d.get('website', '')).strip():  # honeypot: pretend success
            return self._send(200, {'ok': True})
        try: ts = int(str(d.get('ts', '0'))) / 1000
        except ValueError: ts = 0
        if not (3 <= time.time() - ts <= 86400):  # too fast (bot) or stale page
            return self._send(400, {'ok': False, 'error': 'timing'})
        name = str(d.get('name', '')).strip()[:100]; email = str(d.get('email', '')).strip()[:200]
        msg = str(d.get('message', '')).strip()[:4000]; lang = 'en' if d.get('lang') == 'en' else 'es'
        if not name or not EMAIL_RE.match(email) or len(msg) < 10 or d.get('consent') != 'yes':
            return self._send(422, {'ok': False, 'error': 'invalid'})
        if msg.lower().count('http') > 3: return self._send(422, {'ok': False, 'error': 'links'})
        ip = self.headers.get('X-Real-IP') or self.client_address[0]
        if not rate_ok(ip): return self._send(429, {'ok': False, 'error': 'rate'})
        with db() as c:
            cur = c.execute('INSERT INTO messages(created,lang,name,email,message) VALUES(?,?,?,?,?)', (int(time.time()), lang, name, email, msg))
            rid = cur.lastrowid
        try:
            if notify(name, email, msg, lang):
                with db() as c: c.execute('UPDATE messages SET notified=1 WHERE id=?', (rid,))
                print('notify ok', flush=True)
            else:
                print('notify skipped (SMTP not configured)', flush=True)
        except Exception as e:
            code = getattr(e, 'smtp_code', None)
            err = getattr(e, 'smtp_error', None)
            if isinstance(err, (bytes, bytearray)): err = err.decode('utf-8', 'replace')
            if err: err = str(err)[:200]
            print('notify failed:', type(e).__name__, 'smtp_code=', code, 'smtp_error=', err, flush=True)
        return self._send(200, {'ok': True})

def purger():
    while True:
        try: purge()
        except Exception as e: print('purge failed:', e, flush=True)
        time.sleep(86400)

if __name__ == '__main__':
    os.makedirs(os.path.dirname(DB), exist_ok=True); db().close()
    threading.Thread(target=purger, daemon=True).start()
    ThreadingHTTPServer(('0.0.0.0', 8080), H).serve_forever()
