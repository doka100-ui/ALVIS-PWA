# ALVIS Avatar Studio v3 — Free-only repair plan

Date: 2026-12-07
Branch: development only
Status: diagnosis completed; no paid service, upload, or generation used.

## Hard constraint
- Use only genuinely free tools/assets/workflows.
- Do not call fal Hi3D/Hunyuan or any other endpoint that may consume credits.
- Do not upload the user's reference images to an external generation service.
- Do not modify main/production, ALVIS user data, IndexedDB vaults, history, Drive backups, or Cloudflare KV.

## Verified visual evidence
Reviewed GitHub Actions artifact 16032199520 from the v3 browser smoke. It contains the upper-body default, body-only, shirt, dress, T-shirt, face/hair comparison screenshots, and geometry report.

Observed defects:
1. All three imported clothing assets fail the reference outfit requirement. The shirt and T-shirt leave large chest openings and have poor torso fit; the dress separates at the waist and exposes the abdomen. None is suitable as the default.
2. The imported hair assets are not aligned to the head. In the bob01 close-up, the hair mass floats above/behind the scalp, leaving the forehead and scalp exposed. This is not safely fixable by another blind Y-offset.
3. The face/body base is still a generic CC0 character and does not yet match the 18-go reference. No visual pass is claimed.

## Geometry facts from the same artifact
- Body world bounds: min [-0.5147, 0.0001, -0.0738], max [0.5147, 1.7039, 0.3153].
- Hair world bounds (long01 report): min [-0.1443, 1.1262, -0.1983], max [0.1443, 1.9137, 0.1930].
- Body: 8 skinned meshes, 53 bones, 92 morph targets.
- The shared-skeleton report is preflight-only; it is not a live binding.
- Body regional deformation affects 20,754 vertices, but this does not validate visual likeness.

## Next safe engineering steps
1. Inspect source GLB transforms, node hierarchy, mesh bounds, and coordinate origins for each hair asset. Determine a reproducible head-to-hair transform from geometry rather than trial-and-error offsets.
2. If no existing clothing GLB fits, stop cycling those assets as candidate defaults. Build or adapt a simple white sleeveless upper-body garment from local Three.js geometry, using the measured torso bounds and checking front/side/back screenshots; keep the human mesh and rig unchanged.
3. Keep the current imported assets available as diagnostic options until a replacement passes visual review.
4. Add tests for transform invariants and garment coverage, but do not treat unit tests as visual acceptance.
5. Capture new browser screenshots at identical camera, lighting, and model settings before accepting any visual change.

## Acceptance criteria
- Hair contacts the scalp, follows the head silhouette, and does not float or expose a detached crown.
- Both eyes and the full face remain visible from front and three-quarter views.
- White sleeveless top covers the chest and torso without holes, clipping, or exposed abdomen in front/side/back views.
- The result is visually compared against the supplied 18-go references; no claim of exact likeness without that comparison.
- All work remains on development and costs zero.