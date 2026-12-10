#!/usr/bin/env python3
"""Синхронізація авто в наявності з поточного сайту smartcentre.ua.

Завантажує каталог і сторінки авто, чистить описи, зберігає src/data/cars.json
та оптимізує фото у docs/assets/photos/<id>/ (WebP: NN.webp — 1000px, NN-s.webp — 560px).
Фото проданих авто видаляються.

Потрібно: Python 3.9+, Pillow (pip install pillow), curl.
Запуск: python3 build/sync.py  (далі: node build/build.mjs)
"""
import html as H
import io
import json
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageOps

SRC = 'https://smartcentre.ua'
CATEGORY = SRC + '/category/legkovi-avtomobili-v-nayavnosti?page={}'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTOS = os.path.join(ROOT, 'docs', 'assets', 'photos')
DATA = os.path.join(ROOT, 'src', 'data', 'cars.json')
MAX_PHOTOS = 12
MULTI = ['Mercedes-Benz', 'Alfa Romeo', 'Land Rover']
NORM = {'FIAT': 'Fiat', 'KIA': 'Kia'}


def get(url, binary=False):
    out = subprocess.run(['curl', '-sL', '--max-time', '60', '-A', 'Mozilla/5.0 (SmartCentre sync)', url], capture_output=True).stdout
    return out if binary else out.decode('utf-8', 'ignore')


def txt(s):
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()


def clean_desc(h):
    h = re.sub(r'<(/?)(p|ul|ol|li|strong|b|br)\b[^>]*>', lambda m: f'<{m.group(1)}{ {"b": "strong"}.get(m.group(2), m.group(2))}>', h)
    h = re.sub(r'<(?!/?(p|ul|ol|li|strong|br)>)[^>]+>', '', h)
    h = H.unescape(h).replace('\xa0', ' ')
    h = re.sub(r'<br>\s*<br>', '</p><p>', h)
    h = re.sub(r'[ \t]+', ' ', h)
    h = re.sub(r'\s*\n\s*', '\n', h)
    h = re.sub(r'<p>\s*(<br>\s*)*</p>', '', h)
    h = re.sub(r'<li>\s*</li>', '', h)
    h = re.sub(r'(<br>\s*)+</p>', '</p>', h)
    h = re.sub(r'<p>\s*(<br>\s*)+', '<p>', h)
    h = re.sub(r'<strong>\s*</strong>', '', h)
    h = re.sub(r'&(?![a-z]+;)', '&amp;', h)
    # прибрати будь-які <script>/<style>, якщо раптом трапляться
    h = re.sub(r'<(script|style)[\s\S]*?</\1>', '', h, flags=re.I)
    return h.strip()


def make_of(t):
    for m in MULTI:
        if t.startswith(m):
            return m
    w = t.split()[0]
    return NORM.get(w, w)


def parse_car(url, h):
    c = {'slug': url.rstrip('/').split('/')[-1]}
    c['id'] = int(c['slug'].split('-')[0])
    c['photos_src'] = re.findall(r'<img[^>]+src="(/storage/cars/[^"]+)"[^>]*alt="Car image"', h)[:MAX_PHOTOS]
    price = re.search(r'product-main-price[^>]*>(.*?)</h3>', h, re.S)
    seg = h[: h.find('product-main-price')]
    titles = re.findall(r'<h3[^>]*>(.*?)</h3>', seg, re.S)
    year = re.search(r'product-main-price.*?<h5[^>]*>(.*?)</h5>', h, re.S)
    specs = {}
    for k, v in re.findall(r'images/icons/[a-z]+\.svg"[^>]*>\s*(?:</[^>]+>\s*)*(?:<[^>]+>\s*)*([^<]+?)\s*<(?:[^>]+>\s*)+?([^<]+?)\s*<', h):
        specs[txt(k)] = txt(v)
    desc = re.search(r'<div class="description">(.*?)<div class="container-fluid soldout', h, re.S)
    t = txt(titles[-1]) if titles else ''
    eng = specs.get('Двигун', '')
    parts = [p.strip() for p in eng.split('/')]
    mk = make_of(t)
    c.update(
        title=t, make=mk, model=t[len(mk):].strip() if t.lower().startswith(mk.lower()) else t,
        year=int(re.sub(r'\D', '', txt(year.group(1))) or 0) if year else 0,
        price=int(re.sub(r'\D', '', txt(price.group(1))) or 0) if price else 0,
        fuel=specs.get('Паливо', ''), engine=' / '.join(parts[:-1]) if len(parts) > 1 else eng,
        power=parts[-1] if len(parts) > 1 else '', transmission=specs.get('Трансмісія', ''),
        drive=specs.get('Привід', ''), mileage=int(re.sub(r'\D', '', specs.get('Пробіг', '0')) or 0),
        vin=specs.get('VIN', ''), desc=clean_desc(desc.group(1)) if desc else '', source=SRC + url,
    )
    return c


def save_photo(job):
    cid, i, src = job
    d = os.path.join(PHOTOS, str(cid))
    big, small = os.path.join(d, f'{i:02d}.webp'), os.path.join(d, f'{i:02d}-s.webp')
    if os.path.exists(big) and os.path.exists(small):
        return True
    raw = get(SRC + src, binary=True)
    try:
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
    except Exception:
        return False
    os.makedirs(d, exist_ok=True)
    w, h = im.size
    (im if w <= 1000 else im.resize((1000, round(h * 1000 / w)), Image.LANCZOS)).save(big, 'WEBP', quality=70, method=6)
    im.resize((560, round(h * 560 / w)), Image.LANCZOS).save(small, 'WEBP', quality=64, method=6)
    return True


def main():
    links = []
    for page in range(1, 50):
        found = [l for l in re.findall(r'href="(/car/[^"]+)"', get(CATEGORY.format(page))) if l not in links]
        if not found:
            break
        links += found
    if not links:
        sys.exit('Не вдалося отримати каталог — дані не змінено.')
    print(f'Знайдено авто: {len(links)}')
    with ThreadPoolExecutor(8) as ex:
        pages = list(ex.map(lambda l: get(SRC + l), links))
    cars = [parse_car(l, h) for l, h in zip(links, pages)]
    cars = [c for c in cars if c['title'] and c['price'] and c['photos_src']]
    jobs = [(c['id'], i, p) for c in cars for i, p in enumerate(c['photos_src'])]
    with ThreadPoolExecutor(8) as ex:
        list(ex.map(save_photo, jobs))
    for c in cars:
        d = os.path.join(PHOTOS, str(c['id']))
        n = 0
        while os.path.exists(os.path.join(d, f'{n:02d}-s.webp')) and n < MAX_PHOTOS:
            n += 1
        c['photos'] = n
        del c['photos_src']
    cars = [c for c in cars if c['photos'] > 0]
    keep = {str(c['id']) for c in cars}
    for name in os.listdir(PHOTOS):
        if name not in keep:
            shutil.rmtree(os.path.join(PHOTOS, name))
            print('Видалено фото проданого авто:', name)
    cars.sort(key=lambda x: -x['id'])
    with open(DATA, 'w', encoding='utf-8') as f:
        json.dump(cars, f, ensure_ascii=False, indent=1)
    print(f'Збережено {len(cars)} авто → src/data/cars.json')


if __name__ == '__main__':
    main()
