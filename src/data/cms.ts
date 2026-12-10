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
  /** Show the walkthrough as "Results": charts with findings, not app screenshots. */
  results?: boolean
  /** Case-study sections shown on the project page; Overview uses `description`. */
  story?: { challenge: string; did: string[]; decisions: string[]; impact: string[] }
  live?: string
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
    id: "dealdesk",
    slug: "dealdesk",
    title: "Dealdesk — Sales CRM",
    category: "B2B SaaS · Used at KGF Developers",
    date: "2026",
    overview:
      "A multi-tenant sales CRM for Indian SMBs: leads from Facebook, Instagram and the web land in one place, and every sale is tracked to the last EMI.",
    description:
      "<p>I built Dealdesk end to end as a solo developer, and KGF Developers' sales team uses it in-house to run its plot sales. Meta Lead Ads and website forms flow straight in as contacts with rule-based routing to reps, AI-assisted imports map messy client spreadsheets onto the CRM schema, and an inventory model holds a plot the moment it's reserved so it can never be double-booked. Booking amounts, EMIs and numbered receipts are first-class, with Postgres row-level security walling off each company's data.</p>",
    services: "<p>Next.js 16 (Server Actions, Route Handlers) · Node.js 24 · TypeScript<br/>PostgreSQL 16 (RLS) · Drizzle ORM · postgres.js<br/>Docker · Zod · Meta Graph API</p>",
    role: "<p>Solo developer</p>",
    stack: ["nextjs:Next.js 16", "nodejs:Node.js 24", "typescript", "postgresql:PostgreSQL 16", "drizzle", "postgresjs", "docker", "zod", "meta"],
    thumbnail: "/dealdesk/hero.webp",
    image02: null,
    image03: null,
    image04: null,
    image05: null,
    image06: null,
    image07: null,
    github: "",
    heroImage: "/dealdesk/hero.webp",
    walkthrough: [
      {
        image: "/dealdesk/features.webp",
        title: "From enquiry to EMI",
        caption:
          "Lead ads arrive in seconds with duplicates skipped and an owner assigned, deals move across a pipeline board, plots can't be double-booked, and every EMI is tracked.",
      },
      {
        image: "/dealdesk/app-pipeline.webp",
        title: "The pipeline board",
        caption:
          "Every deal on one board, with its value, source and how long it has sat in a stage. Open value and a probability-weighted forecast sit up top, and calls, WhatsApp and email are one tap away.",
      },
      {
        image: "/dealdesk/app-inventory.webp",
        title: "Inventory that can't double-book",
        caption:
          "Each plot shows its size, facing and price. Reserving it on a deal puts it On hold, the first payment makes it Booked, and a won deal marks it Sold, all automatically.",
      },
      {
        image: "/dealdesk/app-payments.webp",
        title: "Collections at a glance",
        caption:
          "What came in this month, what's overdue and what's due next, down to each instalment, with a numbered receipt for every payment.",
      },
      {
        image: "/dealdesk/value.webp",
        title: "Built for how India sells",
        caption:
          "Lakhs and crores, amounts in words, booking amounts and EMIs, one-tap WhatsApp, and a numbered receipt for every payment.",
      },
      {
        image: "/dealdesk/emi.webp",
        title: "Money and data you can trust",
        caption:
          "Payments tracked against each booking, reports on which ads bring buyers, and walled-off, role-based data where mistakes are voided, never silently edited.",
      },
      {
        image: "/dealdesk/process.webp",
        title: "Live in five steps",
        caption:
          "Create a workspace, bring in leads from Facebook, a form or Excel, add your inventory, follow up, and collect every payment.",
      },
    ],
    story: {
      challenge:
        "Real-estate developers in India sell plots through Facebook ads, brokers and walk-ins, then track everything in Excel and WhatsApp. Leads went cold before anyone called, the same plot could be promised to two buyers, and nobody had a clear view of which EMIs were overdue.",
      did: [
        "Built Dealdesk solo across the stack: data model, API, interface, CI and deployment.",
        "Piped Meta Lead Ads and website forms straight into the CRM, with duplicates skipped and rule-based routing to the right sales rep.",
        "Built AI-assisted CSV/Excel imports that map messy client spreadsheets onto the CRM schema.",
        "Modelled inventory, booking amounts, EMI plans and numbered receipts as first-class parts of a deal.",
      ],
      decisions: [
        "Multi-tenant from day one, with Postgres row-level security walling off each company's data at the database, not just in app code.",
        "A plot goes On hold the moment it's reserved and Booked with the first payment, so double-booking is impossible rather than merely discouraged.",
        "Payments are never edited or deleted: a wrong entry is voided by an owner or admin, keeping an honest audit trail.",
        "Built for how India sells: lakhs and crores, amounts in words on receipts, one-tap WhatsApp and phone calls.",
      ],
      impact: [
        "Used in-house by KGF Developers' sales team to run its plot sales.",
        "The product was shaped directly around their sales team's day-to-day pipeline workflow.",
      ],
    },
    nextProject: "/fluxllm",
  },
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
    story: {
      challenge:
        "Every LLM provider has its own API, pricing, rate limits and outages. Apps that call them directly end up hard-wired to one vendor, overpaying for repeat requests, and going down whenever that provider does.",
      did: [
        "Built a self-hosted gateway that puts Groq, Gemini, Ollama and vLLM behind one OpenAI-compatible API.",
        "Added API keys with per-key budgets, plus a dashboard for usage, spend and live model rankings.",
        "Shipped it with FastAPI, PostgreSQL, Redis and Docker, with a React front end.",
      ],
      decisions: [
        "OpenAI-compatible endpoint, so existing apps switch over by changing one base URL.",
        "Adaptive EMA routing that scores models on live cost and latency instead of a fixed priority list.",
        "Per-provider circuit breakers with automatic fallback, so one provider failing doesn't take requests down.",
        "SHA-256 response caching to serve identical requests without paying for them twice.",
      ],
      impact: [
        "One integration point for four providers, open-source models included.",
        "Requests keep flowing through provider outages, and repeat prompts cost nothing.",
      ],
    },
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
    story: {
      challenge:
        "Work knowledge lives in two very different places: structured records and long PDF documents. Plain RAG treats both as text, guesses at facts, and answers confidently even when the evidence isn't there.",
      did: [
        "Built a LangGraph agent that routes each question to the right tool.",
        "Used deterministic SQL lookups for facts and pgvector embedding search over chunked PDFs for everything else.",
        "Served it through FastAPI, with Gemini as the model.",
      ],
      decisions: [
        "Tool-based routing instead of embedding everything: exact questions get exact SQL answers.",
        "Every answer cites its sources, so it can be checked.",
        "When nothing supports an answer, it says \"no evidence found\" instead of making one up.",
      ],
      impact: [
        "Grounded, cited answers across both structured and unstructured data.",
        "An honest failure mode, so users can trust what it does say.",
      ],
    },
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
    thumbnail: "/crypto/hero.webp",
    heroImage: "/crypto/hero.webp",
    image02: null,
    image03: null,
    image04: null,
    image05: null,
    image06: null,
    image07: null,
    github: "https://github.com/Gaurang1904/Cryptocurrency-Price-Forecasting",
    results: true,
    walkthrough: [
      {
        image: "/crypto/forecast-btc.png",
        title: "Forecasts that follow the market",
        caption:
          "On 289 BTC forecast origins from 2021 to 2026, the median forecast tracks the price through the 2021 run, the 2022 crash and the 2024–25 rally, and the 10–90% band widens on its own when the market gets choppy.",
      },
      {
        image: "/crypto/coverage.png",
        title: "Calibrated at every horizon",
        caption:
          "An 80% interval should hold the real price 80% of the time. Across 1,445 out-of-sample origins, every model lands within a few points of 80% at every horizon from 1 to 7 days, so the bands are honest, not overconfident.",
      },
      {
        image: "/crypto/pinball.png",
        title: "Deep models win, but only just",
        caption:
          "On pinball loss, LSTM is best and DLinear second, with the tree models close behind, all around 2% of price. The simple 21-day volatility baseline is worst, but not by much: most of the edge comes from careful validation, not model size.",
      },
      {
        image: "/crypto/performance-asset.png",
        title: "Some coins are harder to call",
        caption:
          "BTC is the easiest to forecast (about 1.4% of price) and SOL the hardest (about 2.6%). LSTM and DLinear do best on BTC, so the ranking isn't the same for every coin.",
      },
      {
        image: "/crypto/performance-regime.png",
        title: "Error grows with volatility",
        caption:
          "Error rises from about 1.6% in calm markets to about 2.25% in volatile ones. The 21-day baseline breaks down most in high-volatility periods, which is where the learned models earn their keep.",
      },
      {
        image: "/crypto/volatility.png",
        title: "Big spikes are still a surprise",
        caption:
          "Predicted versus realized volatility shows the limit: the models handle everyday swings but under-predict the largest spikes, while the 21-day baseline overshoots in calm stretches.",
      },
      {
        image: "/crypto/correlation.png",
        title: "Coins move together",
        caption:
          "Daily returns are strongly correlated: BTC and ETH at 0.85, SOL and XRP the most independent at about 0.55. That shared movement is why one set of features works across all five coins.",
      },
    ],
    story: {
      challenge:
        "Crypto prices are noisy, and most forecasting projects report a single number with no honest sense of uncertainty, often inflated by look-ahead leakage in the features.",
      did: [
        "Built an end-to-end pipeline that forecasts calibrated 1–7 day price intervals.",
        "Trained and compared LightGBM, XGBoost, LSTM and DLinear models.",
        "Broke results down per asset, with a volatility fit for each.",
      ],
      decisions: [
        "Predict intervals rather than point prices, since the range is what matters for risk.",
        "Leakage-free feature engineering, checked explicitly.",
        "Expanding-window backtesting and held-out quantile calibration, instead of one random train/test split.",
      ],
      impact: [
        "79–80% empirical coverage against an 80% target, across 1,445 out-of-sample forecast origins.",
        "Intervals that are honestly calibrated, not just accurate on paper.",
      ],
    },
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
    story: {
      challenge:
        "A real-money PvP game on-chain has to be safe with user funds and still feel live. The contract has to be airtight, and players need to see the pot change in real time.",
      did: [
        "Wrote the Solidity game contract on Base: players overtake a USDC pot to stay the last \"King\" when the timer runs out.",
        "Built a Viem event indexer that feeds Redis and Postgres.",
        "Pushed real-time updates to players over WebSockets.",
      ],
      decisions: [
        "A single-contract room system instead of deploying one contract per game.",
        "ReentrancyGuard and the checks-effects-interactions pattern on every function that moves funds.",
        "Index on-chain events into Redis/Postgres, so the UI never polls the chain.",
      ],
      impact: [
        "Full test coverage on the contract.",
        "Live pot and timer updates for every player in a room.",
      ],
    },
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
    story: {
      challenge:
        "A stablecoin has to hold its USD peg while backed by volatile crypto. If collateral drops faster than the system reacts, it becomes insolvent.",
      did: [
        "Built an over-collateralized, USD-pegged stablecoin backed by exogenous crypto collateral.",
        "Implemented mint and burn mechanics and a liquidation engine.",
        "Built and tested the whole system end to end with Foundry.",
      ],
      decisions: [
        "Over-collateralization, so every coin is backed by more than a dollar of collateral.",
        "Chainlink price feeds drive the collateralization checks, rather than an on-chain price anyone could move.",
        "Liquidations let anyone close out undercollateralized positions, keeping the system solvent.",
      ],
      impact: [
        "A working, tested model of how decentralized stablecoins keep their peg.",
      ],
    },
    nextProject: "/dealdesk",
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
  /** Main areas of work, each with a one-line summary and its details. */
  workstreams: { title: string; summary: string; points: string[] }[]
  impact: string[]
  stack: string
  related?: { label: string; href: string }
  website?: string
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
    website: "https://kgfdevelopers.com/",
    logoBg: "#fff",
    summary:
      "I own KGF Developers' sales software end to end. Working solo, I built Dealdesk, a multi-tenant B2B sales CRM that the sales team uses in-house, an AI voice agent that calls every new lead, and the company website.",
    workstreams: [
      {
        title: "Dealdesk, the sales CRM",
        summary: "A production CRM shaped around how the sales team actually works.",
        points: [
          "Gathered requirements directly from the sales users and designed the product around their pipeline workflow.",
          "Built contacts, follow-ups and a drag-and-drop deal pipeline with a probability-weighted forecast.",
          "Made it multi-tenant from day one, with Postgres row-level security walling off each company's data.",
          "Built it on Next.js 16 Server Actions and Route Handlers, with Drizzle ORM and Zod validation, shipped in Docker with GitHub Actions CI.",
        ],
      },
      {
        title: "Lead capture and routing",
        summary: "Leads land in the CRM on their own and reach the right rep.",
        points: [
          "Integrated Meta Lead Ads through the Meta Graph API, so Facebook and Instagram leads arrive automatically.",
          "Added rule-based routing that assigns every new lead to a sales rep, and skips duplicates.",
          "Built AI-assisted CSV/Excel imports that map messy client spreadsheets onto the CRM schema.",
        ],
      },
      {
        title: "AI voice sales agent",
        summary: "Every enquiry gets a call from an AI agent, not a missed callback.",
        points: [
          "Anyone who fills the enquiry form on the website or in a Meta lead ad gets a phone call from the voice agent.",
          "The agent first checks whether the lead is actually interested, and closes politely if not.",
          "If they are, it runs the full sales conversation, talks them through the available plots, and books an appointment with the sales team.",
          "The sales team only spends time on leads that are interested and already scheduled.",
        ],
      },
      {
        title: "Inventory, payments and commissions",
        summary: "Money and stock tracked inside the deal, not in a separate sheet.",
        points: [
          "Modelled plot inventory so a plot goes On hold when reserved, Booked on the first payment and Sold when the deal is won, which makes double-booking impossible.",
          "Built booking amounts, EMI plans and numbered receipts, with overdue tracking on every instalment.",
          "Made payments void-only, never edited or deleted, to keep an honest audit trail.",
          "Added commission credits for the team and outside brokers.",
        ],
      },
      {
        title: "Company website",
        summary: "The public face of the business.",
        points: [
          "Designed, built and deployed the company website, kgfdevelopers.com, end to end in React.",
          "Handled on-page SEO.",
        ],
      },
    ],
    impact: [
      "Dealdesk is used in-house by KGF Developers' sales team, from first enquiry to the last EMI.",
      "Every website and Meta ad enquiry gets a call from the voice agent, and interested leads arrive with a slot already booked with sales.",
      "Leads from ads reach a rep automatically instead of waiting in an inbox.",
    ],
    stack: "Next.js 16 · Node.js 24 · TypeScript · React · PostgreSQL 16 (RLS) · Drizzle ORM · Docker · GitHub Actions · Zod · Meta Graph API",
    related: { label: "Dealdesk case study", href: "/dealdesk" },
  },
  {
    slug: "tychi-labs",
    role: "AI/ML Engineer",
    company: "Tychi Labs",
    location: "Remote",
    period: "Apr 2025 — Present",
    logo: "/tychi-logo.png",
    website: "https://www.tychilabs.com/",
    summary:
      "I build the AI side of Tychi Labs' products: LLM services that screen risky content, and the security layer that lets AI agents transact on-chain.",
    workstreams: [
      {
        title: "LLM risk screening for prediction markets",
        summary: "A Python service that triages every market submission before a human has to.",
        points: [
          "Classifies each submission by domain.",
          "Verifies that the market's creator is legitimate.",
          "Auto-rejects invalid or manipulative markets.",
          "Escalates borderline cases to human review instead of guessing.",
        ],
      },
      {
        title: "AEI, an MCP-native agent gateway",
        summary: "I engineered the access-control and signing layer that lets AI agents execute transactions safely.",
        points: [
          "Agents call tools over MCP to transact across 10+ EVM and non-EVM chains.",
          "Every agent gets least-privilege, scoped keys, so it can only do what it was granted.",
          "Signing is non-custodial: agents never hold user private keys.",
        ],
      },
    ],
    impact: [
      "Submission triage is automated, and people only review the borderline cases.",
      "AI agents can transact across 10+ chains without ever holding a user's private key.",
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
    title: "Dealdesk — Sales CRM",
    tags: "B2B SaaS · Next.js · PostgreSQL",
    link: "/dealdesk",
    thumbnail: "/dealdesk/thumb.webp", // captured at the featured box's 420×320 shape
  },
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
    thumbnail: "/crypto/hero.webp",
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
