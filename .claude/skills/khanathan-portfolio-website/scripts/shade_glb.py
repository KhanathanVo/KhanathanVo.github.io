"""Darken and/or saturate the colours of an already-finished .glb (after prep_model.sh), for more contrast.

    python3 shade_glb.py <in.glb> <out.glb> [--shade 0.7] [--saturate 1.3] [--only NAME,NAME]

The models on the site are mostly pale (white, light grey, pastel PLA colours), so on the site's
pale aqua or blue-grey page they look washed out. This works on the finished file, so the source
SolidWorks export isn't needed:

- plain (untextured) colours: each colour is taken back to screen (sRGB) values, its saturation is
  multiplied by --saturate and its brightness by --shade, then it is stored as glTF linear again;
- the palette texture that prep_model.sh makes (image named "PaletteBaseColor", a strip of flat
  colour blocks, one per part colour) gets the same change pixel by pixel and is re-saved as lossless
  WebP (it is tiny, and lossless keeps the blocks flat).

Real textures (photos, decals, brushed metal) are left alone. --only limits the plain-colour change
to materials with those names. Only the JSON and the palette image change; the Draco geometry is
copied byte for byte. Plain maths (Pillow, colorsys), no AI.
"""
import argparse
import colorsys
import io
import json
import struct

from PIL import Image


def to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def to_srgb(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def adjust(r, g, b, shade, sat):
    """r, g, b in 0-1 sRGB -> darker / more saturated r, g, b."""
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    r, g, b = colorsys.hsv_to_rgb(h, min(1.0, s * sat), v)
    return r * shade, g * shade, b * shade


ap = argparse.ArgumentParser()
ap.add_argument('inp')
ap.add_argument('out')
ap.add_argument('--shade', type=float, default=1.0, help='multiply brightness by this (0-1)')
ap.add_argument('--saturate', type=float, default=1.0, help='multiply saturation by this (1 = unchanged)')
ap.add_argument('--only', help='comma-separated material names (plain colours only)')
a = ap.parse_args()
only = set(a.only.split(',')) if a.only else None

data = open(a.inp, 'rb').read()
json_len = struct.unpack('<I', data[12:16])[0]
gltf = json.loads(data[20:20 + json_len])
bin_start = 20 + json_len + 8
binary = data[bin_start:bin_start + struct.unpack('<I', data[20 + json_len:24 + json_len])[0]]

n_plain = 0
for m in gltf.get('materials', []):
    pbr = m.setdefault('pbrMetallicRoughness', {})
    if 'baseColorTexture' in pbr or (only and m.get('name') not in only):
        continue
    r, g, b, alpha = pbr.get('baseColorFactor', [1, 1, 1, 1])
    r, g, b = adjust(to_srgb(r), to_srgb(g), to_srgb(b), a.shade, a.saturate)
    pbr['baseColorFactor'] = [to_linear(r), to_linear(g), to_linear(b), alpha]
    n_plain += 1

# bufferView index -> new bytes
views = {i: binary[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
         for i, v in enumerate(gltf.get('bufferViews', []))}
n_palette = 0
for im in gltf.get('images', []):
    if im.get('name') != 'PaletteBaseColor' or 'bufferView' not in im:
        continue
    img = Image.open(io.BytesIO(views[im['bufferView']])).convert('RGBA')
    px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, al = px[x, y]
            r, g, b = adjust(r / 255, g / 255, b / 255, a.shade, a.saturate)
            px[x, y] = (round(r * 255), round(g * 255), round(b * 255), al)
    out = io.BytesIO()
    img.save(out, 'WEBP', lossless=True)
    views[im['bufferView']] = out.getvalue()
    im['mimeType'] = 'image/webp'
    n_palette += 1

# Re-pack the binary chunk (4-byte aligned), keeping every bufferView's order.
new_bin = b''
for i, v in enumerate(gltf.get('bufferViews', [])):
    new_bin += b'\0' * (-len(new_bin) % 4)
    v['byteOffset'] = len(new_bin)
    v['byteLength'] = len(views[i])
    new_bin += views[i]
new_bin += b'\0' * (-len(new_bin) % 4)
gltf['buffers'][0]['byteLength'] = len(new_bin)

js = json.dumps(gltf, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
body = struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(new_bin)) + b'BIN\0' + new_bin
open(a.out, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + len(body)) + body)
print(f'{a.out}: {n_plain} plain colours and {n_palette} palette textures adjusted')
