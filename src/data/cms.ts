export interface WorksItem {
  id: string
  slug: string
  title: string
  category: string
  date: string
  overview: string
  description: string
  services: string
  role: string
  stack: string[]
  thumbnail: string | null
  image02: string | null
  image03: string | null
  image04: string | null
  image05: string | null
  image06: string | null
  image07: string | null
  github: string
  heroImage?: string
  walkthrough?: { image: string; title: string; caption: string }[]
  nextProject: string
}

export interface ArchiveItem {
  id: string
  slug: string
  title: string
  image: string
  align: "Left" | "Right" | "Center Left" | "Center Right"
}

export const worksItems: WorksItem[] = [
  {
    id: "fluxllm",
    slug: "fluxllm",
    title: "FluxLLM — AI Gateway",
    category: "AI Infrastructure",
    date: "2025",
    overview:
      "A self-hosted LLM gateway unifying Groq, Gemini, Ollama, and vLLM behind one OpenAI-compatible API.",
    description:
      "<p>FluxLLM puts every model provider behind a single OpenAI-compatible endpoint. Adaptive EMA routing scores models on live cost and latency, while per-provider circuit breakers with automatic fallback and SHA-256 response caching keep it resilient and cheap.</p>",
    services: "<p>FastAPI · PostgreSQL<br/>Redis · Docker<br/>vLLM · React</p>",
    role: "<p>Design &amp; Engineering</p>",
    stack: ["python", "fastapi", "postgresql", "redis", "docker", "react"],
    thumbnail: "/fluxllm/hero.png",
    image02: null,
    image03: null,
    image04: null,
    image05: null,
    image06: null,
    image07: null,
    github: "https://github.com/Gaurang1904/Ai-Gateway",
    heroImage: "/fluxllm/hero.png",
    walkthrough: [
      {
        image: "/fluxllm/api-keys.png",
        title: "Create & manage keys",
        caption:
          "Issue API keys per workspace, each with an optional credit limit, and track status, last-used, and creation date at a glance.",
      },
      {
        image: "/fluxllm/create-key.png",
        title: "Name it & set a budget",
        caption:
          "Name a key and set an optional credit limit; on creation the key is shown once, then stored only as a hash — never displayed again.",
      },
      {
        image: "/fluxllm/key-detail.png",
        title: "Usage, spend & budgets",
        caption:
          "Per-key usage and spend over time, metadata, and configurable budget caps to keep costs under control.",
      },
      {
        image: "/fluxllm/rankings.png",
        title: "Live model rankings",
        caption:
          "See which models win on real usage and price, grouped by capability — reasoning, coding, and long-context.",
      },
    ],
    nextProject: "/work-memory",
  },
  {
    id: "work-memory",
    slug: "work-memory",
    title: "Work Memory System",
    category: "Agentic RAG",
    date: "2025",
    overview:
      "A LangGraph agent that routes across structured and unstructured data, returning cited answers — or an honest \"no evidence found\" instead of hallucinating.",
    description:
      "<p>A LangGraph agent with tool-based routing across structured and unstructured data — deterministic SQL lookups for facts, and pgvector embedding search over chunked PDF documents. It returns grounded, cited answers and honest \"no evidence found\" responses instead of hallucinations.</p>",
    services: "<p>Python · FastAPI<br/>LangGraph · pgvector<br/>Gemini</p>",
    role: "<p>Design &amp; Engineering</p>",
    stack: ["python", "fastapi", "postgresql", "langchain"],
    thumbnail: "/work-memory/diagram.svg",
    heroImage: "/work-memory/diagram.svg",
    image02: null,
    image03: null,
    image04: null,
    image05: null,
    image06: null,
    image07: null,
    github: "https://github.com/Gaurang1904/my-work-memory",
    nextProject: "/crypto-volatility-forecasting",
  },
  {
    id: "crypto-volatility-forecasting",
    slug: "crypto-volatility-forecasting",
    title: "Crypto Volatility Forecasting",
    category: "ML / Forecasting",
    date: "2025",
    overview:
      "An end-to-end pipeline forecasting calibrated 1–7 day crypto price intervals, validated with leakage checks and expanding-window backtesting.",
    description:
      "<p>A forecasting pipeline with leakage-free feature engineering that generates calibrated 1–7 day price intervals using LightGBM, XGBoost, LSTM, and DLinear models. Validated with leakage checks, held-out quantile calibration, and expanding-window backtesting across 1,445 out-of-sample forecast origins — achieving 79–80% empirical coverage against an 80% nominal target.</p>",
    services: "<p>Python · PyTorch<br/>LightGBM · XGBoost<br/>LSTM · DLinear</p>",
    role: "<p>Design &amp; Engineering</p>",
    stack: ["python", "pytorch", "pandas", "numpy"],
    thumbnail: "/crypto/forecast-btc.png",
    heroImage: "/crypto/forecast-btc.png",
    image02: null,
    image03: null,
    image04: null,
    image05: null,
    image06: null,
    image07: null,
    github: "https://github.com/Gaurang1904/Cryptocurrency-Price-Forecasting",
    walkthrough: [
      {
        image: "/crypto/coverage.png",
        title: "Honestly calibrated",
        caption:
          "Across 1,445 out-of-sample forecast origins, the 80% intervals land at 79–80% empirical coverage per horizon — calibrated, not overconfident.",
      },
      {
        image: "/crypto/pinball.png",
        title: "Model bake-off",
        caption:
          "Pinball (quantile) loss ranks LightGBM, XGBoost, LSTM and DLinear head-to-head on held-out data, so the best model wins on evidence.",
      },
      {
        image: "/crypto/performance-asset.png",
        title: "Per-asset breakdown",
        caption:
          "Accuracy is split out by coin — BTC, ETH, SOL and more — so no single asset can hide a weak spot behind an average.",
      },
      {
        image: "/crypto/volatility.png",
        title: "Volatility fit",
        caption:
          "Predicted vs. realized volatility — the signal the interval widths are built on — tracked across the backtest window.",
      },
    ],
    nextProject: "/king-of-the-pot",
  },
  {
    id: "king-of-the-pot",
    slug: "king-of-the-pot",
    title: "King of the Pot",
    category: "On-chain Game",
    date: "2025",
    overview:
      "An on-chain PvP jackpot game on Base where the last player to overtake the pot wins.",
    description:
      "<p>Players overtake a USDC pot to remain the last \"King\" when the timer expires. A single-contract room system — ReentrancyGuard, CEI pattern, full test coverage — is paired with a Viem event indexer feeding Redis/Postgres and real-time WebSocket updates.</p>",
    services: "<p>Solidity · Foundry<br/>Viem · Base<br/>Redis · Socket.io</p>",
    role: "<p>Smart Contracts &amp; Backend</p>",
    stack: ["solidity", "ethereum", "redis", "postgresql"],
    thumbnail: "/king-of-the-pot/diagram.svg",
    heroImage: "/king-of-the-pot/diagram.svg",
    image02: null,
    image03: null,
    image04: null,
    image05: null,
    image06: null,
    image07: null,
    github: "https://github.com/Gaurang1904/King-Of-The-Pot",
    nextProject: "/stablecoin",
  },
  {
    id: "stablecoin",
    slug: "stablecoin",
    title: "Decentralized Stablecoin",
    category: "DeFi",
    date: "2025",
    overview:
      "An over-collateralized, USD-pegged stablecoin backed by crypto collateral.",
    description:
      "<p>A decentralized, over-collateralized stablecoin pegged to USD and backed by exogenous crypto collateral. Chainlink price feeds drive the collateralization checks, with mint/burn mechanics and a liquidation engine keeping the system solvent — built and tested end-to-end with Foundry.</p>",
    services: "<p>Solidity · Foundry<br/>Chainlink · OpenZeppelin</p>",
    role: "<p>Smart Contracts</p>",
    stack: ["solidity", "chainlink", "ethereum"],
    thumbnail: "/stablecoin/diagram.svg",
    heroImage: "/stablecoin/diagram.svg",
    image02: null,
    image03: null,
    image04: null,
    image05: null,
    image06: null,
    image07: null,
    github: "https://github.com/Gaurang1904/STABLECOIN",
    nextProject: "/fluxllm",
  },
]

