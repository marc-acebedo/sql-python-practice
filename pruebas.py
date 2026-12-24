"""Pasa las pruebas de la app sin abrir ninguna ventana y dice OK o FALLO por consola.

Uso (desde la carpeta del proyecto):
    py pruebas.py                                  todas las pruebas de app/pruebas.html

Para probar cosas sueltas al escribir un tema, con el mismo motor que usa la app:
    py pruebas.py --sql northwind "SELECT ..."     ejecuta una consulta (o el contenido de un archivo .sql)
    py pruebas.py --python "print(1 + 1)"          ejecuta código Python (o el contenido de un archivo .py)
    py pruebas.py --captura tema/sql-02 x.png     guarda una captura de una pantalla (con --movil, tamaño móvil)

Cómo funciona: arranca un servidor local en un puerto libre, abre la página en un Edge o Chrome
"headless" (sin ventana) con Playwright y lee el resultado. Usa un perfil temporal: tu progreso no se toca.
Necesita Playwright (py -m pip install playwright) y tener Edge o Chrome instalado.
El código de salida es 0 si todo va bien y 1 si algo falla.
"""
import argparse
import json
import sys
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from socketserver import BaseServer

from playwright.sync_api import Error, sync_playwright

RAIZ = Path(__file__).parent
# Los trozos de pruebas.html. Se pasan varios a la vez, para tardar menos. Ninguno depende de otro.
PARTES = {
    "motores 1/4 (SQL y progreso)": "parte=motores&trozo=1/4",
    "motores 2/4 (errores de Python)": "parte=motores&trozo=2/4",
    "motores 3/4 (Python)": "parte=motores&trozo=3/4",
    "motores 4/4 (bucle infinito)": "parte=motores&trozo=4/4",
    "sql 1/2": "parte=sql&trozo=1/2",
    "sql 2/2": "parte=sql&trozo=2/2",
    "python 1/10": "parte=python&trozo=1/10",
    "python 2/10": "parte=python&trozo=2/10",
    "python 3/10": "parte=python&trozo=3/10",
    "python 4/10": "parte=python&trozo=4/10",
    "python 5/10": "parte=python&trozo=5/10",
    "python 6/10": "parte=python&trozo=6/10",
    "python 7/10": "parte=python&trozo=7/10",
    "python 8/10": "parte=python&trozo=8/10",
    "python 9/10": "parte=python&trozo=9/10",
    "python 10/10": "parte=python&trozo=10/10",
}
LIMITE_S = 300  # si una parte no ha acabado en 5 minutos, algo se ha quedado colgado
A_LA_VEZ = 8  # cuántas partes se abren a la vez


# Cuántas conexiones pueden esperar turno. De serie son 5, y con 14 páginas o más a la vez se perdían peticiones: una página
# se quedaba sin algún archivo y no llegaba a empezar.
ThreadingHTTPServer.request_queue_size = 128
SIN_EMPEZAR_S = 30  # si una página no ha empezado en este tiempo, se vuelve a cargar una vez (y pasa todas sus pruebas)


def sin_avisos_de_cortes(servidor, peticion, cliente):
    """Al cambiar de página, el navegador corta lo que estaba bajando. Es normal: solo se enseñan los demás errores."""
    if not isinstance(sys.exc_info()[1], ConnectionError):
        BaseServer.handle_error(servidor, peticion, cliente)


ThreadingHTTPServer.handle_error = sin_avisos_de_cortes


