"""Fix the colours of a SolidWorks .glb export before prep_model.sh, and optionally make clear parts see-through.

    python3 fix_solidworks_glb.py <in.glb> <out.glb> [--clear R,G,B | --clear-name NAME] [--alpha 0.3] [--up +x] [--shade 0.7]

SolidWorks writes appearance colours as screen (sRGB) values, but glTF expects linear values, so
in the web viewer every part looks pale and washed out. This converts each material's base colour
from sRGB to linear, so the viewer shows the colours picked in SolidWorks.

--clear R,G,B makes every material whose (original, 0-1) colour matches R,G,B within 0.02
see-through, with opacity --alpha (default 0.3). For POBS the clear polycarbonate tube is 0.75,1,1.
--clear-name NAME does the same for materials with that SolidWorks appearance name (e.g.
polycarbonate, for the Mechanical Incubator arena walls, which are pure white like the wood
textures' base colour, so a colour match would catch the wood too). SolidWorks' own glass effect
(transmission and similar extensions) is removed from those materials so they look the same in
every browser.

--up AXIS (+x, -x, +z, -z, -y) stands a model upright when SolidWorks' "up" was another axis (the
viewer's up is +y): it puts the whole model under one turned parent part. Arena: +x; spinner: +x.

--shade F multiplies every plain (untextured) colour by F before the conversion, for models that are
mostly white and look washed out in the viewer (BLNC: --shade 0.7, Khanh asked for more contrast).

Only the JSON part of the file changes; the geometry (Draco or not) is copied as is. Plain maths,
no AI.
"""
import argparse
import json
import struct


def to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


ap = argparse.ArgumentParser()
ap.add_argument('inp')
ap.add_argument('out')
ap.add_argument('--clear', help='R,G,B colour (0-1) of parts to make see-through')
ap.add_argument('--clear-name', help='appearance name of parts to make see-through')
ap.add_argument('--up', choices=['+x', '-x', '+z', '-z', '-y'], help="the model's up axis, if not +y")
ap.add_argument('--shade', type=float, default=1.0, help='multiply plain colours by this (0-1)')
ap.add_argument('--alpha', type=float, default=0.3)
a = ap.parse_args()

data = open(a.inp, 'rb').read()
json_len = struct.unpack('<I', data[12:16])[0]
gltf = json.loads(data[20:20 + json_len])
rest = data[20 + json_len:]
clear = [float(x) for x in a.clear.split(',')] if a.clear else None
n_clear = 0
for m in gltf.get('materials', []):
    pbr = m.setdefault('pbrMetallicRoughness', {})
    r, g, b, alpha = pbr.get('baseColorFactor', [1, 1, 1, 1])
    if (clear and max(abs(r - clear[0]), abs(g - clear[1]), abs(b - clear[2])) < 0.02) or \
            (a.clear_name and m.get('name') == a.clear_name):
        m.pop('extensions', None)
        alpha = a.alpha
        m['alphaMode'] = 'BLEND'
        m['doubleSided'] = True
        n_clear += 1
    if 'baseColorTexture' not in pbr:
        r, g, b = r * a.shade, g * a.shade, b * a.shade
    pbr['baseColorFactor'] = [to_linear(r), to_linear(g), to_linear(b), alpha]

if a.up:
    h = 0.5 ** 0.5
    q = {'+x': [0, 0, h, h], '-x': [0, 0, -h, h], '+z': [-h, 0, 0, h], '-z': [h, 0, 0, h], '-y': [1, 0, 0, 0]}[a.up]
    for sc in gltf['scenes']:
        gltf['nodes'].append({'name': 'upright', 'rotation': q, 'children': sc['nodes']})
        sc['nodes'] = [len(gltf['nodes']) - 1]

js = json.dumps(gltf, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
body = struct.pack('<I', len(js)) + b'JSON' + js + rest
open(a.out, 'wb').write(data[:8] + struct.pack('<I', 12 + len(body)) + body)
print(f'{a.out}: {len(gltf.get("materials", []))} colours fixed, {n_clear} made see-through')
