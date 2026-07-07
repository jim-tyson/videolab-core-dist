# Chroma-key spill suppression: over-desaturation fix

Status: proposed (not yet implemented)
Affects: `src/frames/frameCompositor.ts` (`applyChromaKey`)
Found in: v1.8.0

## Symptom

With green screen enabled, raising **spill suppression** to mid/high values
(around 50+) makes the keyed area visibly wash out: naturally green or
yellow-green content in the frame (or inside the selected region) loses
saturation and the background image appears to bleed through. Lowering spill
back to roughly 10 makes it go away.

It looked at first like a UI overlay leaking into the output, but it is not: it
is produced by the per-pixel chroma-key pass during export, so it is baked into
the encoded video.

## Root cause

In `applyChromaKey` the spill-suppression step runs for every surviving pixel
whose key (dominant) channel is merely greater than the average of the other
two channels. There is no gating by how close the pixel actually is to the key
color:

```ts
const spill = clamp01to100(config.spillSuppression ?? 0) / 100;

const dominant: 'r' | 'g' | 'b' =
  key.g >= key.r && key.g >= key.b ? 'g' : key.r >= key.b ? 'r' : 'b';

// ...inside the per-pixel loop, after alpha keying:
if (spill > 0 && alphaFactor > 0) {
  if (dominant === 'g') {
    const avg = (r + b) / 2;
    if (g > avg) data[i + 1] = Math.round(g + (avg - g) * spill);
  } else if (dominant === 'r') {
    const avg = (g + b) / 2;
    if (r > avg) data[i] = Math.round(r + (avg - r) * spill);
  } else {
    const avg = (r + g) / 2;
    if (b > avg) data[i + 2] = Math.round(b + (avg - b) * spill);
  }
}
```

Problems:

1. **No proximity gate.** The condition `g > avg` (for a green key) is true for
   any green-ish or yellow-green pixel, not just pixels carrying green spill from
   the backdrop. So legitimately colored content gets its key channel pulled
   toward the mean of the other two channels. On real green-screen footage the
   subject is rarely green, so it is not noticeable; on content that contains
   green/yellow (foliage, clothing, food, etc.) it desaturates large areas.
2. **Strength is a raw lerp.** `channel + (avg - channel) * spill` pulls the key
   channel a full `spill` fraction toward `avg`. At `spill = 0.5` that is a
   large, abrupt color shift, which is why the artifact appears well before the
   slider maxes out.

The alpha keying above it (tolerance/softness distance test) is correct and is
not the cause.

## Proposed fix

Gate spill suppression by the pixel's proximity to the key color so it only
touches pixels that are actually close to (contaminated by) the key color, and
fades out for everything else. Reuse the existing keying band (`tol + soft`) as
the spill zone.

```ts
const spill = clamp01to100(config.spillSuppression ?? 0) / 100;

// spill only affects pixels reasonably close to the key color, so naturally
// colored (e.g. green/yellow) content is left alone. Weight is 1 at the key
// color and fades to 0 at the edge of the keying band.
const spillZone = tol + soft;

const clampByte = (v: number): number =>
  v < 0 ? 0 : v > 255 ? 255 : Math.round(v);

// ...inside the per-pixel loop, after computing `dist` and `alphaFactor`:
if (spill > 0 && alphaFactor > 0 && spillZone > 0) {
  const proximity = Math.max(0, 1 - dist / spillZone);
  const amount = spill * proximity;
  if (amount > 0) {
    if (dominant === 'g') {
      const avg = (r + b) / 2;
      if (g > avg) data[i + 1] = clampByte(g + (avg - g) * amount);
    } else if (dominant === 'r') {
      const avg = (g + b) / 2;
      if (r > avg) data[i] = clampByte(r + (avg - r) * amount);
    } else {
      const avg = (r + g) / 2;
      if (b > avg) data[i + 2] = clampByte(b + (avg - b) * amount);
    }
  }
}
```

Notes:

- `proximity` is `1` at the key color and reaches `0` at `dist = tol + soft`,
  so pixels beyond the keying band get no spill suppression at all. Surviving
  feather-edge pixels still get a proportional despill, which is the intended
  use.
- `clampByte` is defensive; the current lerp already stays in range, but it
  keeps the code safe if the formula is changed later.
- Consider a dedicated spill radius slightly larger than `tol + soft` if edge
  despill turns out too weak; expose it only if needed rather than adding
  another control up front.

### Alternative (hue-based gate)

Instead of a distance gate, weight suppression by how much the pixel's hue
matches the key hue (dominant channel dominance relative to the key). A distance
gate is simpler and sufficient for the reported case; the hue approach is worth
considering only if distance gating proves too coarse for partially lit spill.

## Validation

- Green-screen clip with a non-green subject: spill at 50-100 should still clean
  green fringe on subject edges, with no change to the (non-green) subject body.
- Clip containing legitimate green/yellow content (the pizza test clip): spill at
  50 should no longer wash out the green content or the selected region.
- Region-limited keying: the artifact should not appear as a rectangle matching
  the selected region at any spill value.
- Regression: spill at 0 must be a no-op; low spill (~10) should match prior
  output closely.

## Release / propagation

1. Apply the fix in `src/frames/frameCompositor.ts` and add/adjust a unit test
   for `applyChromaKey` spill behavior if coverage exists.
2. Bump the package version and build the dist bundle.
3. Publish/tag the dist consumed by downstream apps
   (`github:jim-tyson/videolab-core-dist#vX.Y.0`).
4. In videotools, pin the new tag in `package.json` and force reinstall
   (`npm i @videolab/core --force`, since npm caches git tags).
5. Once the library despills correctly, the videotools default spill of 10 can
   be revisited (it was lowered from 50 as a workaround for this issue).
