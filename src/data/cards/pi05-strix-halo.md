---
title: "Robot Reasoning Under 100 ms: π0.5 on AMD Strix Halo"
tags: ["Robotics", "VLA Models", "Edge AI", "AMD"]
description: "Optimizing Physical Intelligence's π0.5 vision-language-action model for the AMD Ryzen AI Embedded iGPU, reaching sub-100 ms reasoning with no accuracy loss."
keywords: ["pi0.5", "π0.5", "AMD Strix Halo", "vision-language-action model", "VLA", "robot inference latency", "edge AI", "AMD Ryzen AI Embedded"]
updated: "10 Dec 2026"
related: ["how-to-prune-attention", "flashhead-deep-dive"]
kind: "blog"
hook: "This spring and summer of 2026, my team and I optimized Physical Intelligence's π0.5 to reason in under 100 milliseconds on an embedded AMD iGPU, with no loss in accuracy. Here, I will share a bit about the model, the deployment workflow, and the role of latency in robotic control."
link: "https://www.embedl.com/news/embedl-joins-amds-open-robotics-ecosystem-robot-reasoning-under-100-ms"
ctaLabel: "Read the announcement"
link2: "https://www.amd.com/en/products/system-on-modules/kria/ai.html"
ctaLabel2: "AMD Kria AI"
---

# Robot Reasoning Under 100 ms: π0.5 on AMD Strix Halo

<video autoplay muted loop playsinline poster="/pi05/side-by-side-poster.jpg" style="width:100%;border-radius:12px;">
  <source src="/pi05/side-by-side.mp4" type="video/mp4">
</video>

*Baseline π0.5 and our optimized deployment on the same task: same instruction, same scene, same model family. The optimized policy finishes first and more accurately.*

