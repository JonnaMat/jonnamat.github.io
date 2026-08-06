import crossEntropyLossImg from '../assets/cross-entropy-loss.png';
import pi05RobotImg from '../assets/pi05-robot.jpg';
import alpamayo2DenoisingImg from '../assets/alpamayo2-denoising.gif';

export interface CardData {
  id: string;
  x: number;
  y: number;
  zIndex: number;
  title: string;
  description: string;
  type: "article" | "demo";
  link: string;
  cardType?:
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
  image?: string;
  imageAlt?: string;
  video?: string;
}

export interface Viewport {
  offsetX: number;
  offsetY: number;
  scale: number;
}

export interface CanvasState {
  cards: CardData[];
  viewport: Viewport;
  maxZIndex: number;
  draggedCardId: string | null;
}

export const DEFAULT_CARDS: CardData[] = [
  // FlashHead
  {
    id: "c10",
    x: 101,
    y: 337,
    zIndex: 1,
    title: "FlashHead: Accelerating Language Model Inference",
    description:
      "Post-training replacement for the dense classification head that reframes token prediction as retrieval. Up to 4.85× speedup without retraining.",
    type: "article",
    link: "https://huggingface.co/blog/JonnaMat/flashhead",
  },
  {
    id: "flashhead-dd",
    x: 394,
    y: 346,
    zIndex: 1,
    title: "FlashHead: Research Notes",
    description:
      "Why the head is a bottleneck, what broke during development, and the trade-offs we hit.",
    type: "article",
    link: "flashhead-deep-dive",
    cardType: "deep-dive",
  },
  {
    id: "c12",
    x: 414,
    y: 110,
    zIndex: 1,
    title: "flash-head",
    description: "vLLM plugin • embedl/flash-head",
    type: "article",
    link: "https://github.com/embedl/flash-head",
    cardType: "github",
  },
  {
    id: "c13",
    x: 191,
    y: 218,
    zIndex: 1,
    title:
      "FlashHead: Efficient Drop-In Replacement for the Classification Head",
    description: "arXiv:2603.14591 • cs.LG",
    type: "article",
    link: "https://arxiv.org/abs/2603.14591",
    cardType: "arxiv",
  },
  // Master Thesis
  {
    id: "c19",
    x: 1118,
    y: 1166,
    zIndex: 1,
    title:
      "The Impact of Deep Neural Network Pruning on the Hyperparameter Performance Space",
    description: "Master's thesis • Chalmers & University of Gothenburg",
    type: "article",
    link: "https://hdl.handle.net/2077/78958",
    cardType: "paper",
  },
  {
    id: "c18",
    x: 1377,
    y: 1052,
    zIndex: 1,
    title: "Talk @ tinyML EMEA 2023",
    description:
      "Sensitivity Analysis of Hyperparameters in Deep Neural-Network Pruning",
    type: "demo",
    link: "https://www.youtube.com/watch?v=-dn0UR7iUyc",
    cardType: "youtube",
  },
  // Engineering
  {
    id: "c9",
    x: 1656,
    y: 778,
    zIndex: 1,
    title: "How to Build a vLLM Plugin",
    description:
      "Guide to vLLM's general_plugins entry point, covering architecture registration, monkey-patching, and FlashHead examples.",
    type: "article",
    link: "https://huggingface.co/blog/JonnaMat/how-to-vllm-plugin",
  },
  {
    id: "c17",
    x: 1833,
    y: 886,
    zIndex: 1,
    title: "huggingface-slack-app",
    description: "Slack bot tracking HF releases & updates",
    type: "article",
    link: "https://github.com/JonnaMat/huggingface-slack-app",
    cardType: "github",
  },
  // Case Studies
  {
    id: "c15",
    x: 1365,
    y: -340,
    zIndex: 1,
    title: "Talk @ EdgeAI Foundation 2025",
    description: "The Optimization Trap in EdgeAI",
    type: "demo",
    link: "https://www.youtube.com/watch?v=_gXU6T6DrWo",
    cardType: "youtube",
  },
  {
    id: "c11",
    x: 2011,
    y: 189,
    zIndex: 1,
    title: "Cosmos-Reason2: On-Device Inference Report",
    description:
      "Benchmark report for optimizing Cosmos-Reason2 on Jetson Orin Nano. From OOM to running with near-zero accuracy loss using mixed-precision quantization.",
    type: "article",
    link: "https://huggingface.co/blog/JonnaMat/cosmos-reason2-report",
  },
  {
    id: "c21",
    x: 1456,
    y: -80,
    zIndex: 1,
    title:
      "Optimizing Vision Transformers for Peak Performance on NVIDIA Jetson AGX Orin",
    description:
      "Embedl case study on Jetson AGX Orin optimization for Vision Transformers.",
    type: "article",
    link: "https://www.embedl.com/optimizing-vision-transformers-for-peak-performance-on-nvidia-jetson-agx-orinvidia-jetson-agx-orin",
    cardType: "case-study",
  },
  {
    id: "c23",
    x: 1727,
    y: -276,
    zIndex: 1,
    title: "Semantic Segmentation in Real-Time on TI's TDA4VM",
    description:
      "Adapting LRASPP for TIDL and applying latency-aware pruning for a 3× speedup on TDA4VM.",
    type: "article",
    link: "https://www.embedl.com/semantic-segmentation-in-real-time-on-tis-tda4vm",
    cardType: "case-study",
  },
  {
    id: "c22",
    x: 1262,
    y: -5,
    zIndex: 2,
    title: "How to Prune Attention",
    description:
      "Research explainer on pruning attention heads, channels per head, and embedding width.",
    type: "article",
    link: "how-to-prune-attention",
    cardType: "deep-dive",
  },
  {
    id: "cross-entropy-loss",
    x: 696,
    y: 1510,
    zIndex: 1,
    title: "Cross-Entropy Loss",
    description:
      "Understanding the core loss function for classification - how wrong are my predictions compared to the ground truth?",
    type: "article",
    image: crossEntropyLossImg,
    imageAlt: "Cross-entropy loss visualization",
    link: "cross-entropy-loss",
    cardType: "deep-dive",
  },
  {
    id: "pi05-strix-halo",
    x: 622,
    y: 737,
    zIndex: 1,
    title: "Robot Reasoning Under 100 ms: π0.5 on AMD Strix Halo",
    description:
      "Optimizing Physical Intelligence's π0.5 vision-language-action model for the AMD Ryzen AI Embedded iGPU. Sub-100 ms reasoning, no accuracy loss.",
    type: "article",
    image: pi05RobotImg,
    imageAlt: "Robot arm controlled by π0.5 manipulating bowls on a table",
    video: "pi05/card.mp4",
    link: "pi05-strix-halo",
    cardType: "feature",
  },
  {
    id: "alpamayo-2-super",
    x: 963,
    y: 535,
    zIndex: 1,
    title: "Alpamayo 2 Super: The Expert That Didn't Grow",
    description:
      "Analysis of NVIDIA's 34B VLA model for autonomous driving: the vision-language backbone grew 4× while the action expert stayed at 2.3B. Scene understanding, not control, is the bottleneck.",
    type: "article",
    image: alpamayo2DenoisingImg,
    imageAlt: "Flow-matching denoising of driving trajectories across 10 steps",
    link: "https://hfviewer.com/blog/alpamayo-2-super",
  },
  {
    id: "c16",
    x: 1022,
    y: -115,
    zIndex: 1,
    title: "Talk @ GAIA 2025",
    description:
      "Deploying Generative AI: Overcoming Challenges in Performance, Security, and Efficiency",
    type: "demo",
    link: "https://www.youtube.com/watch?v=8ZbgHLie4rI",
    cardType: "youtube",
  },
  // Research
  {
    id: "c14",
    x: 1762,
    y: 444,
    zIndex: 1,
    title: "Edge Inference Benchmarks",
    description: "Edge Inference Benchmarks for Qwen3.5 on NVIDIA AGX Orin",
    type: "demo",
    link: "https://huggingface.co/spaces/embedl/Edge-Inference-Benchmarks",
    cardType: "space",
  },
  {
    id: "c20",
    x: 100,
    y: 860,
    zIndex: 1,
    title: "Grand Prize for Engineering - Rising Star",
    description: "Ny Teknik · Nov 2024",
    type: "article",
    link: "https://www.nyteknik.se/ingenjorsdagen/ais-storsta-flaskhals-och-hur-tekniken-kan-losa-den/4347835",
    cardType: "award",
  },
];

export const DEFAULT_VIEWPORT: Viewport = {
  offsetX: 0,
  offsetY: 0,
  scale: 1,
};

export const MAX_Z_INDEX = 1000;
