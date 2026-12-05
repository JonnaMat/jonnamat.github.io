# Outline: Making PTv3 Friendlier to TensorRT (Export-Time Rewrites)

**Status:** outline (draft PR) — to be written by Jonna  
**Target:** technical write-up for jonnamat.github.io  
**Source PRs (cluster):**
- https://github.com/tier4/autoware-ml/pull/288 — gather before pooling projection (merged 2026-11-18)
- https://github.com/tier4/autoware-ml/pull/293 — fold CPE conv bias into linear on export (merged 2026-11-18)
- https://github.com/tier4/autoware-ml/pull/295 — gather before QKV projection (merged 2026-11-18)
- https://github.com/tier4/autoware-ml/pull/300 — fold CPE linear into conv on export (merged 2026-11-20)
- https://github.com/tier4/autoware-ml/pull/163 — freeze decoder key positional encoding at export (merged 2026-10-20)

## Working title options
- <!-- pick one / refine -->
- Making PTv3 Friendlier to TensorRT with Export-Time Rewrites
- Five Small Graph Rewrites That Made PTv3 Faster on TensorRT
- Deploy-Time Algebra: Speeding Up PTv3 Without Changing the Checkpoint

## Thesis / angle (1-2 sentences)
- <!-- What is the one idea the reader should remember? -->
- For point-transformer deployment, you can get real wins without retraining by rewriting the export graph to match what TensorRT executes well (less data moved, fewer standalone kernels, constants folded) — while keeping model/checkpoint semantics unchanged.

## Audience / why they should care
- <!-- ML deployment/perf engineers, TensorRT users, people shipping point-cloud transformers. -->
- <!-- Recognizable pain: model is "the same math" but engine runs awkward kernels / extra copies. -->

