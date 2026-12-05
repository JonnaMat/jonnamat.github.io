# Outline: Making a Segment-Reduce TensorRT Plugin Memory-Efficient

**Status:** outline (draft PR) — to be written by Jonna  
**Target:** technical write-up for jonnamat.github.io  
**Source PR:** https://github.com/tier4/autoware_tensorrt_plugins/pull/5 (merged 2026-11-24)

## Working title options
- <!-- pick one / refine -->
- Making SegmentCSR 3× Faster by Making It Memory-Efficient
- A Vectorized Arg-Free Kernel for SegmentCSR (and Why the Speedup Depends on the GPU)
- Removing Redundant Work in a TensorRT Segment-Reduce Plugin

## Thesis / angle (1-2 sentences)
- <!-- What is the one idea the reader should remember? -->
- For a memory-bound segment-reduction kernel, the win came from cutting bytes and instruction overhead (vectorized loads/stores, no redundant fill) while preserving exact semantics; the "how much faster" depended on how close each GPU already was to bandwidth.

## Audience / why they should care
- <!-- CUDA/TensorRT plugin authors, sparse/point-cloud model deployers, perf engineers. -->
- <!-- Recognizable pain: custom op is "simple" but slow; speedup differs across GPUs. -->

## Context (set the scene)
- Where this lives: `segment_csr_launch` / SegmentCSR TensorRT plugin used by PTv3 pooling (`reduce="max"`), 4× per frame, fp16 features, 64–512 channels.
- What "segment CSR" means here (brief, intuitive): reduce values per segment given CSR-like indptr/indices.
- <!-- Small diagram idea: segments -> per-channel max/sum/mean; row order / empty segments. -->

## The baseline (what the old kernel did)
- One thread per output cell (segment, channel).
- Per thread: load both `indptr` bounds + one 2-byte value per row.
- A `fill_kernel` wrote every output cell once before every launch.
- <!-- Mention: arg-free vs arg path (arg-sentinel fill stays). -->

## Why it was slower than it needed to be
- Memory/instruction overhead: scalar loads/stores, redundant full-output fill.
- The work is bandwidth-shaped; quantify the bytes:
  - 4 poolings at max input (202k→130k→68k→29k→13k rows, C=64/128/256/512): read 124 MB, write 62 MB, read 2 MB indptr = 188 MB total; old path wrote another 62 MB in the fill.
- <!-- Explain "effective rate" / L2 residency note carefully. -->

## The change
- New `segment_csr_broadcast_vec_kernel` for the arg-free path:
  - One thread per (segment, 16 bytes of channels) = 8 half or 4 float channels.
  - 16-byte loads (up to 4 rows in flight) and one 16-byte store.
  - 8× (half) fewer load/store instructions; `indptr` loads drop from 2*S*C to 2*S*C/8.
- Dropped the value fill: all three kernels write every value cell (0 for an empty MIN/MAX segment); arg-sentinel fill stays.
- <!-- Show the shape of the loop / vectorization choice (conceptually). -->

## Correctness / exactness (important)
- Every channel goes through the same `Reducer::update` calls in the same row order.
- Bit-identical output for every reduction, including NaN, ±0, and empty segments.
- <!-- Why row order matters for NaN / signed zero; why "bit-identical" is a strong claim. -->

## How it was verified
- `SegmentCsrPathTest` (28 new cases), half+float, MAX/SUM/MEAN, every launch path:
  - vectorized kernel with 1 and with >256 vectors per row;
  - misaligned `src` and misaligned `out`;
  - odd column count and single column;
  - MAX with arg output.
- Output buffer poisoned first so every cell must be written; compared bit-by-bit with CPU reference (NaN, -0 before +0, all-NaN columns, empty segments).
- 43 SegmentCSR tests pass on RTX 5080 (CUDA 12.8, TensorRT 10.8).

## Results
- Theoretical/roofline framing:

  | GPU | DRAM peak | old (250 MB) | new (188 MB) |
  | --- | --- | --- | --- |
  | DRIVE Thor | 273 GB/s | 2.40 ms, 104 GB/s | 0.73 ms, 259 GB/s |
  | RTX 4000 SFF Ada | 280 GB/s | 1.18 ms, 212 GB/s | 0.73 ms, 259 GB/s |

- End-to-end PTv3 encoder (`trtexec --fp16`, mean GPU compute), one value per build:

  | GPU | Input size | main | this PR | change |
  | --- | --- | --- | --- | --- |
  | DRIVE Thor | max | 44.63 / 44.65 / 44.66 ms | 42.95 / 42.98 / 42.88 ms | -1.71 ms (-3.8 %) |
  | DRIVE Thor | opt | 21.44 / 21.46 / 21.51 ms | 20.71 / 20.71 / 20.74 ms | -0.75 ms (-3.5 %) |
  | RTX 4000 SFF Ada | max | 47.33 / 47.83 ms | 46.93 / 47.51 ms | -0.36 ms (-0.8 %) |
  | RTX 4000 SFF Ada | opt | 23.61 / 23.75 ms | 23.47 / 23.37 ms | -0.26 ms (-1.1 %) |

- The four SegmentCSR layers summed (per-layer profile, mean):

  | GPU | Input size | main | this PR | change |
  | --- | --- | --- | --- | --- |
  | DRIVE Thor | max | 2.38 / 2.41 / 2.41 ms | 0.72 / 0.73 / 0.73 ms | -1.68 ms (3.3x) |
  | DRIVE Thor | opt | 1.04 / 1.04 / 1.04 ms | 0.25 / 0.25 / 0.25 ms | -0.79 ms (4.16x) |
  | RTX 4000 SFF Ada | max | 1.18 / 1.18 ms | 0.73 / 0.73 ms | -0.45 ms (1.6x) |
  | RTX 4000 SFF Ada | opt | 0.50 / 0.50 ms | 0.25 / 0.25 ms | -0.25 ms (2.0x) |

- <!-- Explain the key lesson: same kernel, different headroom-to-bandwidth => different speedup. -->

## Limits / follow-ups
- Arg path unchanged (sentinel fill stays) — why / what would it take to optimize.
- Applies when layout/alignment allows 16-byte vectorization; note misaligned cases handled.
- <!-- Any further work? other reductions, other GPUs, fusion opportunities. -->

## Takeaways (end with reusable lessons)
- <!-- e.g. measure effective bandwidth before/after; remove redundant writes; vectorize when memory-bound; preserve exact reduction semantics; report per-GPU because ceiling differs. -->
-
-

## Figures / artifacts to include
- [ ] Bytes-per-frame table / roofline-style arithmetic.
- [ ] Before/after kernel shape diagram (scalar per cell vs 16-byte vector per segment-chunk).
- [ ] Timing tables (from PR).
- [ ] Link to PR.

## References / links
- PR: https://github.com/tier4/autoware_tensorrt_plugins/pull/5
- Related: https://tier4.atlassian.net/browse/RDDR-1486 (internal)
- <!-- Optional: CUDA vectorized memory access notes; TensorRT plugin docs. -->
