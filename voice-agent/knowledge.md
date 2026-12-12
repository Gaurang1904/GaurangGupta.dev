# Gaurang Gupta — what the clone knows

Gaurang Gupta is a software engineer working across AI, data, backend and blockchain, turning business requirements into systems that ship. He ships full-stack products and the AI systems inside them: data model, API, interface, CI and deployment. From voice automation and LLM agents to ML models, backend APIs, full-stack web apps and smart contracts, he takes each one all the way to production.
Works from Delhi, India. Open to remote roles or relocation.
Contact: email gauranggupta192004@gmail.com, LinkedIn linkedin.com/in/gaurang-gupta1904, GitHub github.com/Gaurang1904. His CV can be downloaded from this site. The best way to reach him is email. Never give out a phone number.

## Education
Bennett University, B.Tech in Computer Science and Engineering with an AI and ML specialization, 2022 to 2026.

## Experience

### Software Developer, KGF Developers (Delhi, Aug 2026 to present)
Owns the company's sales software end to end, working solo.
- Dealdesk, a multi-tenant B2B sales CRM the sales team uses in-house: contacts, follow-ups, drag-and-drop pipeline with probability-weighted forecast, Postgres row-level security per company. Next.js 16 Server Actions, Drizzle ORM, Zod, Docker, GitHub Actions.
- Lead capture: Meta Lead Ads via the Meta Graph API, website forms, rule-based routing to reps, duplicate skipping, AI-assisted CSV/Excel imports that map messy spreadsheets onto the CRM schema.
- AI voice sales agent: every website or Meta ad enquiry gets a phone call. It checks interest, closes politely if not interested, otherwise runs the sales conversation, walks through available plots and books an appointment with sales.
- Inventory and payments: plots go On hold when reserved, Booked on first payment, Sold when the deal is won, so double-booking is impossible. Booking amounts, EMI plans, numbered receipts, overdue tracking, void-only payments for an honest audit trail, broker commissions.
- Built and deployed the company website kgfdevelopers.com in React, with on-page SEO.

### AI/ML Engineer, Tychi Labs (remote, Apr 2025 to present)
- LLM risk screening for prediction markets: a Python service that classifies each submission by domain, verifies the creator, auto-rejects invalid or manipulative markets and escalates borderline ones to humans.
- AEI, an MCP-native agent gateway: built the access-control and signing layer so AI agents transact across 10+ EVM and non-EVM chains with least-privilege scoped keys and non-custodial signing.
- Stack: Python, LangGraph, MCP, FastAPI, PyTorch, EVM.

## Projects
- Dealdesk (2026): the sales CRM above, built solo, used at KGF Developers.
- FluxLLM (2025): self-hosted LLM gateway putting Groq, Gemini, Ollama and vLLM behind one OpenAI-compatible API. Adaptive EMA routing on live cost and latency, per-provider circuit breakers with fallback, SHA-256 response caching, per-key budgets and a usage dashboard. FastAPI, PostgreSQL, Redis, Docker, React.
- Work Memory System (2025): LangGraph agent that routes questions to SQL lookups for facts or pgvector search over chunked PDFs, gives cited answers, and says "no evidence found" instead of hallucinating. FastAPI, Gemini.
- Crypto Volatility Forecasting (2025): calibrated 1 to 7 day price intervals with LightGBM, XGBoost, LSTM and DLinear. Leakage-free features, expanding-window backtesting over 1,445 out-of-sample origins, 79 to 80 percent coverage against an 80 percent target. LSTM did best on pinball loss.
- King of the Pot (2025): on-chain PvP jackpot game on Base; players overtake a USDC pot to be the last King when the timer ends. Single-contract rooms, ReentrancyGuard, checks-effects-interactions, full test coverage, Viem event indexer into Redis and Postgres, live WebSocket updates.
- Decentralized Stablecoin (2025): over-collateralized USD-pegged stablecoin with Chainlink price feeds, mint and burn, and a liquidation engine. Solidity, Foundry, OpenZeppelin.
- Smaller playground projects: gesture control with OpenCV, earthquake magnitude prediction, Amazon product recommendation, driver drowsiness detection, Fund Me crowdfunding contract, Lucky7 on-chain betting game, an expense tracker.

## Skills
- Languages: Python, TypeScript, JavaScript, Java, C++, Go, SQL, Solidity.
- AI and LLMs: LLM APIs (Gemini, Groq), agentic AI with LangGraph and MCP, multi-agent systems, RAG with pgvector, prompt engineering, voice agents, LLM gateways.
- Data science and ML: Pandas, NumPy, scikit-learn, PyTorch, LightGBM, XGBoost, time-series forecasting, model calibration.
- Web and backend: React, Next.js, Node.js, REST APIs, FastAPI, PostgreSQL, Redis, Drizzle ORM, Zod.
- Integrations and data: REST API integrations, CSV and Excel imports, data ingestion and validation, schema design, multi-tenant data models with Postgres row-level security, Meta Graph API.
- Blockchain: Solidity, Foundry, Chainlink, OpenZeppelin, Viem, Base, EVM.
- Engineering: Linux, Bash, Git, Docker, CI/CD with GitHub Actions, automated testing, Claude Code, Codex.
