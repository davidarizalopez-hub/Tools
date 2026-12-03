"""Vectoriza el logo de The Process sin cambiar su diseño.

El PNG/WEBP original tiene dos capas:
  - la silueta del mapa: degradado dorado horizontal con 50 % de opacidad (alfa 128);
  - las piezas del monograma y las letras: opacas, cada una con su degradado horizontal.

Este script traza los contornos (con sobremuestreo para precisión subpíxel),
mide el degradado real de cada pieza columna por columna y escribe un SVG.

Uso: python vectorizar_logo.py marca/original/isotipo.webp marca/isotipo.svg
Requiere: opencv-python-headless, numpy, pillow
"""
import sys
import numpy as np
import cv2
from PIL import Image

ESCALA = 4  # sobremuestreo para trazar bordes con precisión subpíxel


def perfil_color(rgb, alfa, mascara, x0, x1):
    """Color medio (sin premultiplicar) por columna dentro de la máscara, de x0 a x1."""
    xs, cols = [], []
    for x in range(x0, x1 + 1):
        m = mascara[:, x]
        if m.sum() >= 2:
            xs.append((x - x0) / max(1, x1 - x0))
            cols.append(rgb[m, x].mean(0))
    return np.array(xs), np.array(cols)


def simplificar(xs, cols, tol=3.0):
    """Reduce el perfil a pocas paradas de degradado (Douglas-Peucker en espacio de color)."""
    def rec(i, j):
        if j <= i + 1:
            return [i, j]
        t = (xs[i + 1:j] - xs[i]) / max(1e-9, xs[j] - xs[i])
        interp = cols[i] + (cols[j] - cols[i]) * t[:, None]
        err = np.abs(cols[i + 1:j] - interp).max(1)
        k = int(err.argmax())
        if err[k] <= tol:
            return [i, j]
        a = rec(i, i + 1 + k)
        b = rec(i + 1 + k, j)
        return a[:-1] + b
    # suavizado leve para no seguir el ruido de compresión
    if len(cols) > 7:
        ker = np.ones(5) / 5
        cols = np.stack([np.convolve(np.pad(cols[:, c], 2, mode='edge'), ker, 'valid') for c in range(3)], 1)
    idx = rec(0, len(xs) - 1)
    return [(float(xs[i]), cols[i]) for i in idx]


def a_path(contornos):
    """Contornos de OpenCV (coordenadas sobremuestreadas) a un 'd' de SVG con huecos."""
    partes = []
    for c in contornos:
        pts = c.reshape(-1, 2) / ESCALA
        if len(pts) < 3:
            continue
        partes.append('M' + ' L'.join(f'{x:.2f},{y:.2f}' for x, y in pts) + ' Z')
    return ' '.join(partes)


def main(entrada, salida):
    im = np.array(Image.open(entrada).convert('RGBA')).astype(np.float64)
    rgb, alfa = im[..., :3], im[..., 3]
    h, w = alfa.shape

    grande = cv2.resize(alfa, (w * ESCALA, h * ESCALA), interpolation=cv2.INTER_CUBIC)

    # Capa 1: silueta del mapa (todo lo visible; queda debajo de las piezas opacas)
    m_mapa = (grande >= 64).astype(np.uint8)
    # Capa 2: piezas opacas (umbral entre 128 del mapa y 255 de la pieza)
    m_piezas = (grande >= 192).astype(np.uint8)

    defs, capas = [], []
    eps = 0.35 * ESCALA  # tolerancia de simplificación de contornos, en píxeles originales x ESCALA

    # --- mapa
    cs, _ = cv2.findContours(m_mapa, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    cs = [cv2.approxPolyDP(c, eps * 0.6, True) for c in cs if cv2.contourArea(c) > 40 * ESCALA * ESCALA]
    mapa_px = (alfa > 100) & (alfa < 160)          # píxeles donde solo se ve el mapa
    ys, xs = np.where(mapa_px)
    mx0, mx1 = int(xs.min()), int(xs.max())
    px, pc = perfil_color(rgb, alfa, mapa_px, mx0, mx1)
    paradas = simplificar(px, pc)
    defs.append(gradiente('g-mapa', paradas))
    capas.append(f'<path d="{a_path(cs)}" fill="url(#g-mapa)" fill-opacity="0.5" fill-rule="evenodd"/>')

    # --- piezas opacas: una por componente conectado
    n, etiquetas = cv2.connectedComponents(m_piezas, connectivity=8)
    piezas = []
    for k in range(1, n):
        mk = (etiquetas == k).astype(np.uint8)
        if mk.sum() < 200 * ESCALA * ESCALA:
            continue
        cs, _ = cv2.findContours(mk, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        cs = [cv2.approxPolyDP(c, eps, True) for c in cs]
        x, y, bw, bh = cv2.boundingRect(np.vstack(cs))
        piezas.append((x, cs, (x / ESCALA, (x + bw) / ESCALA)))
    piezas.sort(key=lambda p: p[0])
    opaco = alfa > 240
    for i, (_, cs, (bx0, bx1)) in enumerate(piezas):
        # máscara de la pieza en resolución original
        mk = np.zeros((h * ESCALA, w * ESCALA), np.uint8)
        cv2.drawContours(mk, cs, -1, 1, thickness=-1)
        mk = cv2.resize(mk, (w, h), interpolation=cv2.INTER_AREA).astype(bool) & opaco
        # el degradado usa la caja del contorno (objectBoundingBox): muestrear sobre esa misma caja
        x0, x1 = int(round(bx0)), int(round(bx1)) - 1
        px, pc = perfil_color(rgb, alfa, mk, x0, x1)
        if len(px) < 3:
            continue
        defs.append(gradiente(f'g{i}', simplificar(px, pc)))
        capas.append(f'<path d="{a_path(cs)}" fill="url(#g{i})" fill-rule="evenodd"/>')

    ys, xs = np.where(alfa > 10)
    margen = 4
    vx, vy = xs.min() - margen, ys.min() - margen
    vw, vh = xs.max() - xs.min() + 2 * margen, ys.max() - ys.min() + 2 * margen
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx} {vy} {vw} {vh}" '
           f'width="{vw}" height="{vh}">\n<title>The Process</title>\n<defs>\n' + '\n'.join(defs) +
           '\n</defs>\n' + '\n'.join(capas) + '\n</svg>\n')
    open(salida, 'w').write(svg)
    print(f'{salida}: {len(capas)} capas, viewBox {vx} {vy} {vw} {vh}')


def gradiente(gid, paradas):
    stops = ''.join(
        f'<stop offset="{o:.4f}" stop-color="#{int(round(c[0])):02X}{int(round(c[1])):02X}{int(round(c[2])):02X}"/>'
        for o, c in paradas)
    return f'<linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="0">{stops}</linearGradient>'


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
