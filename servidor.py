"""Servidor local de la app (lo arranca abrir-app.bat).

Es el servidor normal de Python, pero le dice al navegador que compruebe siempre si hay
archivos nuevos (Cache-Control: no-cache). Así, después de cada cambio en la app, nunca
se mezclan archivos viejos y nuevos.
"""
import http.server
import sys
from functools import partial
from pathlib import Path


class SinCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


puerto = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
carpeta = Path(__file__).parent / "app"
servidor = http.server.ThreadingHTTPServer(("127.0.0.1", puerto), partial(SinCache, directory=str(carpeta)))
print(f"App en http://localhost:{puerto}/  (cierra esta ventana para pararla)")
servidor.serve_forever()