export const archiveItems: ArchiveItem[] = [
  {
    id: "ri6Y98F8w",
    slug: "personal-photography",
    title: "Personal Photography",
    image:
      "https://framerusercontent.com/images/rwhjhtrncQxZBDJni2Ue47zDM.png",
    align: "Right",
  },
  {
    id: "qYlHH06St",
    slug: "puke-logo",
    title: "Puke Logo",
    image:
      "https://framerusercontent.com/images/it0kUZYjd8ViYJAHLowAx4csOEY.png",
    align: "Left",
  },
  {
    id: "NiUpagE1H",
    slug: "personal-photography03",
    title: "Personal Photography",
    image:
      "https://framerusercontent.com/images/TAP9dayZQH6bpFyDmbSsgQbPVbc.jpg",
    align: "Left",
  },
  {
    id: "JK1ivY6zu",
    slug: "renders-02-copy",
    title: "Renders 02 Copy",
    image:
      "https://framerusercontent.com/images/WpWKgwy66uh6uY0OuKSSncrq0.jpg",
    align: "Right",
  },
  {
    id: "s9lOtOJfB",
    slug: "type-exploration",
    title: "Type Exploration",
    image:
      "https://framerusercontent.com/images/OEuU07NI7FNxRfaD6RfSwe6vbc.jpg",
    align: "Left",
  },
  {
    id: "MDAYcmzjP",
    slug: "renders-01",
    title: "Renders 01",
    image:
      "https://framerusercontent.com/images/3PeEhcaMDNujnUJz86bWxo80w.jpg",
    align: "Right",
  },
  {
    id: "IZXFWfePA",
    slug: "akio",
    title: "Studio Cool 3d Rendering",
    image:
      "https://framerusercontent.com/images/lN6ni95OOxhK0IzABcCdd0s4.jpg",
    align: "Left",
  },
  {
    id: "MjSJaAG30",
    slug: "personal-photography2",
    title: "Personal Photography",
    image:
      "https://framerusercontent.com/images/PrnTkbZ3iHIVDxBqF6xIGv8FLKI.jpg",
    align: "Right",
  },
  {
    id: "i3K8rd3UZ",
    slug: "personal-explorations",
    title: "OSCAR OLSSON / DISCO VOLANTE",
    image:
      "https://framerusercontent.com/images/3PeEhcaMDNujnUJz86bWxo80w.jpg",
    align: "Left",
  },
]

