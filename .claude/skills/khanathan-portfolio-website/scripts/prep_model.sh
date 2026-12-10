#!/usr/bin/env bash
# Shrink a CAD export (.glb) for the site's 3D viewer and put it in place.
#   prep_model.sh <input.glb> images/portfolioImages/<project>/<name>Model/<name>Model.glb
# Add --instance false for a model that sits far from the CAD origin (BLNC): with shared copies the
# viewer frames it off-centre and small.
# Uses glTF-Transform: merges/welds geometry, Draco-compresses meshes (model-viewer decodes Draco
# with Google's decoder), and turns textures into WebP. Warns above GitHub's 25 MB web-upload limit.
set -euo pipefail
in="$1"; out="$2"; shift 2  # any further options go to optimize, e.g. --instance false
mkdir -p "$(dirname "$out")"
npx -y @gltf-transform/cli optimize "$in" "$out" --compress draco --texture-compress webp "$@"
size=$(stat -c %s "$out")
echo "$(basename "$out"): $((size / 1024)) KB"
if [ "$size" -gt $((25 * 1024 * 1024)) ]; then
  echo "WARNING: over 25 MB - simplify the CAD export (hide fasteners/internal parts, coarser tessellation)" >&2
fi
