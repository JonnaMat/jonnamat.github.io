export type EntryKind =
  | "paper"
  | "thesis"
  | "writing"
  | "case-study"
  | "software"
  | "talk"
  | "award"
  | "pr";

export type CardType =
  | "article"
  | "award"
  | "github"
  | "arxiv"
  | "paper"
  | "space"
  | "youtube"
  | "case-study"
  | "deep-dive"
  | "feature";

/**
 * One item on the page.
 *
 * To add something new, add an object to a section below:
 *   { id, kind, title, summary, link, date }
 *
 * - `link` is an external URL, or a detail-page slug for local content.
 * - `external: true` makes the title link straight out instead of opening a detail page.
 */
export interface Entry {
  id: string;
  kind: EntryKind;
  title: string;
  summary?: string;
  /** Exact phrases in `summary` to emphasize as measured outcomes. */
  summaryEmphasis?: string[];
  link: string;
  date?: string;
  /** Repository shown under the date, e.g. `tier4/autoware-ml`. */
  repo?: string;
  authors?: string[];
  /** Page-specific search terms for the detail page metadata. */
  keywords?: string[];
  /** Last substantial edit, used for `dateModified` and the sitemap. */
  updated?: string;
  external?: boolean;
}

export interface Section {
  id: string;
  title: string;
  navLabel?: string;
  intro?: string;
  entries: Entry[];
  /** Extra entries hidden behind labelled expanders on the page. */
  expands?: { label: string; entries: Entry[] }[];
}

/** Short bio under the hero name. Leave empty to hide it. */
export const heroSummary = "";

/** Interests under the hero summary. Leave empty to hide it. */
export const heroInterests = "";

/** Shape consumed by the enlarged detail view. */
export interface ResearchEntry {
  id: string;
  title: string;
  description: string;
  summary: string;
  link: string;
  cardType: CardType;
  authors?: string[];
  updated?: string;
  externalOnly?: boolean;
}

const kindMeta: Record<EntryKind, { label: string; cardType: CardType }> = {
  paper: { label: "Paper", cardType: "arxiv" },
  thesis: { label: "Thesis", cardType: "paper" },
  writing: { label: "Writing", cardType: "article" },
  "case-study": { label: "Case study", cardType: "case-study" },
  software: { label: "Software", cardType: "github" },
  talk: { label: "Talk", cardType: "youtube" },
  award: { label: "Award", cardType: "award" },
  pr: { label: "Pull request", cardType: "article" },
};

const deepDiveLinks = new Set([
  "flashhead-deep-dive",
  "how-to-prune-attention",
]);

export function entryKindLabel(entry: Entry): string {
  return kindMeta[entry.kind].label;
}

export function toDetailEntry(entry: Entry): ResearchEntry {
  const meta = kindMeta[entry.kind];
  return {
    id: entry.id,
    title: entry.title,
    description: entry.date ?? meta.label,
    summary: entry.summary ?? "",
    link: entry.link,
    cardType:
      entry.kind === "writing" && deepDiveLinks.has(entry.link)
        ? "deep-dive"
        : meta.cardType,
    authors: entry.authors,
    updated: entry.updated,
    externalOnly: entry.external,
  };
}

