/* Draw CAD-style edge lines into a .glb so parts and seams stay visible in the 3D viewer.

     node add_model_edges.mjs <in.glb> <out.glb> [--angle 50] [--color 0.12] [--min-part 0.04]

   For every triangle mesh it finds the "feature edges": edges where two faces meet at more than
   --angle degrees (default 50, so small round holes and fillets don't turn into dark blobs), and open edges with only one face (part outlines). Those edges are
   added as a LINES mesh on a child node of each part with an unlit dark-grey material (--color is the grey
   level, 0 = black). Parts smaller than --min-part times the largest part (screws, nuts, inserts)
   get no lines, or their threads and hex sockets show up as dark specks. The lines move, rotate and get instanced with the part. Faces are matched by
   vertex position, not index, because CAD exports split vertices at every hard edge.

   Plain geometry maths only (no AI). Run it on the model before prep_model.sh's compression, or on
   its output: it reads and writes Draco. Needs @gltf-transform/core, /extensions and draco3dgltf,
   resolved from the current folder's node_modules (npm i them in a scratch folder and run from there). */
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
const req = createRequire(process.cwd() + '/');
const load = (m) => import(pathToFileURL(req.resolve(m)).href);
const { NodeIO, Primitive } = await load('@gltf-transform/core');
const { ALL_EXTENSIONS, KHRMaterialsUnlit } = await load('@gltf-transform/extensions');
const draco3d = (await load('draco3dgltf')).default;

const args = process.argv.slice(2);
const [inp, out] = args;
const opt = (k, d) => (args.includes(k) ? +args[args.indexOf(k) + 1] : d);
const ANGLE = opt('--angle', 50), GREY = opt('--color', 0.12), MIN_PART = opt('--min-part', 0.04);
if (!inp || !out) { console.log('usage: add_model_edges.mjs <in.glb> <out.glb> [--angle 50] [--color 0.12] [--min-part 0.04]'); process.exit(1); }

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});
const doc = await io.read(inp);
const root = doc.getRoot();
const buffer = root.listBuffers()[0];
const unlit = doc.createExtension(KHRMaterialsUnlit);
const lineMat = doc.createMaterial('edges').setBaseColorFactor([GREY, GREY, GREY, 1]).setMetallicFactor(0).setRoughnessFactor(1)
  .setExtension('KHR_materials_unlit', unlit.createUnlit());
const cosMax = Math.cos((ANGLE * Math.PI) / 180);
let total = 0;
const diag = (prim) => { const a = prim.getAttribute('POSITION'), mn = a.getMin([]), mx = a.getMax([]);
  return Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]); };
let biggest = 0;
for (const mesh of root.listMeshes()) for (const prim of mesh.listPrimitives()) biggest = Math.max(biggest, diag(prim));