export interface ExperienceItem {
  slug: string
  role: string
  company: string
  location: string
  period: string
  summary: string
  highlights: string[]
  stack: string
  logo?: string
  logoBg?: string
}

export const experiences: ExperienceItem[] = [
  {
    slug: "kgf-developers",
    role: "Software Developer",
    company: "KGF Developers",
    location: "Delhi, India",
    period: "Aug 2026 — Present",
    logo: "/kgf-logo.webp",
    logoBg: "#fff",
    summary:
      "Building and running Dealdesk, a multi-tenant B2B sales CRM for Indian SMBs — live in production with a paying customer — as solo founder-developer.",
    highlights: [
      "Built and launched Dealdesk, a multi-tenant B2B sales CRM for Indian SMBs, as solo founder-developer — now live in production with a paying customer (a real-estate plot developer), with the product shaped directly around sales users' pipeline workflow.",
      "Built AI-assisted CSV/Excel imports that map messy client spreadsheets onto the CRM schema, and integrated Meta Lead Ads for automatic lead ingestion with rule-based routing to sales reps.",
      "Designed, built, and deployed the company website end to end, including on-page SEO.",
    ],
    stack: "TypeScript · Next.js · React · PostgreSQL (RLS) · REST APIs",
  },
  {
    slug: "tychi-labs",
    role: "AI/ML Engineer",
    company: "Tychi Labs",
    location: "Remote",
    period: "Apr 2025 — Present",
    logo: "/tychi-logo.png",
    summary:
      "Building LLM risk-screening, agentic tooling, and multi-chain execution infrastructure that lets AI agents transact safely on-chain.",
    highlights: [
      "Built a Python LLM risk-screening service for a prediction-market platform that automates submission triage — classifying by domain, verifying creator legitimacy, auto-rejecting invalid or manipulative markets, and escalating borderline cases to human review.",
      "Engineered the access-control and signing layer of an MCP-native tool-calling gateway (AEI) that lets AI agents execute transactions across 10+ EVM and non-EVM chains, using least-privilege, per-agent scoped keys and non-custodial signing so agents never hold user private keys.",
      "Developed a Python market analysis engine that ingests crypto time-series data, computes technical indicators (RSI, MACD, Bollinger Bands), and generates structured signals and risk assessments.",
    ],
    stack: "Python · LangGraph · MCP · FastAPI · PyTorch · EVM",
  },
]