export const sections: Section[] = [
  {
    id: "publications",
    title: "Publications",
    navLabel: "Publications",
    entries: [
      {
        id: "flashhead-paper",
        kind: "paper",
        title:
          "FlashHead: Efficient Drop-In Replacement for the Classification Head",
        summary:
          "Reframes next-token prediction as retrieval. A training-free replacement for the language-model head, with up to 1.75× end-to-end inference speedup on Llama-3.2, Gemma-3, and Qwen-3.",
        link: "https://arxiv.org/abs/2603.14591",
        date: "2026",
        external: true,
        authors: [
          "Wilhelm Tranheden",
          "Shahnawaz Ahmed",
          "Devdatt Dubhashi",
          "Jonna Matthiesen",
          "Hannes von Essen",
        ],
      },
      {
        id: "masters-thesis",
        kind: "thesis",
        title:
          "The Impact of Deep Neural Network Pruning on the Hyperparameter Performance Space",
        summary:
          "Studies how structured pruning changes the learning-rate and weight-decay landscape in ResNet and MobileNet models. Finds that pruning does not significantly shift the optimal hyperparameters.",
        link: "https://hdl.handle.net/2077/78958",
        date: "Master's thesis",
        external: true,
      },
    ],
  },
  {
    id: "writing",
    title: "Writing & applied work",
    navLabel: "Writing & applied",
    entries: [
      {
        id: "opencode-on-android",
        kind: "writing",
        title: "Run OpenCode in Termux on Android",
        summary:
          "Run OpenCode in Termux on Android without a PC: install the native aarch64 build, authenticate GitHub, and pair the optional Android app.",
        link: "opencode-on-android",
        date: "5 Dec 2026",
        updated: "10 Dec 2026",
        keywords: [
          "OpenCode Termux",
          "OpenCode Android",
          "run OpenCode in Termux",
          "Termux AI coding agent",
          "Android terminal AI",
          "phone-only coding setup",
        ],
      },
      {
        id: "alpamayo-2-super",
        kind: "writing",
        title: "Alpamayo 2 Super: The Expert That Didn't Grow",
        summary:
          "NVIDIA scaled the vision-language backbone 4× while keeping the action expert at 2.3B. Scene understanding, not control, appears to be the bottleneck.",
        link: "https://hfviewer.com/blog/alpamayo-2-super",
        date: "6 Aug 2026",
        external: true,
      },
      {
        id: "pi05-strix-halo",
        kind: "writing",
        title: "Robot Reasoning Under 100 ms: π0.5 on AMD Strix Halo",
        summary:
          "Optimizing Physical Intelligence's π0.5 vision-language-action model for the AMD Ryzen AI Embedded iGPU, reaching sub-100 ms reasoning with no accuracy loss.",
        link: "pi05-strix-halo",
        date: "5 Aug 2026",
        updated: "10 Dec 2026",
        keywords: [
          "pi0.5",
          "AMD Strix Halo",
          "vision-language-action model",
          "robot inference latency",
          "edge AI",
        ],
      },
      {
        id: "cosmos-report",
        kind: "writing",
        title: "Cosmos-Reason2: On-Device Inference Report",
        summary:
          "Running Cosmos-Reason2 on Jetson Orin Nano. Mixed-precision quantization takes the model from out-of-memory to running with near-zero accuracy loss.",
        link: "https://huggingface.co/blog/JonnaMat/cosmos-reason2-report",
        date: "17 Apr 2026",
        external: true,
      },
      {
        id: "flashhead-notes",
        kind: "writing",
        title: "FlashHead: Research Notes",
        summary:
          "The engineering story behind FlashHead: why the head cannot be quantized like the rest of the model, how balanced clustering produced predictable latency, and which trade-offs survived.",
        link: "flashhead-deep-dive",
        date: "17 Apr 2026",
        updated: "10 Dec 2026",
        keywords: [
          "FlashHead",
          "language model head",
          "LLM inference speedup",
          "vLLM plugin",
          "balanced clustering",
        ],
      },
    ],
    expands: [
      {
        label: "More writing",
        entries: [
          {
            id: "how-to-prune-attention",
            kind: "writing",
            title: "How to Prune Attention",
            summary:
              "A structured view of attention pruning: removing heads, trimming channels inside each head, and shrinking the shared embedding width.",
            link: "how-to-prune-attention",
            date: "17 Apr 2026",
            updated: "10 Dec 2026",
            keywords: [
              "attention pruning",
              "structured pruning",
              "vision transformers",
              "model compression",
            ],
          },
          {
            id: "cross-entropy-loss",
            kind: "writing",
            title: "Cross-Entropy Loss",
            summary:
              "A worked explanation of cross-entropy loss for classification and next-token prediction: softmax, numerical stability, and why the gradient collapses to prediction minus target.",
            link: "cross-entropy-loss",
            date: "19 Apr 2026",
            updated: "10 Dec 2026",
            keywords: [
              "cross-entropy loss",
              "softmax",
              "classification loss",
              "log loss",
              "next-token prediction",
              "machine learning fundamentals",
            ],
          },
          {
            id: "vllm-plugin",
            kind: "writing",
            title: "How to Build a vLLM Plugin",
            summary:
              "A practical guide to vLLM's general_plugins entry point, covering architecture registration, monkey-patching internals, and the FlashHead integration.",
            link: "https://huggingface.co/blog/JonnaMat/how-to-vllm-plugin",
            date: "10 Apr 2026",
            external: true,
          },
          {
            id: "flashhead-blog",
            kind: "writing",
            title: "FlashHead: Accelerating Language Model Inference",
            summary:
              "A practitioner's introduction to FlashHead: why the LM head is a bottleneck for small models, how the retrieval pipeline works, and what it delivers in vLLM.",
            link: "https://huggingface.co/blog/JonnaMat/flashhead",
            date: "11 Mar 2026",
            external: true,
          },
          {
            id: "semantic-segmentation-tda4vm",
            kind: "case-study",
            title: "Semantic Segmentation in Real-Time on TI's TDA4VM",
            summary:
              "Adapting LRASPP for TI's TIDL toolchain and applying latency-aware pruning. Reaches 15.5 ms per inference, a 3× speedup with a 0.9% mIoU drop.",
            link: "https://www.embedl.com/semantic-segmentation-in-real-time-on-tis-tda4vm",
            date: "2024",
            keywords: [
              "semantic segmentation",
              "TIDL",
              "TDA4VM",
              "LRASPP",
              "real-time inference",
              "edge AI",
            ],
          },
          {
            id: "vit-jetson-orin",
            kind: "case-study",
            title:
              "Optimizing Vision Transformers for Peak Performance on NVIDIA Jetson AGX Orin",
            summary:
              "TensorRT, mixed-precision quantization, and structured pruning. The final model runs 2× faster with more than 2× lower energy per inference and less than 1% accuracy drop.",
            link: "https://www.embedl.com/optimizing-vision-transformers-for-peak-performance-on-nvidia-jetson-agx-orinvidia-jetson-agx-orin",
            date: "2024",
            keywords: [
              "vision transformers",
              "NVIDIA Jetson AGX Orin",
              "TensorRT",
              "mixed-precision quantization",
              "structured pruning",
              "energy efficiency",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "open-source",
    title: "Open source contribution",
    navLabel: "Open source",
    intro:
      "Selected pull requests. Projects and more contributions are included below.",
    entries: [
      {
        id: "pr-ml-planner-road-border-rtree",
        kind: "pr",
        title:
          "perf(ml_planner): query road borders from a packed R-tree",
        summary:
          "Cuts ML planner road-border avoidance from 14.31 ms to 0.276 ms mean per tick (27.34 ms to 0.780 ms p99) by querying a packed R-tree of segment bounding boxes, with bit-identical outputs.",
        summaryEmphasis: [
          "road-border avoidance from 14.31 ms to 0.276 ms mean per tick (27.34 ms to 0.780 ms p99)",
        ],
        link: "https://github.com/tier4/pilot_auto_planning/pull/104",
        date: "8 Dec 2026",
        repo: "tier4/pilot_auto_planning",
        external: true,
      },
      {
        id: "pr-segment-csr",
        kind: "pr",
        title:
          "perf(segment_csr): vectorized arg-free kernel, drop the redundant value fill",
        summary:
          "3.3× faster SegmentCSR pooling on DRIVE Thor (1.6× on RTX 4000) by replacing the redundant value fill with a vectorized arg-free kernel that produces bit-identical outputs.",
        summaryEmphasis: [
          "3.3× faster SegmentCSR pooling on DRIVE Thor (1.6× on RTX 4000)",
        ],
        link: "https://github.com/tier4/autoware_tensorrt_plugins/pull/5",
        date: "24 Nov 2026",
        repo: "tier4/autoware_tensorrt_plugins",
        external: true,
      },
      {
        id: "pr-cpe-linear",
        kind: "pr",
        title:
          "perf(ptv3): fold the cpe linear layer into the convolution on export",
        summary:
          "26–40% faster PTv3 positional-encoding kernels from folding the CPE linear layer into the convolution at export; 184 → 174 engine layers on Thor.",
        summaryEmphasis: ["26–40% faster PTv3 positional-encoding kernels"],
        link: "https://github.com/tier4/autoware-ml/pull/300",
        date: "20 Nov 2026",
        repo: "tier4/autoware-ml",
        external: true,
      },
      {
        id: "pr-pooling-gather",
        kind: "pr",
        title: "perf(ptv3): gather the points before the pooling projection",
        summary:
          "22–23% faster PTv3 pooling kernels on DRIVE Thor with 1.08 ms lower encoder latency at max input, by gathering points before the row-wise projection and halving copied values.",
        summaryEmphasis: [
          "22–23% faster PTv3 pooling kernels on DRIVE Thor",
          "1.08 ms lower encoder latency at max input",
        ],
        link: "https://github.com/tier4/autoware-ml/pull/288",
        date: "18 Nov 2026",
        repo: "tier4/autoware-ml",
        external: true,
      },
      {
        id: "pr-cuda-blackboard-async",
        kind: "pr",
        title:
          "fix(cuda_blackboard): cache negotiation state and publish from a worker thread",
        summary:
          "Cached negotiation state and a single-slot async publisher move PTv3 cloud publishes off the inference callback. On top of the buffer changes, postprocess drops 4.0 ms to 0.9 ms and system end-to-end latency 213 ms to 207 ms.",
        summaryEmphasis: [
          "postprocess drops 4.0 ms to 0.9 ms and system end-to-end latency 213 ms to 207 ms",
        ],
        link: "https://github.com/autowarefoundation/cuda_blackboard/pull/29",
        date: "27 Oct 2026",
        repo: "autowarefoundation/cuda_blackboard",
        external: true,
      },
    ],
    expands: [
      {
        label: "Projects",
        entries: [
          {
            id: "flash-head-repo",
            kind: "software",
            title: "embedl/flash-head",
            summary:
              "Up to 2× model-level inference speedup from a training-free replacement for the language-model head. Integrates through vLLM's plugin entry point.",
            link: "https://github.com/embedl/flash-head",
            date: "Open source",
            keywords: [
              "FlashHead",
              "vLLM plugin",
              "LLM inference",
              "language model head",
              "open source",
            ],
          },
          {
            id: "edge-inference-benchmarks",
            kind: "software",
            title: "embedl/Edge-Inference-Benchmarks",
            summary:
              "An interactive Hugging Face Space for comparing edge inference across model sizes, precisions, and batch configurations on NVIDIA AGX Orin.",
            link: "https://huggingface.co/spaces/embedl/Edge-Inference-Benchmarks",
            date: "Benchmark",
            external: true,
          },
          {
            id: "huggingface-slack-app",
            kind: "software",
            title: "JonnaMat/huggingface-slack-app",
            summary:
              "A Slack bot that brings Hugging Face model, dataset, and Space releases into a team channel with configurable alerts.",
            link: "https://github.com/JonnaMat/huggingface-slack-app",
            date: "Open source",
            keywords: [
              "Hugging Face Slack bot",
              "Slack integration",
              "Hugging Face notifications",
              "open source",
            ],
          },
          {
            id: "magic-machine",
            kind: "software",
            title: "JonnaMat/magic-machine",
            summary:
              "An autonomous hypothesis, experiment, and verification loop for deep-learning optimization, with provenance and noise checks on the evidence rather than raw experiment scripts.",
            link: "https://github.com/JonnaMat/magic-machine",
            date: "Open source",
            external: true,
          },
        ],
      },
      {
        label: "More contributions",
        entries: [
          {
            id: "pr-cpe-bias-fold",
            kind: "pr",
            title: "perf(ptv3): fold the cpe conv bias into the linear layer on export",
            summary:
              "10 fewer TensorRT bias-add kernels and 154 → 144 engine layers on Thor, saving 0.60 ms at max input with no checkpoint change.",
            summaryEmphasis: ["saving 0.60 ms at max input"],
            link: "https://github.com/tier4/autoware-ml/pull/293",
            date: "18 Nov 2026",
            repo: "tier4/autoware-ml",
            external: true,
          },
          {
            id: "pr-gather-qkv",
            kind: "pr",
            title: "perf(ptv3): gather the points before the qkv projection",
            summary:
              "Up to 10% faster PTv3 attention kernels by gathering points before the QKV projection, removing the q/k/v split kernel in the TensorRT engine.",
            summaryEmphasis: ["Up to 10% faster PTv3 attention kernels"],
            link: "https://github.com/tier4/autoware-ml/pull/295",
            date: "18 Nov 2026",
            repo: "tier4/autoware-ml",
            external: true,
          },
          {
            id: "pr-spconv-onnx",
            kind: "pr",
            title: "fix(spconv): set ONNX node attributes explicitly",
            summary:
              "Removes TensorRT ONNX import warnings by setting spconv plugin attributes explicitly, with no behavior change.",
            link: "https://github.com/tier4/autoware-ml/pull/276",
            date: "18 Nov 2026",
            repo: "tier4/autoware-ml",
            external: true,
          },
          {
            id: "review-deploy-dynamic-inputs",
            kind: "pr",
            title: "review: collect dynamic TensorRT inputs in the profile loop",
            summary:
              "Flagged a second walk over the network inputs when checking TensorRT profiles. The review led to collecting dynamic inputs in the existing loop and removing the duplicate helper.",
            link: "https://github.com/tier4/autoware-ml/pull/258#discussion_r4560848579",
            date: "13 Nov 2026",
            repo: "tier4/autoware-ml",
            external: true,
          },
          {
            id: "pr-export-inputs",
            kind: "pr",
            title: "perf(ptv3): reproducible export inputs and measured pooling density",
            summary:
              "Fixed-voxel synthetic ONNX inputs plus 1,258-frame neighbor-density measurements, p99 7.81 → 10.90, make TensorRT benchmarks repeatable without a dataset or checkpoint.",
            link: "https://github.com/tier4/autoware-ml/pull/206",
            date: "11 Nov 2026",
            repo: "tier4/autoware-ml",
            external: true,
          },
          {
            id: "review-resnet-strict-weights",
            kind: "pr",
            title: "review: reject missing keys when loading torchvision weights",
            summary:
              "Flagged strict=False in the ResNet weight loader, where missing stage keys could pass silently. The review led to a strict load that names missing and unexpected keys with the source.",
            link: "https://github.com/tier4/autoware-ml/pull/190#discussion_r4419718321",
            date: "30 Oct 2026",
            repo: "tier4/autoware-ml",
            external: true,
          },
          {
            id: "pr-decoder-key-encoding",
            kind: "pr",
            title: "perf(ptv3): freeze the decoder key positional encoding at export",
            summary:
              "2–3% faster DET3D head, 8.20 → 8.04 ms at 178k voxels on RTX 4000, by baking fixed BEV key encodings into an export-time initializer with bit-identical heatmap and query outputs.",
            summaryEmphasis: [
              "2–3% faster DET3D head",
              "8.20 → 8.04 ms at 178k voxels on RTX 4000",
            ],
            link: "https://github.com/tier4/autoware-ml/pull/163",
            date: "20 Oct 2026",
            repo: "tier4/autoware-ml",
            external: true,
          },
          {
            id: "pr-ptv3-output-buffers",
            kind: "pr",
            title:
              "perf(autoware_ptv3): allocate the output capacity buffers once",
            summary:
              "Reuses PTv3 segmentation buffers and publishes count-sized messages. Postprocess drops 4.9 ms to 4.3 to 4.4 ms, per-frame allocation 0.76 ms to 0 ms, with bit-identical outputs.",
            summaryEmphasis: [
              "Postprocess drops 4.9 ms to 4.3 to 4.4 ms",
              "per-frame allocation 0.76 ms to 0 ms",
            ],
            link: "https://github.com/autowarefoundation/autoware_universe/pull/13504",
            date: "19 Oct 2026",
            repo: "autowarefoundation/autoware_universe",
            external: true,
          },
          {
            id: "pr-ptv3-preprocess-clears",
            kind: "pr",
            title: "perf(autoware_ptv3): drop the capacity-sized clears in preProcess",
            summary:
              "Removes eight capacity-sized CUDA clears from PTv3 preprocess. Mean preprocess time drops 4.4 ms to 2.9 ms and p50 3.4 ms to 2.0 ms, with bit-identical outputs.",
            summaryEmphasis: [
              "Mean preprocess time drops 4.4 ms to 2.9 ms",
              "p50 3.4 ms to 2.0 ms",
            ],
            link: "https://github.com/autowarefoundation/autoware_universe/pull/13502",
            date: "19 Oct 2026",
            repo: "autowarefoundation/autoware_universe",
            external: true,
          },
          {
            id: "review-flashhead-unbalanced",
            kind: "pr",
            title: "review: keep the fallback path for unbalanced clusters",
            summary:
              "Flagged that the fused Triton path assumed perfectly divisible vocab sizes while unbalanced clusters were still supported. The review led to explicit validation and a clear fallback decision instead of silent padding.",
            link: "https://github.com/embedl/flash-head/pull/3#discussion_r3161750739",
            date: "29 Apr 2026",
            repo: "embedl/flash-head",
            external: true,
          },
        ],
      },
    ],
  },
  {
    id: "recognition",
    title: "Talks & recognition",
    navLabel: "Recognition",
    entries: [
      {
        id: "nato-edge-genai-2025",
        kind: "talk",
        title:
          "Deploying Generative AI on Military Edge Devices: Overcoming Challenges in Performance, Security, and Efficiency",
        summary:
          "NATO IST-HFM-225, Wachtberg: deploying generative AI on constrained military edge devices. Covers SoC evaluation and compression with quantization, pruning, and knowledge distillation for real-time, secure use.",
        link: "https://www.sto.nato.int/document/deploying-generative-ai-on-military-edge-devices-overcoming-challenges-in-performance-security-and-efficiency-presentation",
        date: "2025",
        external: true,
        keywords: [
          "NATO STO",
          "IST-HFM-225",
          "military edge AI",
          "generative AI deployment",
          "model compression",
          "quantization",
          "pruning",
          "knowledge distillation",
        ],
      },
      {
        id: "wmf-size-performance-paradox-2025",
        kind: "talk",
        title:
          "The Size-Performance Paradox: When Tiny Models Fall Short in Edge Optimization",
        summary:
          "We Make Future 2025, Bologna: why smaller edge models do not always run faster. Shows how hardware-aware compression balances model size with latency, energy use, and real-time reliability.",
        link: "https://www.wemakefuture.it/i/681cabed81dbbfaced513cab/",
        date: "2025",
        external: true,
        keywords: [
          "We Make Future 2025",
          "WMF",
          "edge AI",
          "model compression",
          "hardware-aware optimization",
          "latency",
          "energy efficiency",
        ],
      },
      {
        id: "gaia-2025",
        kind: "talk",
        title:
          "Deploying Generative AI: Overcoming Challenges in Performance, Security, and Efficiency",
        summary:
          "GAIA 2025: practical barriers to deploying generative models, from inference performance to security constraints.",
        link: "https://www.youtube.com/watch?v=8ZbgHLie4rI",
        date: "2025",
        external: true,
        keywords: [
          "GAIA 2025",
          "generative AI deployment",
          "AI security",
          "inference performance",
          "AI talk",
        ],
      },
      {
        id: "edgeai-2025",
        kind: "talk",
        title: "The Optimization Trap in EdgeAI",
        summary:
          "EdgeAI Foundation 2025: common failure modes in edge model optimization, and how to avoid speedups that do not survive deployment.",
        link: "https://www.youtube.com/watch?v=_gXU6T6DrWo",
        date: "2025",
        external: true,
        keywords: [
          "EdgeAI Foundation",
          "edge AI optimization",
          "model deployment",
          "AI talk",
        ],
      },
      {
        id: "nyteknik-rising-star",
        kind: "award",
        title: "Grand Prize for Engineering: Rising Star",
        summary:
          "Ny Teknik, 2024. Awarded for contributions to AI engineering and for serving as a role model in a male-dominated field.",
        link: "https://www.nyteknik.se/ingenjorsdagen/ais-storsta-flaskhals-och-hur-tekniken-kan-losa-den/4347835",
        date: "2024",
        keywords: [
          "Ny Teknik Rising Star",
          "engineering award",
          "AI engineering",
          "women in technology",
        ],
      },
      {
        id: "tinyml-2023",
        kind: "talk",
        title:
          "Sensitivity Analysis of Hyperparameters in Deep Neural-Network Pruning",
        summary:
          "tinyML EMEA 2023: how structured pruning affects the learning-rate and weight-decay landscape, and what that means for tuning compressed models.",
        link: "https://www.youtube.com/watch?v=-dn0UR7iUyc",
        date: "2023",
        external: true,
        keywords: [
          "tinyML",
          "hyperparameter sensitivity",
          "neural network pruning",
          "edge machine learning",
          "AI talk",
        ],
      },
    ],
  },
];

export const allEntries = sections.flatMap((section) => [
  ...section.entries,
  ...(section.expands ?? []).flatMap((group) => group.entries),
]);

/** Entries that open a local detail page instead of linking out. */
export const routableEntries = allEntries.filter((entry) => !entry.external);

/**
 * Readable path segment for a detail page. Local cards use their markdown
 * slug; cards whose content was registered by URL use their stable id.
 */
export function cardSlug(entry: Entry): string {
  return entry.link.includes("://") ? entry.id : entry.link;
}

export function findEntryByCardSlug(slug: string): Entry | undefined {
  return routableEntries.find(
    (entry) => cardSlug(entry) === slug || entry.id === slug,
  );
}

/** Section that owns an entry, including entries inside expanders. */
export function sectionForEntry(entry: Entry): Section | undefined {
  return sections.find(
    (section) =>
      section.entries.some((candidate) => candidate.id === entry.id) ||
      (section.expands ?? []).some((group) =>
        group.entries.some((candidate) => candidate.id === entry.id),
      ),
  );
}