class Silencioso(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def abrir_navegador(p):
    fallos = []
    for canal in ("msedge", "chrome"):
        try:
            return p.chromium.launch(channel=canal, headless=True)
        except Error as e:
            fallos.append(f"{canal}: {e.message.splitlines()[0]}")
    sys.exit("FALLO: no se ha podido abrir ni Edge ni Chrome.\n" + "\n".join(fallos))


def todas_las_pruebas(navegador, url):
    """Abre las partes de pruebas.html, varias a la vez, cada una en su propio perfil vacío, y junta los resultados."""
    partes, segundos, inicios, recargadas = {}, {}, {}, set()
    pendientes = list(PARTES.items())

    # La página pone ✓ o ✗ en el título al acabar. Si se rompe a medias (un error de JavaScript), no llega a ponerlo.
    def acabada(pagina):
        return pagina.title()[:1] in ("✓", "✗")

    while len(segundos) < len(PARTES):
        # Solo unas cuantas a la vez: con todas juntas, un ordenador normal va tan lento que saltan los límites de tiempo.
        while pendientes and len(partes) - len(segundos) < A_LA_VEZ:
            nombre, consulta = pendientes.pop(0)
            pagina = navegador.new_context().new_page()
            errores = []
            pagina.on("pageerror", lambda e, errores=errores: errores.append(str(e)))
            partes[nombre], inicios[nombre] = (pagina, errores), time.time()
            pagina.goto(f"{url}pruebas.html?{consulta}")
        next(iter(partes.values()))[0].wait_for_timeout(300)
        for nombre, (pagina, errores) in partes.items():
            if nombre in segundos:
                continue
            lleva = time.time() - inicios[nombre]
            if errores or acabada(pagina) or lleva > LIMITE_S:
                segundos[nombre] = lleva
            elif lleva > SIN_EMPEZAR_S and nombre not in recargadas:
                recargadas.add(nombre)
                if not pagina.locator("#lista > section").count():
                    print(f"{nombre}: no había empezado en {SIN_EMPEZAR_S} s; se vuelve a cargar")
                    pagina.reload(wait_until="commit")

    bien_total, todo_ok = 0, True
    for nombre, (pagina, errores) in partes.items():
        bien = pagina.locator(".prueba.ok").count()
        mal = pagina.locator(".prueba.mal").all_inner_texts()
        bien_total += bien
        problemas = mal + [f"Error de JavaScript: {e}" for e in errores]
        if not acabada(pagina) and not errores:
            problemas.append(f"no ha acabado en {LIMITE_S} segundos")
        if not bien and not problemas:
            problemas.append("no se ha ejecutado ninguna prueba")
        print(f"{nombre}: {bien} bien, {len(problemas)} mal ({segundos[nombre]:.0f} s)")
        for t in problemas:
            print("  ✗", t)
        todo_ok = todo_ok and not problemas
    print(f"OK: las {bien_total} pruebas están bien" if todo_ok else f"FALLO: mira las líneas con ✗ ({bien_total} bien)")
    return 0 if todo_ok else 1


def texto_o_archivo(x):
    try:
        if Path(x).is_file():
            return Path(x).read_text(encoding="utf-8")
    except OSError:
        pass  # una consulta larga no es un nombre de archivo válido
    return x


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Pruebas de la app sin abrir el navegador")
    ap.add_argument("--sql", nargs=2, metavar=("BASE", "CONSULTA"))
    ap.add_argument("--python", metavar="CODIGO")
    ap.add_argument("--captura", nargs=2, metavar=("PANTALLA", "PNG"))
    ap.add_argument("--movil", action="store_true")
    a = ap.parse_args()

    servidor = ThreadingHTTPServer(("127.0.0.1", 0), partial(Silencioso, directory=str(RAIZ / "app")))
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{servidor.server_port}/"

    with sync_playwright() as p:
        navegador = abrir_navegador(p)
        if not (a.sql or a.python or a.captura):
            try:
                return todas_las_pruebas(navegador, url)
            finally:
                navegador.close()
        pagina = navegador.new_page(viewport={"width": 390, "height": 844} if a.movil else {"width": 1280, "height": 800})
        pagina.set_default_timeout(120_000)
        try:
            if a.captura:
                pagina.goto(url + "#/" + a.captura[0].lstrip("#/"))
                pagina.wait_for_load_state("networkidle")
                pagina.wait_for_timeout(1000)
                print("Pantalla:", pagina.url)
                pagina.screenshot(path=a.captura[1], full_page=True)
                print("Captura guardada en", a.captura[1])
                return 0
            pagina.goto(url)
            if a.sql:
                codigo = "async ([b, c]) => (await import('./js/sql.js')).ejecutar(c, b)"
                r = pagina.evaluate(codigo, [a.sql[0], texto_o_archivo(a.sql[1])])
            else:
                codigo = "async (c) => (await import('./js/python.js')).ejecutar(c)"
                r = pagina.evaluate(codigo, texto_o_archivo(a.python))
            filas = r.get("filas")
            if filas:
                print(" | ".join(r["columnas"]))
                for f in filas[:50]:
                    print(" | ".join(map(str, f)))
                print(f"({len(filas)} filas)" + (" · solo se enseñan 50" if len(filas) > 50 else ""))
            else:
                print(json.dumps(r, ensure_ascii=False, indent=1))
            return 1 if r.get("error") else 0
        finally:
            navegador.close()


if __name__ == "__main__":
    sys.exit(main())