## Context (set the scene)
- PTv3 in Autoware/TensorRT: encoder/decoder structure at a high level (only what's needed).
- The constraint: keep checkpoint/model meaning; change the export/deploy copy.
- How to read TensorRT evidence: engine layers, per-layer profiles, Myelin fusions, `trtexec --fp16` mean GPU compute.
- <!-- Note: same weights in both arms; report per GPU/input because kernel selection can vary. -->

## The pattern (frame the whole post)
- Look at what TensorRT actually runs (not just PyTorch op graph).
- Find ops that are mathematically equivalent to move/fold/freeze.
- Apply at export time; verify numerics/bit-identity as appropriate.
- <!-- A small table mapping symptom -> rewrite -> effect. -->

## Case 1 — Gather before the pointwise projection (pooling) (#288)
- Symptom: `proj` linear runs per-point; gather happened after it, so gather copied `N x C_out` instead of `N x C_in` (channels double per pooling stage).
- Rewrite: gather first, then `proj` (same result because proj is per-point).
- What changed in engine: gather fused into residual add on Thor (4 kernels -> 3); on RTX 4000 add moved into gather kernel reading `C_in`.
- Numbers (4 poolings summed, mean, run1/run2):
  - Thor max: 4.39/4.31 ms -> 3.36/3.36 ms (-23%/-22%); opt: 1.81/1.76 -> 1.41/1.45 (-22%/-18%).
  - RTX 4000 max: 3.25/3.25 -> 2.84/2.85 (-13%/-12%); opt: 1.19/1.23 -> 1.06/1.09 (-11%/-11%).
- End-to-end caveat: Thor encoder max 47.83/47.58 -> 46.75/46.79 ms; RTX 4000 flat (49.59/50.35 vs 49.74/50.43) because attention kernels shifted between builds (+0.60/+0.21 ms) — good place to teach measurement noise / kernel-selection variance.
- <!-- Diagram: before/after gather+Gemm data widths. -->

## Case 2 — Gather before QKV projection (attention) (#295)
- Symptom: qkv projected then gathered then split into q/k/v heads (extra split/layout work, big fp16 qkv output read).
- Rewrite: gather before `qkv`; Gemm writes q/k/v as three planes and attention reads in place.
- What changed in engine: split kernel gone; Myelin splits norm1 and fuses gather into its tail; gather reads fp32 N×C instead of fp16 N×3C (~2/3 bytes).
- Trade-off to explain: qkv Gemm slower on Thor (2.41 -> 2.83 ms over 10 blocks) but slightly faster on RTX 4000 (2.91 -> 2.73 ms); padding adds <3% rows per stage. Net win comes from removing split + reducing bytes.
- Concrete per-block example (Thor max, enc0/block1, median): sum 1.477 ms -> 1.336 ms (-0.141 ms).
- <!-- Include the PR's ONNX/engine screenshots or redraw as simple diagrams. -->

## Case 3 — Fold CPE conv bias into linear (export) (#293)
- Math: `W(conv(x) + c) + b = W conv(x) + (b + Wc)` (compute in float64, cast back).
- Scope: every block's CPE (sparse conv -> Linear -> LayerNorm); 10 encoder + 2 decoder blocks; export copy only.
- What changed in engine: standalone bias `Add` per block removed (bias rides on Gemm bias); encoder 154 -> 144 layers (Thor), 194 -> 184/185 (RTX 4000).
- Numbers (encoder GPU compute, mean, interleaved builds):
  - Thor max: 46.76/46.78 -> 46.22/46.13 ms (-0.60 ms, -1.3%); opt: 22.39/22.31 -> 21.88/22.09 (-0.37 ms, -1.6%).
  - <!-- include RTX 4000 numbers from PR body if you want full table. -->

## Case 4 — Fold CPE linear into conv (export) (#300)
- Math: `Linear(W1,b1)(conv_W(x) + b0) = conv_{W1 W}(x) + W1*b0 + b1` with W1 applied along output channels of KRSC weight (float64 then cast).
- Scope: every CPE; encoder (10) + seg3d head (2 decoder blocks); export copy only.
- What changed in engine: Gemm gone; conv bias Add fused into layer-norm kernel: `ImplicitGemm -> layer norm` (was `ImplicitGemm -> Gemm -> layer norm`).
- Example (Thor max, enc0/block0): 0.345 + 0.081 + 0.255 ms -> 0.340 + 0.255 ms.
- Numbers (conv->layernorm, 10 blocks summed, mean):
  - Thor max: 3.65/3.65 -> 2.71/2.71 ms (-26%); opt: 1.62/1.63 -> 1.18/1.18 (-28%).
  - RTX 4000 max: 3.78/3.80/3.80/3.37 -> 2.51/2.51/2.51/2.52 ms (-32%); opt: 1.53/1.54/1.54/1.44 -> 0.90/0.90/0.90/0.92 (-40%).
- Engine layers: 184 -> 174 (Thor), 224/226 -> 215/217 (RTX 4000).

## Case 5 — Freeze constant positional encoding at export (#163)
- Observation: decoder embeds BEV cell centers with a small MLP (Conv1d-BN-ReLU-Conv1d) every frame, but deployed BEV grid is fixed.
- Rewrite: `prepare_for_export(bev_shape=...)` evaluates MLP once and stores (1, H*W, dims) initializer (`ConstantPositionalEncoding`).
- Also fixed: export copy returned in eval mode (replacement attention modules were constructed in training mode -> dropout active in bare export).
- Numbers (det3d head, trtexec fp16, 3 interleaved rounds, same weights):
  - RTX 4000 SFF Ada, 178k voxels: 8.20/8.33/8.34 ms -> 8.04/8.12/8.17 ms (~-0.2 ms, 2–3%); 97k voxels: 8.05/8.07/8.07 -> 7.82/7.85/7.84. RTX 5080 178k: 3.47 -> 3.39 ms.
  - Independent of voxel count (16k–354k checked). Nodes 523 -> 517.
- <!-- Note: numerics checked (fp32 onnxruntime on recorded inputs) — mention what was compared. -->

## How to verify this class of change (synthesis section)
- Same weights / same inputs for before-after.
- Interleave builds to reduce build-to-build noise; report per-build values, not just one mean.
- Check numerics appropriate to change: bit-identical where claimed, fp32 onnxruntime diff where folding/float reorder is involved.
- Profile per-layer, not only end-to-end (end-to-end can hide a real win when other kernels vary).
- <!-- Call out the RTX 4000 #288 end-to-end-flat example. -->

## Limits / honest caveats
- Export-copy only (checkpoint unchanged) — good for safety, but means runtime graph depends on export path.
- Some wins are small in end-to-end terms but real at kernel level; some depend on TensorRT/Myelin fusion choices.
- GPU/build variance is real; measurements are evidence, not a guarantee.
- <!-- Anything that didn't generalize / next steps. -->

## Takeaways (reusable lessons)
- <!-- e.g. profile the engine, not the PyTorch graph; move gathers before pointwise ops; fold constants/linears at export; freeze fixed geometry; verify with same weights + interleaved builds. -->
-
-
-
-

## Figures / artifacts to include
- [ ] Table: symptom -> rewrite -> kernel/byte effect -> measured delta.
- [ ] Before/after ONNX/engine screenshots for #295 and #300 (or simplified redraw).
- [ ] Per-PR result tables (compact).
- [ ] Small "export-only, checkpoint unchanged" diagram.

## References / links
- #288 https://github.com/tier4/autoware-ml/pull/288
- #293 https://github.com/tier4/autoware-ml/pull/293
- #295 https://github.com/tier4/autoware-ml/pull/295
- #300 https://github.com/tier4/autoware-ml/pull/300
- #163 https://github.com/tier4/autoware-ml/pull/163
- <!-- TensorRT/Myelin behavior notes as needed. -->