> The work was featured in **[the AMD Advancing AI 2026 keynote](https://youtu.be/8B_Gese-bdI?t=7325)**, which made it a fun one to see go public.

This project was a first for me in several ways: the first vision-language-action (VLA) model I worked with in depth and optimized end to end, my first larger project on AMD hardware, and the first time I had this much freedom in choosing the deployment path, from operating system (Windows or Linux) to runtime and tooling.

## The model, and why it is expensive

[π0.5](https://www.pi.website/blog/pi05) couples a vision-language model with a flow-matching action expert. The VLM consumes the camera views and the instruction; the action expert turns that into motion, generating a chunk of future joint actions by iteratively denoising a noise sample into a trajectory. In inference terms, one prediction is a **prefill** phase, where the VLM processes the inputs once per action chunk, followed by a **denoise** phase, where the small action expert runs repeatedly, attending to the VLM's cached keys and values (its KV cache).

<svg viewBox="0 0 920 470" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;border-radius:12px;" role="img" aria-label="π0.5 architecture: camera views and instruction are prefilled through the VLM once per action chunk; the 300M action expert denoises the action chunk in N steps into continuous actions">
  <defs>
    <marker id="arrk" markerWidth="8" markerHeight="8" refX="4" refY="3.2" orient="auto"><path d="M0,0 L8,3.2 L0,6.4 Z" fill="#24292E"/></marker>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#E7E5D6" stroke-width="1"/></pattern>
  </defs>
  <rect x="0" y="0" width="920" height="470" rx="16" fill="#F2F1E9"/>
  <rect x="0" y="0" width="920" height="470" rx="16" fill="url(#grid)"/>
  <rect x="566" y="12" width="314" height="70" rx="12" fill="#FBF0C9" stroke="#EAD98F"/>
  <text x="723" y="36" text-anchor="middle" fill="#24292E" font-family="ui-monospace,Menlo,monospace" font-size="15">continuous actions</text>
  <g font-family="ui-monospace,Menlo,monospace" font-size="13" text-anchor="middle">
    <rect x="592" y="46" width="54" height="28" rx="6" fill="#F6D563" stroke="#E0BC3F"/><text x="619" y="65" fill="#24292E">-1.70</text>
    <rect x="660" y="46" width="54" height="28" rx="6" fill="#F6D563" stroke="#E0BC3F"/><text x="687" y="65" fill="#24292E">1.25</text>
    <rect x="728" y="46" width="54" height="28" rx="6" fill="#F6D563" stroke="#E0BC3F"/><text x="755" y="65" fill="#24292E">3.14</text>
    <rect x="796" y="46" width="54" height="28" rx="6" fill="#F6D563" stroke="#E0BC3F"/><text x="823" y="65" fill="#24292E">1.42</text>
  </g>
  <g stroke="#24292E" stroke-width="1.5">
    <line x1="619" y1="114" x2="619" y2="90" marker-end="url(#arrk)"/>
    <line x1="687" y1="114" x2="687" y2="90" marker-end="url(#arrk)"/>
    <line x1="755" y1="114" x2="755" y2="90" marker-end="url(#arrk)"/>
    <line x1="823" y1="114" x2="823" y2="90" marker-end="url(#arrk)"/>
  </g>
  <rect x="38" y="112" width="516" height="42" rx="8" fill="#D9E7F1"/>
  <rect x="38" y="254" width="516" height="42" rx="8" fill="#D9E7F1"/>
  <g fill="#7FA8CE" stroke="#6B94BA">
    <rect x="48" y="120" width="50" height="26" rx="6"/><rect x="112" y="120" width="50" height="26" rx="6"/><rect x="176" y="120" width="50" height="26" rx="6"/><rect x="240" y="120" width="50" height="26" rx="6"/><rect x="304" y="120" width="50" height="26" rx="6"/><rect x="368" y="120" width="50" height="26" rx="6"/><rect x="432" y="120" width="50" height="26" rx="6"/><rect x="496" y="120" width="50" height="26" rx="6"/>
    <rect x="48" y="262" width="50" height="26" rx="6"/><rect x="112" y="262" width="50" height="26" rx="6"/><rect x="176" y="262" width="50" height="26" rx="6"/><rect x="240" y="262" width="50" height="26" rx="6"/><rect x="304" y="262" width="50" height="26" rx="6"/><rect x="368" y="262" width="50" height="26" rx="6"/><rect x="432" y="262" width="50" height="26" rx="6"/><rect x="496" y="262" width="50" height="26" rx="6"/>
  </g>
  <rect x="580" y="112" width="286" height="42" rx="8" fill="#D5E5C6"/>
  <rect x="580" y="254" width="286" height="42" rx="8" fill="#D5E5C6"/>
  <g fill="#93BD77" stroke="#7FA964">
    <rect x="592" y="120" width="54" height="26" rx="6"/><rect x="660" y="120" width="54" height="26" rx="6"/><rect x="728" y="120" width="54" height="26" rx="6"/><rect x="796" y="120" width="54" height="26" rx="6"/>
    <rect x="592" y="262" width="54" height="26" rx="6"/><rect x="660" y="262" width="54" height="26" rx="6"/><rect x="728" y="262" width="54" height="26" rx="6"/><rect x="796" y="262" width="54" height="26" rx="6"/>
  </g>
  <g stroke="#24292E" stroke-width="1.5" stroke-dasharray="3 4" fill="none">
    <line x1="619" y1="290" x2="619" y2="122" marker-end="url(#arrk)"/>
    <line x1="687" y1="290" x2="687" y2="122" marker-end="url(#arrk)"/>
    <line x1="755" y1="290" x2="755" y2="122" marker-end="url(#arrk)"/>
    <line x1="823" y1="290" x2="823" y2="122" marker-end="url(#arrk)"/>
  </g>
  <rect x="34" y="170" width="526" height="68" fill="#EFEDE0" stroke="#D8D5C2"/>
  <text x="297" y="212" text-anchor="middle" fill="#24292E" font-family="ui-monospace,Menlo,monospace" font-size="20" font-weight="bold">VLM</text>
  <rect x="560" y="170" width="326" height="68" fill="#F6CE45" stroke="#E0BC3F"/>
  <text x="723" y="198" text-anchor="middle" fill="#24292E" font-family="ui-monospace,Menlo,monospace" font-size="16" font-weight="bold">ACTION EXPERT</text>
  <text x="723" y="220" text-anchor="middle" fill="#24292E" font-family="ui-monospace,Menlo,monospace" font-size="14">(300M)</text>
  <g stroke="#24292E" stroke-width="1.5">
    <line x1="103" y1="320" x2="103" y2="302" marker-end="url(#arrk)"/>
    <line x1="233" y1="320" x2="233" y2="302" marker-end="url(#arrk)"/>
    <line x1="435" y1="350" x2="435" y2="302" marker-end="url(#arrk)"/>
  </g>
  <foreignObject x="48" y="322" width="110" height="92">
    <div style="width:110px;height:92px;border-radius:10px;overflow:hidden;border:2px solid #FFFFFF;box-shadow:0 1px 4px rgba(0,0,0,0.18);background:#EFEDE0;">
      <video autoplay muted loop playsinline poster="/pi05/camera-front-poster.jpg" style="width:100%;height:100%;object-fit:cover;display:block;margin:0;border-radius:0;">
        <source src="/pi05/camera-front.mp4" type="video/mp4">
      </video>
    </div>
  </foreignObject>
  <foreignObject x="178" y="322" width="110" height="92">
    <div style="width:110px;height:92px;border-radius:10px;overflow:hidden;border:2px solid #FFFFFF;box-shadow:0 1px 4px rgba(0,0,0,0.18);background:#EFEDE0;">
      <video autoplay muted loop playsinline poster="/pi05/camera-above-poster.jpg" style="width:100%;height:100%;object-fit:cover;display:block;margin:0;border-radius:0;">
        <source src="/pi05/camera-above.mp4" type="video/mp4">
      </video>
    </div>
  </foreignObject>
  <g font-family="ui-monospace,Menlo,monospace" font-size="13" text-anchor="middle" fill="#24292E">
    <rect x="324" y="352" width="222" height="30" rx="8" fill="#FBF0C9" stroke="#E0BC3F" stroke-dasharray="4 3"/><text x="435" y="371">"pick up the bowl"</text>
  </g>
  <g stroke-width="1.5" font-family="ui-monospace,Menlo,monospace" font-size="13">
    <line x1="38" y1="428" x2="554" y2="428" stroke="#3E6C94"/><line x1="38" y1="422" x2="38" y2="434" stroke="#3E6C94"/><line x1="554" y1="422" x2="554" y2="434" stroke="#3E6C94"/>
    <text x="296" y="454" text-anchor="middle" fill="#3E6C94">PREFILL · runs once per chunk</text>
    <line x1="580" y1="428" x2="886" y2="428" stroke="#557E3C"/><line x1="580" y1="422" x2="580" y2="434" stroke="#557E3C"/><line x1="886" y1="422" x2="886" y2="434" stroke="#557E3C"/>
    <text x="733" y="454" text-anchor="middle" fill="#557E3C">DENOISE · runs N times</text>
  </g>
</svg>

*The π0.5 inference procedure: inputs are prefilled through the VLM once per action chunk, then the 300M-parameter action expert denoises the chunk into continuous actions over N steps. Redrawn after the architecture figure in [π0.5: a Vision-Language-Action Model with Open-World Generalization, Physical Intelligence](https://www.pi.website/blog/pi05).*

<div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;">
  <video autoplay muted loop playsinline poster="/pi05/libero-rollout-poster.jpg" style="flex:1;min-width:220px;border-radius:12px;">
    <source src="/pi05/libero-rollout.mp4" type="video/mp4">
  </video>
  <video autoplay muted loop playsinline poster="/pi05/denoise-poster.jpg" style="flex:1;min-width:220px;border-radius:12px;">
    <source src="/pi05/denoise.mp4" type="video/mp4">
  </video>
</div>

*Left: a π0.5 rollout on a LIBERO task. Right: the action expert denoising an action chunk into a trajectory.*

Two things make this expensive on embedded hardware, and I find it useful to keep them apart. The VLM is large, so each prediction is dominated by reading billions of parameters from memory. The action expert is small, but it runs once per denoising step, so its cost is multiplied. On top of that, every prediction consumes multiple camera streams:

<div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;">
  <video autoplay muted loop playsinline poster="/pi05/camera-front-poster.jpg" style="flex:1;min-width:220px;border-radius:12px;">
    <source src="/pi05/camera-front.mp4" type="video/mp4">
  </video>
  <video autoplay muted loop playsinline poster="/pi05/camera-above-poster.jpg" style="flex:1;min-width:220px;border-radius:12px;">
    <source src="/pi05/camera-above.mp4" type="video/mp4">
  </video>
</div>

*The model's two inputs during one evaluation rollout: the third-person scene camera (left) and the wrist-mounted camera (right).*

## Latency is a control-loop parameter

I have to admit that when this project started, I wondered why optimizing latency matters so much for robotic VLAs. I come mostly from autonomous driving, where every millisecond counts and can make the difference between a safe vehicle and an unsafe one. For a robot folding laundry, it was less obvious to me why one would spend that effort on latency rather than on the accuracy of the model, especially since robotics still feels full of unexplored territory on the accuracy side. What changed my mind was realizing that reducing latency itself improves accuracy, because latency is a control-loop parameter.

For a language model, latency is a user-experience metric. For a robot, it sets the control loop: the policy predicts a chunk of actions, executes it, and predicts again. The slower the inference, the longer the robot acts on a stale plan before it can respond to a slipped grasp or a moved object. Lower latency translates directly into more frequent replanning, smoother motion, and higher task success under disturbance. Below roughly 100 ms, the model stops being the bottleneck of the loop. That is the threshold worth engineering for, and it is what the video at the top of this post shows in practice.

To make this concrete: π0.5 emits chunks of 50 actions executed at 50 Hz, so one action corresponds to 20 milliseconds. Inference latency then sets the replanning cadence. A prediction that takes a full second arrives once per chunk, and the whole chunk runs open loop; a prediction under 100 milliseconds refreshes the plan every few actions.

<div id="pi05-cadence"></div>

## The deployment

Our approach at Embedl is to optimize the model and its deployment together for the specific silicon they run on, and to hold accuracy where the original model set it. The optimized π0.5 meets the sub-100 ms figure under that constraint, which is the part I care about most: a fast model that dropped accuracy would not be a result.

On a personal note, most of my edge work so far has been on NVIDIA, Qualcomm, and Texas Instruments platforms, and on NVIDIA, TensorRT is the default answer to almost everything. AMD was a different experience. The same silicon can be targeted from Windows and from Linux, each with its own runtime and tooling (DirectML on the Windows side, ROCm with MIGraphX on Linux), and a real part of the project was learning how the two paths behave and where the workflow differs from what I was used to.

## Closing remark

<ul style="list-style:none;padding-left:0;">
  <li style="display:flex;align-items:flex-start;gap:10px;"><span style="color:var(--dracula-green);font-weight:bold;">✓</span><span>π0.5 vision-language-action inference in under 100 ms on the AMD Ryzen AI Embedded iGPU</span></li>
  <li style="display:flex;align-items:flex-start;gap:10px;"><span style="color:var(--dracula-green);font-weight:bold;">✓</span><span>No loss in accuracy compared to the original model</span></li>
  <li style="display:flex;align-items:flex-start;gap:10px;"><span style="color:var(--dracula-green);font-weight:bold;">✓</span><span>Deployment paths for both Windows and Linux</span></li>
  <li style="display:flex;align-items:flex-start;gap:10px;"><span style="color:var(--dracula-green);font-weight:bold;">✓</span><span>Featured in the AMD Advancing AI 2026 keynote</span></li>
</ul>

Robotic foundation models are growing faster than embedded compute, and I do not expect that to reverse. Closing the gap is an optimization problem: adapt the model to the silicon without giving up the accuracy that justified the model in the first place. π0.5 reasoning in under 100 ms on an embedded iGPU is one measure of what that looks like, and I am fairly sure it is not the floor.

## FAQ

### What is π0.5?

π0.5 is a vision-language-action model from Physical Intelligence. It takes camera images and an instruction, then predicts a chunk of robot actions for tasks such as mobile manipulation.

### How fast is the optimized π0.5?

The optimized deployment reasons in under 100 ms on the AMD Ryzen AI Embedded iGPU. That keeps inference below the control-loop budget for a policy that emits 50-action chunks at 50 Hz.

### What hardware runs the optimized model?

It runs on the AMD Ryzen AI Embedded iGPU, with deployment paths for both Windows and Linux. The work was featured in the AMD Advancing AI 2026 keynote.

### Does the optimization reduce accuracy?

No. The optimized π0.5 meets the sub-100 ms target without loss in accuracy compared with the original model.

### Why does latency matter for a robot?

Latency sets the replanning cadence. A slower model acts on a stale plan for longer, which makes the robot less responsive to slips and moved objects. Below roughly 100 ms, the model stops being the bottleneck of the control loop.

## Sources & further reading

- [Embedl joins AMD's Open Robotics Ecosystem: robot reasoning under 100 ms](https://www.embedl.com/news/embedl-joins-amds-open-robotics-ecosystem-robot-reasoning-under-100-ms)
- [AMD Newsroom: AAI 2026, an open turnkey platform for Physical AI](https://newsroom.amd.com/news/aai-2026-kria-robotics-dev-platform/)
- [AMD Advancing AI 2026 keynote, robotics segment](https://youtu.be/8B_Gese-bdI?t=7325)
- [AMD Kria AI](https://www.amd.com/en/products/system-on-modules/kria/ai.html)
- [π0.5: a Vision-Language-Action Model with Open-World Generalization (Physical Intelligence)](https://www.pi.website/blog/pi05)
- [LIBERO benchmark](https://libero-project.github.io/)