export interface PlaygroundItem {
  title: string
  oneLiner: string
  tags: string
  href: string
}

export const githubProfile = "https://github.com/Gaurang1904"

export const playgroundProjects: PlaygroundItem[] = [
  {
    title: "Gesture Control",
    oneLiner: "Control your screen with real-time hand gestures.",
    tags: "Computer Vision · OpenCV",
    href: "https://github.com/Gaurang1904/gesture-control",
  },
  {
    title: "Earthquake Prediction",
    oneLiner: "Forecasting earthquake magnitude from seismic data with ML.",
    tags: "Machine Learning · Python",
    href: "https://github.com/Gaurang1904/Earhthquake-Prediction",
  },
  {
    title: "Amazon Recommendation",
    oneLiner: "Surfaces the products a shopper is most likely to buy.",
    tags: "Recommender Systems · ML",
    href: "https://github.com/Gaurang1904/amazon_product_recommendation",
  },
  {
    title: "Drowsiness Detection",
    oneLiner: "Spots driver drowsiness from live eye & face tracking.",
    tags: "Computer Vision · OpenCV",
    href: "https://github.com/Gaurang1904/drowsiness-detection",
  },
  {
    title: "Fund Me",
    oneLiner: "A crowdfunding smart contract funded via live price feeds.",
    tags: "Solidity · Foundry · Chainlink",
    href: "https://github.com/Gaurang1904/Fund-Me",
  },
  {
    title: "Lucky7",
    oneLiner: "An on-chain Lucky 7 number-betting game.",
    tags: "Smart Contract · Solidity",
    href: "https://github.com/Gaurang1904/Lucky7",
  },
  {
    title: "Expense Tracker",
    oneLiner: "Log, categorize, and visualize your spending.",
    tags: "App · Full-Stack",
    href: "https://github.com/Gaurang1904/ExpenseTracker",
  },
]

export const selectedWorks = [
  {
    title: "FluxLLM — AI Gateway",
    tags: "LLM Infra · FastAPI · vLLM",
    link: "/fluxllm",
    thumbnail: "/fluxllm/hero.png",
  },
  {
    title: "Work Memory System",
    tags: "Agentic RAG · LangGraph · pgvector",
    link: "/work-memory",
    thumbnail: "/work-memory/diagram.svg",
  },
  {
    title: "Crypto Volatility Forecasting",
    tags: "ML · PyTorch · Time-Series",
    link: "/crypto-volatility-forecasting",
    thumbnail: "/crypto/forecast-btc.png",
  },
  {
    title: "King of the Pot",
    tags: "On-chain Game · Solidity · Base",
    link: "/king-of-the-pot",
    thumbnail: "/king-of-the-pot/diagram.svg",
  },
  {
    title: "Decentralized Stablecoin",
    tags: "DeFi · Foundry · Chainlink",
    link: "/stablecoin",
    thumbnail: "/stablecoin/diagram.svg",
  },
]
