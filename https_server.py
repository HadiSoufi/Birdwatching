import http.server, ssl, json, csv, time, os, socketserver
import io, traceback

P, C, K, D = 9000, 'cert.pem', 'key.pem', 'sightings.csv'
FLDS = ['id', 'lat', 'lng', 'desc', 'exp', 'created']
SECRET_KEY = 'birdwatcher2025'
sightings = []

def _sanitize_for_csv(t):
    if not isinstance(t, str): return t
    if t.startswith(('=', '+', '-', '@')): return f"'{t}"
    return t

class H(http.server.SimpleHTTPRequestHandler, socketserver.ThreadingMixIn):

    def address_string(self):
        return str(self.client_address[0])

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200, "ok")
        self.end_headers()

    def do_GET(self):
        if self.path != '/api/sightings': return super().do_GET()

        current_time = time.time() * 1000
        sightings[:] = [s for s in sightings if float(s['exp']) >= current_time]

        body = json.dumps(sightings).encode()
                
        self.send_response(200); self.send_header('Content-type','application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)
        
    def do_POST(self):
        valid_posts = [ '/api/sightings', '/api/login']
        if self.path not in valid_posts: return self.send_error(404)

        try:
            len = int(self.headers.get('Content-Length', 0))
            if len == 0: return self.send_error(411, 'Length Required')

            raw_data = self.rfile.read(len)
            row = json.loads(raw_data)
            
            match(self.path):
                case '/api/login':
                    password = row.pop('password', None)
                    if password != SECRET_KEY:
                        self.send_error(403, 'Forbidden: Invalid Admin Password')
                        return
                    self.send_response(200)
                    self.end_headers()
                    self.wfile.write(b'{"status":"ok"}')

                case '/api/sightings':
                    row['desc'] = _sanitize_for_csv(row.get('desc', ''))
                    exists = os.path.exists(D)
                    with open(D, 'a' if exists else 'w', newline='') as f:
                        w = csv.DictWriter(f, fieldnames=FLDS)
                        if not exists: w.writeheader()
                        w.writerow(row)
                    
                    sightings.append(row)

                    self.send_response(201)
                    self.end_headers()
                    self.wfile.write(b'{"status":"ok"}')
            return

        except Exception as e:
            traceback.print_exc()
            self.send_error(400, str(e))
            return

# Load sightings from CSV file. Iterates backwards to find recent sightings
# It's a CSV so that non-technical users can view and edit it easily
# Being a CSV, it's not the most performant. Iterating backwards circumvents this
def load_sightings():
    cutoff_ts = time.time() * 1000 - 3600000

    try:
        with open(D, 'rb') as f:
            f.seek(0, os.SEEK_END)
            file_size = f.tell()
            
            if file_size == 0:
                self.wfile.write(b'[]')
                return

            chunk_size = 4096
            pos = file_size
            remainder = b''
            
            # Read file backwards in chunks
            while pos > 0:
                read_size = min(chunk_size, pos)
                pos -= read_size
                f.seek(pos)
                chunk = f.read(read_size)
                
                # Combine with remainder from previous chunk
                current_data = chunk + remainder
                lines = current_data.split(b'\n')
                
                # The first part might be an incomplete line, save it for next iteration
                if pos > 0:
                    remainder = lines.pop(0)
                else:
                    remainder = b'' # We are at start of file
                    
                # Process lines in reverse order
                for line_bytes in reversed(lines):
                    if not line_bytes.strip(): continue
                    
                    try:
                        line_str = line_bytes.decode('utf-8')
                        # Quick parse to check timestamp without full CSV parsing first
                        parts = line_str.split(',')
                        if len(parts) < 5: continue 
                        
                        # Let's just parse the row properly to be safe
                        row_reader = csv.DictReader([line_str], fieldnames=FLDS)
                        row = next(row_reader)
                        
                        exp_ts = float(row.get('exp', 0))
                        
                        # Stop scanning if we hit data older than the 1-hour cutoff
                        if exp_ts < cutoff_ts and row.get('id'):
                            # We found a record that expired a long time ago, assume older records are also old
                            raise StopIteration
                            
                        if exp_ts > time.time() * 1000:
                            sightings.append(row)
                            
                    except StopIteration:
                        raise # Break out of while loop
                    except Exception:
                        continue

    except StopIteration:
        pass # Normal exit from scanning
    except Exception as e:
        print(f"Error during scan: {e}")
        traceback.print_exc()

ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
ctx.load_cert_chain(C, K)
with http.server.HTTPServer(("", P), H) as s:
    s.socket = ctx.wrap_socket(s.socket, server_side=True)
    load_sightings()
    print(f"HTTPS on {P}...")
    s.serve_forever()