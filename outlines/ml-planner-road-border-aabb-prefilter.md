# Outline: Skip Expensive Geometry Checks with a Cheap AABB Prefilter

**Status:** outline (draft PR) — to be written by Jonna  
**Target:** technical write-up for jonnamat.github.io  
**Source PR:** https://github.com/tier4/pilot_auto_planning/pull/84 (merged 2026-12-04)

## Working title options
- <!-- pick one / refine -->
- Skipping Road-Border Geometry Checks That Bounding Boxes Already Rule Out
- A Cheap AABB Prefilter for Planner Collision Checks
- When `boost::geometry` Is Right but Mostly Unnecessary

## Thesis / angle (1-2 sentences)
- <!-- What is the one idea the reader should remember? -->
- An exact cheap prefilter (AABB) can remove most expensive geometric predicate calls without changing the result; the interesting part is the correctness argument, not just the speedup.

## Audience / why they should care
- <!-- Who is this for? (robotics/planning engineers, perf-minded C++ devs, etc.) -->
- <!-- What problem do they recognize? per-tick hot path, geometry library calls, "obviously far away" work -->

## Context (set the scene)
- Where this lives: ML planner road-border avoidance (`adjust()` / `set_road_borders()`).
- What the code did before (per planning tick):
  - `bg::distance` from ego to every road-border segment in the map.
  - For every trajectory point and lateral-shift probe: `bg::intersects` against every same-level segment within `search_radius_m`.
- Why it was expensive: many boost.geometry calls whose answer is already determined by coarse geometry.
- <!-- Add a small diagram idea: ego + search radius + many segments, most far away. -->

## The key observation
- A segment's axis-aligned bounding box gives a cheap necessary condition for "can this segment possibly matter?"
- <!-- Explain the intuition: if the box is farther than radius, the segment is farther; if footprint box is disjoint from segment box, they can't intersect. -->

## The change (keep it concrete, but not a code dump)
- `set_road_borders()`: store each segment's bounding box once per map.
- `adjust()`:
  - Skip `bg::distance` when the segment's box is farther than `search_radius_m + 1 mm` from the ego.
  - Skip `bg::intersects` when the footprint's box, grown by 1 mm, is disjoint from the segment's box.
- Boxes via boost.geometry (`return_envelope`, `buffer`, `disjoint`, `comparable_distance`).
- <!-- Note: precompute per map, not per tick. -->

## Correctness / why the output is unchanged (the core of the post)
- A call is skipped only when its result is certain (sufficient condition / conservative filter).
- The 1 mm margin: keeps touching and at-radius cases on the exact test (why margin is needed, what it protects).
- "Bit-identical for finite coordinates" — define what "identical" means here.
- Edge case to discuss honestly: NaN positions (boost envelope ignores NaN points) — why this is acceptable / what assumption it relies on.
- <!-- Optional: contrast "approximate filter that changes result" vs "exact prefilter". -->

## How it was verified
- Step timing on bench replay (201 Hz sim clock, same session, median of 4 replays per arm).
- Bit-identical outputs: debug mode ran `adjust()` with/without box checks on every tick of two full replays, compared positions bit by bit — 0 mismatches in 550 and 551 ticks.
- Randomized offline comparison: 100k random maps/trajectories/parameters, including segments at the search radius — no difference.
- Tests: `RoadBorderAvoidanceTest` all 11 pass; full suite same as dev (one unrelated failing test noted).
- <!-- Consider: what would a good regression test for this look like? -->

## Results
- Road-border avoidance step, wall-clock per planning tick:

  | Statistic | Before   | After   |
  | :-------- | :------- | :------ |
  | Mean      | 14.31 ms | 1.35 ms |
  | p95       | 24.12 ms | 2.11 ms |

- Caveat to keep explicit: "after" arm included three other planner fixes that do not touch this step; isolated whole-tick effect of this change alone was not measured separately.
- <!-- What does ~10x on this step mean for the planner budget? -->

## Limits / follow-ups
- Reviewer suggestion: R-tree of road-border segments could simplify code and maybe improve further.
- NaN/invalid trajectory assumption.
- The filter is exact for this predicate shape; when would it stop being exact? (other geometries / metrics)
- <!-- Any reason not to use R-tree now? complexity vs gain, data size. -->

## Takeaways (end with reusable lessons)
- <!-- e.g. measure the hot predicate, not just the function; cheap conservative prefilters; prove "skip only when certain"; verify bit-identical when claiming no behavior change. -->
-
-

## Figures / artifacts to include
- [ ] Before/after timing table (from PR).
- [ ] Small diagram of AABB reject vs exact test.
- [ ] Optional: pseudo-code of the two skip conditions.
- [ ] Link to PR / commit.

## References / links
- PR: https://github.com/tier4/pilot_auto_planning/pull/84
- Commit: `237e4a6766882892be03979b61a9a1c04465d775`
- boost.geometry: `return_envelope`, `buffer`, `disjoint`, `comparable_distance`
- <!-- Add any related Autoware planning/perf context if useful. -->
