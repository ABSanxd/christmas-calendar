"""
Prepara el logo de la comunidad para la web.

El archivo original viene en un lienzo cuadrado (1200 x 1200) con mucho
espacio transparente alrededor del dibujo. En la página ese margen vacío hace
que el logo se vea pequeño y descentrado, y que el PNG pese 458 KB.

Este script:
  1. Recorta el PNG hasta el dibujo real (donde hay algo visible).
  2. Lo deja a 760 px de ancho, más que suficiente para mostrarlo a 240 px.
  3. Lo reduce a una paleta de 256 colores: pesa unas 5 veces menos sin que
     se note, porque el dibujo tiene pocos colores.

Uso:
  python scripts/optimize-logo.py [ruta-del-logo]

Por defecto trabaja sobre public/assets/images/loguito-magnificat.png.
El original se guarda junto al script antes de tocarlo.
"""

import os
import shutil
import sys

from PIL import Image
import numpy as np

RUTA_POR_DEFECTO = "public/assets/images/loguito-magnificat.png"
ANCHO_FINAL = 760
COLORES = 256
MARGEN = 14  # px de aire alrededor del dibujo


def procesar(ruta):
    if not os.path.exists(ruta):
        print(f"No existe el archivo: {ruta}")
        return 1

    original = os.path.join(os.path.dirname(os.path.abspath(__file__)), "loguito-original.png")
    shutil.copyfile(ruta, original)

    imagen = Image.open(ruta).convert("RGBA")
    alfa = np.array(imagen)[:, :, 3]
    ys, xs = np.where(alfa > 10)

    if len(xs) == 0:
        print("El archivo está completamente vacío.")
        return 1

    print(f"Original: {imagen.size[0]}x{imagen.size[1]}  ({round(os.path.getsize(ruta)/1024, 1)} KB)")
    print(f"Dibujo: x {xs.min()}-{xs.max()}  y {ys.min()}-{ys.max()}")

    recorte = imagen.crop(
        (
            max(0, xs.min() - MARGEN),
            max(0, ys.min() - MARGEN),
            min(imagen.width, xs.max() + 1 + MARGEN),
            min(imagen.height, ys.max() + 1 + MARGEN),
        )
    )

    escala = ANCHO_FINAL / recorte.width
    recorte = recorte.resize((ANCHO_FINAL, round(recorte.height * escala)), Image.LANCZOS)
    print(f"Recortado y escalado: {recorte.size[0]}x{recorte.size[1]}")

    recorte = recorte.quantize(colors=COLORES, method=Image.FASTOCTREE)
    recorte.save(ruta, "PNG", optimize=True)

    print(f"Listo: {round(os.path.getsize(ruta)/1024, 1)} KB")
    print(f"Original guardado en {original}")
    return 0


if __name__ == "__main__":
    sys.exit(procesar(sys.argv[1] if len(sys.argv) > 1 else RUTA_POR_DEFECTO))