for (const mesh of root.listMeshes()) {
  let edgeMesh = null;
  for (const prim of mesh.listPrimitives()) {
    if (prim.getMode() !== Primitive.Mode.TRIANGLES || diag(prim) < MIN_PART * biggest) continue;
    const pos = prim.getAttribute('POSITION');
    const n = pos.getCount();
    const idxAcc = prim.getIndices();
    const tri = idxAcc ? idxAcc.getArray() : Uint32Array.from({ length: n }, (_, i) => i);
    // one id per distinct position (CAD exports duplicate vertices along hard edges)
    const [mn, mx] = [pos.getMin([]), pos.getMax([])];
    const q = 1e-5 * Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2], 1e-9);
    const key = new Map(), pid = new Uint32Array(n), rep = [], p = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      pos.getElement(i, p);
      const k = Math.round(p[0] / q) + ',' + Math.round(p[1] / q) + ',' + Math.round(p[2] / q);
      let id = key.get(k);
      if (id === undefined) { id = rep.length; key.set(k, id); rep.push(i); }
      pid[i] = id;
    }
    // face normals, and the faces on each edge
    const edges = new Map(), a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0];
    const normals = [];
    for (let f = 0; f < tri.length / 3; f++) {
      const [i0, i1, i2] = [tri[3 * f], tri[3 * f + 1], tri[3 * f + 2]];
      pos.getElement(i0, a); pos.getElement(i1, b); pos.getElement(i2, c);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
      const len = Math.hypot(nx, ny, nz);
      normals.push(len > 0 ? [nx / len, ny / len, nz / len] : null);
      for (const [x, y] of [[i0, i1], [i1, i2], [i2, i0]]) {
        const [px, py] = [pid[x], pid[y]];
        if (px === py) continue;
        const k = px < py ? px * 4294967296 + py : py * 4294967296 + px;
        const e = edges.get(k);
        if (e) e.push(f); else edges.set(k, [f]);
      }
    }
    const lines = [], open = [];
    for (const [k, faces] of edges) {
      const e = [rep[Math.floor(k / 4294967296)], rep[k % 4294967296]];
      if (faces.length === 1) { open.push([e, faces[0]]); continue; }
      let sharp = false;
      for (let s = 1; !sharp && s < faces.length; s++) {
        const n0 = normals[faces[0]], n1 = normals[faces[s]];
        if (n0 && n1 && n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] < cosMax) sharp = true;
      }
      if (sharp) lines.push(...e);
    }
    // Edges with one face are almost always where two CAD faces were triangulated separately and
    // don't share vertices (one long edge on one side, several short ones on the other). Find the
    // open edges lying along the same line from the other side and keep the edge only if the faces
    // on the two sides meet at a sharp angle - otherwise it's a seam inside a smooth surface.
    const P = (i) => pos.getElement(i, [0, 0, 0]);
    const tol = 20 * q, cell = 200 * q, grid = new Map();
    const cellKey = (x, y, z) => Math.floor(x / cell) + ',' + Math.floor(y / cell) + ',' + Math.floor(z / cell);
    const segs = open.map(([[i, j], f]) => ({ a: P(i), b: P(j), f, i, j }));
    segs.forEach((sg, si) => {
      const d = [sg.b[0] - sg.a[0], sg.b[1] - sg.a[1], sg.b[2] - sg.a[2]];
      const steps = Math.max(1, Math.ceil(Math.hypot(...d) / cell));
      const seen = new Set();
      for (let t = 0; t <= steps; t++) {
        const k = cellKey(sg.a[0] + d[0] * t / steps, sg.a[1] + d[1] * t / steps, sg.a[2] + d[2] * t / steps);
        if (seen.has(k)) continue; seen.add(k);
        const l = grid.get(k); if (l) l.push(si); else grid.set(k, [si]);
      }
    });
    const onSeg = (pt, sg) => {
      const d = [sg.b[0] - sg.a[0], sg.b[1] - sg.a[1], sg.b[2] - sg.a[2]], L2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
      const w = [pt[0] - sg.a[0], pt[1] - sg.a[1], pt[2] - sg.a[2]];
      const t = L2 ? (w[0] * d[0] + w[1] * d[1] + w[2] * d[2]) / L2 : 0;
      if (t < -1e-6 || t > 1 + 1e-6) return false;
      return Math.hypot(w[0] - t * d[0], w[1] - t * d[1], w[2] - t * d[2]) < tol;
    };
    for (const sg of segs) {
      const mid = [(sg.a[0] + sg.b[0]) / 2, (sg.a[1] + sg.b[1]) / 2, (sg.a[2] + sg.b[2]) / 2];
      const cand = grid.get(cellKey(...mid)) || [];
      const n0 = normals[sg.f];
      let other = false, sharp = false;
      for (const ci of cand) {
        const o = segs[ci];
        if (o === sg || o.f === sg.f || !(onSeg(mid, o) || (onSeg(o.a, sg) && onSeg(o.b, sg)))) continue;
        other = true;
        const n1 = normals[o.f];
        if (n0 && n1 && n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] < cosMax) { sharp = true; break; }
      }
      if (sharp || !other) lines.push(sg.i, sg.j);
    }
    if (!lines.length) continue;
    total += lines.length / 2;
    // the lines get their own small position list: Draco can't share one with the compressed faces
    const remap = new Map(), xyz = [];
    const local = lines.map((i) => {
      let j = remap.get(i);
      if (j === undefined) { j = remap.size; remap.set(i, j); pos.getElement(i, p); xyz.push(p[0], p[1], p[2]); }
      return j;
    });
    const linePos = doc.createAccessor().setType('VEC3').setBuffer(buffer).setArray(new Float32Array(xyz));
    const indices = doc.createAccessor().setType('SCALAR').setBuffer(buffer)
      .setArray(remap.size < 65536 ? Uint16Array.from(local) : Uint32Array.from(local));
    if (!edgeMesh) edgeMesh = doc.createMesh((mesh.getName() || 'part') + ' edges');
    edgeMesh.addPrimitive(doc.createPrimitive().setMode(Primitive.Mode.LINES).setAttribute('POSITION', linePos)
      .setIndices(indices).setMaterial(lineMat));
  }
  // the lines go in their own mesh, on a child node of every node that shows this part (Draco
  // re-encoding mixes up faces when a mesh holds both compressed faces and uncompressed lines)
  if (edgeMesh) for (const node of mesh.listParents().filter((x) => x.propertyType === 'Node')) {
    const child = doc.createNode((node.getName() || 'part') + ' edges').setMesh(edgeMesh);
    const inst = node.getExtension('EXT_mesh_gpu_instancing');
    if (inst) child.setExtension('EXT_mesh_gpu_instancing', inst);
    node.addChild(child);
  }
}

await io.write(out, doc);
console.log(`${out}: added ${total} edge lines (angle > ${ANGLE} deg)`);
