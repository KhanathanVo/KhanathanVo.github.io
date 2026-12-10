/* Give parts the same appearance (material, texture) as another part of a .glb.

     node copy_appearance.mjs <in.glb> <out.glb> --from <part name> --to <part name>[,<part name>...]

   Part names are the SolidWorks component names in the export (e.g. FinV4-2). Use it for parts
   SolidWorks exported without their appearance, which happens with mirrored configurations: on POBS,
   FinV4-1 and FinV4-4 (mirrored) came out plain orange while FinV4-2 and FinV4-3 had brushed steel.

   If a target part has no texture coordinates (mirrored parts don't), they are made by projecting
   the part flat onto its two longest sides, at the same texture scale as the --from part. That
   suits thin, flat-ish parts (fins, plates) and textures like brushed metal.

   Plain geometry maths only (no AI). Reads and writes Draco. Needs @gltf-transform/core,
   /extensions and draco3dgltf, resolved from the current folder's node_modules (npm i them in a
   scratch folder and run from there). Run it on the raw export, before fix_solidworks_glb.py. */
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
const req = createRequire(process.cwd() + '/');
const load = (m) => import(pathToFileURL(req.resolve(m)).href);
const { NodeIO } = await load('@gltf-transform/core');
const { ALL_EXTENSIONS } = await load('@gltf-transform/extensions');
const draco3d = (await load('draco3dgltf')).default;

const args = process.argv.slice(2);
const [inp, out] = args;
const arg = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const from = arg('--from'), to = (arg('--to') || '').split(',').filter(Boolean);
if (!inp || !out || !from || !to.length) {
  console.log('usage: copy_appearance.mjs <in.glb> <out.glb> --from <part> --to <part>[,<part>...]'); process.exit(1);
}

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});
const doc = await io.read(inp);
const nodes = doc.getRoot().listNodes();
const prims = (name) => {
  const n = nodes.filter((x) => x.getName() === name && x.getMesh());
  if (!n.length) { console.error(`no part named ${name}`); process.exit(1); }
  return n.flatMap((x) => x.getMesh().listPrimitives());
};
const extent = (a) => { const mn = a.getMin([]), mx = a.getMax([]); return { mn, ext: mx.map((v, i) => v - mn[i]) }; };
const longTwo = (ext) => [0, 1, 2].sort((i, j) => ext[j] - ext[i]).slice(0, 2);

// texture scale of the source part: texture units per model unit along its two longest sides
const src = prims(from)[0];
const srcUV = src.getAttribute('TEXCOORD_0');
let density = 1;
if (srcUV) {
  const { ext } = extent(src.getAttribute('POSITION'));
  const [a, b] = longTwo(ext);
  const uvExt = extent(srcUV).ext;
  density = (uvExt[0] + uvExt[1]) / (ext[a] + ext[b]);
}

const done = new Set();
for (const name of to) {
  for (const prim of prims(name)) {
    if (done.has(prim)) continue;
    done.add(prim);
    prim.setMaterial(src.getMaterial());
    if (!prim.getAttribute('TEXCOORD_0') && srcUV) {
      const pos = prim.getAttribute('POSITION');
      const { mn, ext } = extent(pos);
      const [a, b] = longTwo(ext);
      const uv = new Float32Array(pos.getCount() * 2), p = [0, 0, 0];
      for (let i = 0; i < pos.getCount(); i++) {
        pos.getElement(i, p);
        uv[2 * i] = (p[a] - mn[a]) * density;
        uv[2 * i + 1] = (p[b] - mn[b]) * density;
      }
      prim.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(uv)
        .setBuffer(doc.getRoot().listBuffers()[0]));
    }
  }
}
await io.write(out, doc);
console.log(`${out}: ${to.join(', ')} now look like ${from}`);
