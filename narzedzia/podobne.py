#!/usr/bin/env python3
"""Dobiera do każdego hasła w Kalamburach obrazki o najbardziej podobnym kształcie.

Uruchom po dodaniu obrazków:  python3 narzedzia/podobne.py   (potrzebne: pillow, numpy, scipy)
Czyta i zapisuje server/kalambury-hasla.js; w każdym wierszu podmienia czwarte pole.

Podobieństwo dwóch obrazków to najlepszy wynik po drobnym przesunięciu i odbiciu lustrzanym, liczony z trzech rzeczy:
  sylwetka  – ile wspólnej powierzchni mają zamalowane kształty,
  obrys     – jak blisko siebie biegną zewnętrzne krawędzie,
  środek    – jak podobnie ułożone są linie wewnątrz (oczy, paski, dziurki).
Od wyniku odejmujemy karę za inną budowę: ile wcięć ma kształt i jak bardzo jest powyginany (wąż to nie puszka).
Obrazki z jednego rzędu planszy autor zestawił jako podobne, więc dostają premię. Kolory się nie liczą.
"""
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LISTA = os.path.join(ROOT, 'server', 'kalambury-hasla.js')
N = 64            # porównujemy w rozdzielczości 64×64
ILE = 12          # tylu podobnych zapisujemy przy haśle
SYLWETKA, OBRYS, SRODEK = .45, .35, .20
WCIECIA, ZAWILOSC = .60, .08
RZAD, W_RZEDZIE = .20, 4
# rzeczy z pustym środkiem; biały środek pozostałych (np. chmury) należy do przedmiotu
PUSTE = {'proca', 'spadochron', 'opona', 'koło ratunkowe', 'wieniec', 'korale', 'pączek'}
LUSTRO = .03      # odbicie lustrzane jest odrobinę mniej podobne
RUCH = range(-6, 7, 2)


def maly(m, rozmycie):
    m = nd.gaussian_filter(m.astype(float), rozmycie * m.shape[0] / N)
    k = m.shape[0] // N
    return m[:k * N, :k * N].reshape(N, k, N, k).mean(axis=(1, 3))


def cechy(plik, pusty=False):
    a = np.asarray(Image.open(plik).convert('RGB').resize((320, 320))).astype(float)
    ksztalt = nd.binary_fill_holes(255 - a.min(axis=2) > 28)
    if pusty:
        biale, n = nd.label(ksztalt & (255 - a.min(axis=2) <= 28))
        pola = np.bincount(biale.ravel())[1:]
        for k in np.flatnonzero(pola > .4 * pola.max()) + 1:  # tylko duże dziury, nie białe paski
            ksztalt &= biale != k
    krawedz = np.max([np.hypot(nd.sobel(a[..., c], 0), nd.sobel(a[..., c], 1)) for c in range(3)], axis=0) > 220
    obrys = ksztalt & ~nd.binary_erosion(ksztalt, iterations=3)
    wnetrze = krawedz & nd.binary_erosion(ksztalt, iterations=14)
    return maly(ksztalt, .6), maly(obrys, 1.6), maly(wnetrze, 1.6), budowa(ksztalt)


def budowa(m):
    """(jaką część wypukłej otoczki zajmuje kształt, logarytm zawiłości obrysu)"""
    from scipy.spatial import ConvexHull
    m = nd.gaussian_filter(m.astype(float), 2) > .5
    pkt = np.argwhere(m)
    otoczka = ConvexHull(pkt).volume
    g = nd.gaussian_filter(m.astype(float), 1.5)
    obwod = np.hypot(*np.gradient(g)).sum()
    return m.sum() / otoczka, np.log(obwod ** 2 / m.sum())


def wektory(m):
    return m.reshape(len(m), -1)


def norma(v):
    return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-9)


def podobienstwo(pliki, puste=(), premia=1):
    s, o, w, b = (np.array(x) for x in zip(*[cechy(p, i in puste) for i, p in enumerate(pliki)]))
    S, O, W = wektory(s), norma(wektory(o)), norma(wektory(w))
    pole = S.sum(1)
    linii = wektory(w).sum(1)
    waga = np.minimum.outer(linii, linii) / np.maximum(np.maximum.outer(linii, linii), 1e-9)  # pusty środek kontra pełen linii
    naj = np.full((len(pliki),) * 2, -1.)
    for lustro in (False, True):
        for dy in RUCH:
            for dx in RUCH:
                f = lambda m: np.roll(m[:, :, ::-1] if lustro else m, (dy, dx), (1, 2)).reshape(len(m), -1)
                wspolne = S @ f(s).T
                wynik = (SYLWETKA * wspolne / (pole[:, None] + pole[None] - wspolne)
                         + OBRYS * (O @ norma(f(o)).T)
                         + SRODEK * (W @ norma(f(w)).T) * (.5 + .5 * waga)
                         - (LUSTRO if lustro else 0) - .004 * (abs(dx) + abs(dy)))
                naj = np.maximum(naj, wynik)
    naj = np.maximum(naj, naj.T)
    for k, kara in enumerate((WCIECIA, ZAWILOSC)):
        naj -= kara * abs(b[:, None, k] - b[None, :, k])
    rzad = np.arange(len(pliki)) // W_RZEDZIE
    naj += RZAD * premia * (rzad[:, None] == rzad[None])
    np.fill_diagonal(naj, -1)
    return naj


def main():
    tekst = open(LISTA, encoding='utf8').read()
    glowa = tekst[:tekst.index('module.exports=[')]
    wszystkie = [json.loads(l.rstrip(',')) for l in tekst.split('\n') if l.startswith('["')]
    wiersze = [w for w in wszystkie if len(w) < 5]  # trudniejsze zestawy (piąte pole) mają odpowiedzi ułożone ręcznie
    p = podobienstwo([os.path.join(ROOT, 'site', w[1]) for w in wiersze], {i for i, w in enumerate(wiersze) if w[0] in PUSTE})
    for i, w in enumerate(wiersze):
        w[3:] = [[wiersze[j][0] for j in np.argsort(-p[i], kind='stable')[:ILE]]]
    with open(LISTA, 'w', encoding='utf8') as f:
        f.write(glowa + 'module.exports=[\n' + ',\n'.join(json.dumps(w, ensure_ascii=False, separators=(',', ':')) for w in wszystkie) + '\n];\n')
    print(len(wiersze), 'haseł; podobieństwo siódmego sąsiada: średnio', round(float(np.sort(p, axis=1)[:, -7].mean()), 2),
          'najgorzej', wiersze[int(np.sort(p, axis=1)[:, -7].argmin())][0], round(float(np.sort(p, axis=1)[:, -7].min()), 2))


if __name__ == '__main__':
    main()
