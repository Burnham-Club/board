-- Dev-only fictional sample data for local D1 preview.
-- All test accounts are prefixed with mock_ and use placeholder @example.com emails.
-- Never run against production: npm run d1:seed:local

INSERT OR IGNORE INTO members (
  id, email, handle, password_hash, member_type, full_name, company_role,
  signal_handle, website_url, x_handle, building, capabilities, needs,
  is_public, onboarded, created_at, updated_at
) VALUES
  (
    '11111111-1111-4111-8111-111111111201', 'mock_elena@example.com', 'mock_elena',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'founder', 'mock_Elena Novak', 'Founder, Lakefront Risk Data', '@mock_elena',
    'https://example.com/lakefront-risk', 'mock_elena',
    'Turning municipal inspection and violation records into building-level interior condition reports for commercial property insurers.',
    'Python/PostGIS data pipelines, commercial property underwriting sales, municipal open-data wrangling.',
    'Technical co-founder / founding CTO (Python, Postgres/PostGIS, AWS) and intros to regional property carriers.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-120 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-120 hours')
  ),
  (
    '11111111-1111-4111-8111-111111111202', 'mock_marcus@example.com', 'mock_marcus',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'founder', 'mock_Marcus Reid', 'Founder, South Loop Aero', '@mock_marcus',
    '', 'mock_marcus',
    'Autonomous medical delivery and dual-use field drones built out of South Loop and Hyde Park.',
    'Embedded flight controllers, rapid airframe prototyping, early accelerator prep.',
    'Fast access to local 3D printers / machining shops without multi-week admin delays; robotics & firmware teammates.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-112 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-112 hours')
  ),
  (
    '11111111-1111-4111-8111-111111111203', 'mock_devon@example.com', 'mock_devon',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'founder', 'mock_Devon Park', 'Founder, LocalGrid Agents', '@mock_devon',
    'https://example.com/localgrid', 'mock_devon',
    'Multiplayer, model-agnostic AI agent harness combining team chat, tasks, and local model execution on your own machine.',
    'TypeScript/Swift/Rust systems, agent runtimes, bootstrapped B2B software architecture.',
    'Founding engineers who ship fast and technical design partners testing multi-agent team workflows.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-104 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-104 hours')
  ),
  (
    '11111111-1111-4111-8111-111111111204', 'mock_hannah@example.com', 'mock_hannah',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'founder', 'mock_Hannah Okafor', 'Founder, Calumet Plant Ops', '@mock_hannah',
    'https://example.com/calumet-ops', '',
    'Operations app platform for regulated manufacturers across defense, aerospace, med device, and complex fabrication. Bootstrapped past $1M ARR.',
    'Selling into regulated industrial plants, ITAR/ISO workflow compliance, co-selling with Midwest industrial founders.',
    'Co-selling partners serving Midwest manufacturers and a small strategic round next year.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-96 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-96 hours')
  ),
  (
    '11111111-1111-4111-8111-111111111205', 'mock_tomas@example.com', 'mock_tomas',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'builder', 'mock_Tomas Vega', 'Quant Engineer & Independent Builder', '@mock_tomas',
    '', 'mock_tomas',
    'On-chain quantitative market making using ML forecasting, risk management, and zero-knowledge proofs to verify live performance without leaking strategy.',
    'Quantitative research, low-latency execution, RL prototyping, ZK proof tooling.',
    'Chicago builders working on autonomous finance, market structure, or open-source AI infra.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-88 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-88 hours')
  ),
  (
    '11111111-1111-4111-8111-111111111206', 'mock_claire@example.com', 'mock_claire',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'founder', 'mock_Claire Bennett', 'Founder, Atelier Workflow AI', '@mock_claire',
    'https://example.com/atelier-ai', 'mock_claire',
    'Agentic AI creative and media tools that maintain brand tone, visual consistency, and fast review loops for luxury and enterprise teams.',
    'Creative UX patterns for generative models, brand-governance evals, agency workflow design.',
    'Intros to mid-market retail/luxury CMOs and folks who have sold AI tooling into creative agencies.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-80 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-80 hours')
  ),
  (
    '11111111-1111-4111-8111-111111111207', 'mock_owen@example.com', 'mock_owen',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'builder', 'mock_Owen Gallagher', 'Applied Defense AI Engineer', '@mock_owen',
    '', '',
    'Applied AI for defense and autonomous systems; aerospace engineering background (BS/MS) across primes and frontier AI.',
    'Defense procurement navigation, autonomy/swarm robotics architecture reviews, dual-use pilot scoping.',
    'Connecting with Chicago drone, robotics, and hardware founders building real physical-world systems.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-72 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-72 hours')
  ),
  (
    '11111111-1111-4111-8111-111111111208', 'mock_priya@example.com', 'mock_priya',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'investor', 'mock_Priya Desai', 'Partner, Prairie HardTech & Seed', '@mock_priya',
    '', 'mock_priya',
    'Early-stage checks and prototyping-lab connections for Chicago industrial, defense, and applied-AI startups.',
    'Pre-seed checks, Midwest angel syndicate intros, warm intros to Chicago machining/prototyping labs.',
    'Technical founders shipping hardware, vertical B2B software, or financial infrastructure out of Chicago.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-64 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-64 hours')
  ),
  (
    '11111111-1111-4111-8111-111111111209', 'mock_victor@example.com', 'mock_victor',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'operator', 'mock_Victor Alvarez', 'GTM Operator & Ex-Agency AI Founder', '@mock_victor',
    '', 'mock_victor',
    'Helping Chicago B2B startups get past innovation theater and run real paid pilots with $50M-$250M Midwest companies.',
    'Agency & mid-market enterprise GTM (previously shipped agents used by 100k+ agencies), pilot structuring, investor intros.',
    'Mid-market Illinois operators willing to share concrete business problems and test local startup software.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-56 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-56 hours')
  ),
  (
    '11111111-1111-4111-8111-111111111210', 'mock_rachel@example.com', 'mock_rachel',
    'scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f',
    'operator', 'mock_Rachel Lin', 'Startup Counsel & Community Organizer', '@mock_rachel',
    '', 'mock_rachel',
    'Organizing Portage Park builder demo nights and helping early Chicago startups navigate Illinois incorporation, licensing, and policy.',
    'Startup legal/policy sanity checks, municipal licensing rules, event space for local live demos.',
    'Founders with live code or hardware ready to do a 5-10 minute no-deck demo at our next meetup.',
    1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-48 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-48 hours')
  );

INSERT OR IGNORE INTO posts (id, author_id, tag, title, url, body, created_at) VALUES
  (
    '22222222-2222-4222-8222-222222222301', '11111111-1111-4111-8111-111111111201', 'job',
    'Technical Co-Founder / Founding CTO — municipal building-condition data for commercial insurers', '',
    'Commercial property insurers underwrite billions in apartment and mixed-use buildings every year while flying blind on interior condition. We turn messy municipal inspection and violation records into building-level risk reports, have early carrier evaluations running, and published empirical lift on predicting building fires.

Looking for a Chicago technical co-founder to own and scale the core data platform (Python, Postgres/PostGIS, AWS). Significant equity + co-founder title. Reach out with something gnarly you have built.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222302', '11111111-1111-4111-8111-111111111202', 'building',
    'Autonomous medical delivery drones out of South Loop — looking for fast local 3D printer access', '',
    'Putting together a small team here in Chicago to build medical delivery drones for open field markets. Running into holiday and administrative delays trying to book university labs (Canvas courses, multi-week approvals, unreturned phone calls).

Does anyone have a warm intro to a local prototyping lab, machining shop, or reliable 3D printer setup near South Loop or Hyde Park? Also happy to meet other local drone/robotics builders.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222303', '11111111-1111-4111-8111-111111111210', 'event',
    'Chicago Builders Demo Night #1 — Portage Park (Friday 6-9 PM, 5-10 min live demos)', '',
    'Hosting our first in-person club gathering in Portage Park on a Friday evening so people can grab drinks and stay late without rushing home for a weekday commute.

Format: short moderated discussion on how we organize around local pilots, followed by 5-10 minute live demos of real code or hardware. No slide decks, no panels. Comment or reach out if you want a demo slot.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222304', '11111111-1111-4111-8111-111111111209', 'challenge',
    'Bypassing mega-corp "innovation" theater: running real pilots with $50M-$250M Midwest companies', '',
    'Mega-corps in Chicago often route startups to an "Innovation" VP who burns 6 months and leaves after 18 months without signing a deal. Mid-market companies ($50M-$250M revenue, often suburban) tend to have operators who have been there 5-10 years and can actually greenlight a pilot.

Proposal: let us pool our collective contacts to get 5 leaned-in mid-market Chicago companies to post concrete operational problems here and commit to evaluating local startups. Who has a warm operator contact willing to test this?',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-9 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222305', '11111111-1111-4111-8111-111111111204', 'building',
    'Operations app platform for regulated manufacturers — bootstrapped past $1M ARR, open to co-selling', '',
    'Selling shop-floor operations software to regulated manufacturers across defense, aerospace, medical devices, and complex fabrication/welding. Lets engineering and QA teams build and share compliant workflow apps without waiting on legacy ERP vendors.

Bootstrapped past $1M cARR and planning a small round next year. Happy to co-sell or swap warm intros with other Chicago founders selling into industrial plants.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-13 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222306', '11111111-1111-4111-8111-111111111208', 'capital',
    'Early-stage Chicago capital map: HardTech/B2B accelerators ($50k-$220k) and active Midwest angels', '',
    'Putting together a clean reference list for first-time Chicago founders raising pre-seed before institutional seed rounds.

Key local accelerators: mHUB HardTech ($200k across MedTech, Smart Manufacturing, EnergyTech), Techstars Chicago ($220k), UChicago Duality / Alchemist ($50k SAFE), and gener8tor. Plus ~15 active Midwest angel groups across Hyde Park, downtown, and university alumni syndicates. Comment with any active Chicago pre-seed angels or funds that actually lead rounds so we can keep this current.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-16 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222307', '11111111-1111-4111-8111-111111111203', 'building',
    'Local-first multiplayer AI agent harness — team chat, tasks, and any model on your own machine', '',
    'Built this internally as a Slack/Basecamp replacement where humans and coding/research agents share threads and tasks while keeping private model execution on your own hardware. Bring any model, keep data local, and retain privacy boundaries between agents.

Thinking about open-sourcing the core harness. Looking for 3-4 small Chicago engineering teams to dogfood it and tell us where it breaks.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-20 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222308', '11111111-1111-4111-8111-111111111210', 'challenge',
    'Chicago $1,000 home-based business license rule: does a software LLC actually trigger it?', '',
    'Came up while helping a solo founder register an Illinois LLC out of their apartment: Chicago city pages list a $1,000 home-based business license fee, right alongside City Council debating bringing back the $25/employee/month head tax for companies over 125 staff.

Before new builders panic or incorporate out of state reflexively, has anyone here gotten written clarification from BACP or their startup counsel on what actually triggers the home-business license vs simple corporate registration?',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-24 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222309', '11111111-1111-4111-8111-111111111206', 'building',
    'Agentic AI creative tools for luxury brands — shortening review loops without breaking brand tone', '',
    'Frontier image and video models can generate impressive one-offs, but in luxury and high-bar consumer media it is surprisingly hard to get output that is consistently on-brand. We are building agentic creative workflows and UX guardrails that enforce brand standards and cut review cycles.

Looking to trade notes with anyone who has shipped creative or marketing agents into real agencies or in-house brand teams.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-29 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222310', '11111111-1111-4111-8111-111111111207', 'capability',
    'Defense & aerospace applied-AI engineer offering architecture reviews and dual-use robotics intros', '',
    'Spent my career in defense and aerospace engineering (BS/MS) and currently work on applied AI on the defense-tech side of a frontier AI lab. Noticed we already have at least three drone and swarm-robotics founders in Chicago.

Happy to do free 45-minute technical architecture reviews, talk through DARPA/DoD evaluation loops, or connect local builders working on autonomy and defense supply-chain reshoring.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-34 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222311', '11111111-1111-4111-8111-111111111205', 'building',
    'On-chain quantitative market making with RL execution and ZK proofs for verifiable track records', '',
    'Running proprietary capital on decentralized exchanges combining quantitative forecasting, risk controls, and execution, with reinforcement learning as the longer-term path for adaptive quoting.

Immediate focus is using zero-knowledge proofs so trading systems can prove verifiable P&L and drawdown metrics to counterparties without exposing proprietary signals. Interested in meeting other Chicago quants or ex-fixed-income/HFT folks building financial infrastructure.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-39 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222312', '11111111-1111-4111-8111-111111111201', 'mission',
    'Paid 2-week sprint ($5k): build a municipal permit & code-violation ingestion parser for Cook County', '',
    'Need a clean, deterministic Python ingestion pipeline that normalizes heterogeneous Cook County and City of Chicago building inspection exports into PostGIS-ready parcel records with entity resolution tests.

Fixed $5,000 scope for 2 weeks, remote or Loop coffee-shop working sessions. Potential to expand into ongoing work or founding engineering role if we click.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-44 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222313', '11111111-1111-4111-8111-111111111203', 'job',
    'Founding Applied-AI Engineers & Content/GTM Lead — Chicago enterprise workflow agents (Hybrid)', '',
    'Posting here before touching LinkedIn so we do not get flooded by 2,000 automated bot applications. We build workflow agents for enterprise G&A teams and have strong inbound demand from Midwest customers.

Hiring two founding engineers (TypeScript/Python, $160k-$195k + meaningful equity) and one sharp technical content/GTM lead. Direct replies only, no recruiters.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-51 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222314', '11111111-1111-4111-8111-111111111209', 'capability',
    'Shipped AI agents used by 100k+ agencies — happy to compare notes on GTM, pitfalls, and investors', '',
    'Previously built and scaled agentic products deployed across over 100,000 agencies. Learned the hard way where multi-step agents break in production, how agency buyers evaluate ROI, and which investors actually understand applied workflow software.

Happy to grab coffee in the Loop or West Loop with any club founder navigating agency distribution or mid-market enterprise pilots.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-58 hours')
  ),
  (
    '22222222-2222-4222-8222-222222222315', '11111111-1111-4111-8111-111111111202', 'challenge',
    'Shortening distance to first customer in Chicago vs defaulting to SF for speed', '',
    'Honest question for founders who stayed: I spend half my mornings emailing coastal investors and talent while living in Chicago and wanting this city to win. Speed today is less about how fast you write code and more about how fast you commercialize and get in front of real buyers.

For people who raised coastal capital and kept engineering in Chicago — did that arbitrage actually hold up, and what local advantages mattered most?',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-66 hours')
  );

INSERT OR IGNORE INTO comments (id, post_id, author_id, parent_id, body, created_at) VALUES
  (
    '33333333-3333-4333-8333-333333333401', '22222222-2222-4222-8222-222222222302',
    '11111111-1111-4111-8111-111111111208', NULL,
    'mHUB has a full suite of 3D printers and machining equipment (~$300/mo all-access membership, plus student discounts if you are affiliated with a local university). Reach out and I can warm-intro you to the operations team so you are not stuck calling a holiday desk.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333402', '22222222-2222-4222-8222-222222222302',
    '11111111-1111-4111-8111-111111111202', '33333333-3333-4333-8333-333333333401',
    'That would be huge, thank you. Online rate looked like day passes only and nobody answered the phone over the break. Sending a reach-out now.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333403', '22222222-2222-4222-8222-222222222302',
    '11111111-1111-4111-8111-111111111207', NULL,
    'Also check Pumping Station: One on the North Side for fast hacker-space access, and a surprising number of suburban public libraries have decent printers with zero red tape. Would love to talk autonomy/field constraints too.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333404', '22222222-2222-4222-8222-222222222304',
    '11111111-1111-4111-8111-111111111204', NULL,
    'Strongly agree on mid-caps over mega-corps. Every time we got handed to an "Innovation" lead at a Fortune 100 it turned into a 9-month science project. With $50M-$250M manufacturers you are talking directly to the VP of Ops who owns the P&L.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333405', '22222222-2222-4222-8222-222222222304',
    '11111111-1111-4111-8111-111111111209', '33333333-3333-4333-8333-333333333404',
    'Key detail if we run intros as a club: follow up on outcomes ("Did you meet? Was either side slow?"). An intro is only valuable if there is lightweight accountability on both sides.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333406', '22222222-2222-4222-8222-222222222308',
    '11111111-1111-4111-8111-111111111210', NULL,
    'Not formal legal advice, but the $1,000 home-based business license is generally aimed at actually operating a regulated business out of the residence (foot traffic, inventory, etc.). Using a home address purely for LLC corporate registration while building software online typically does not trigger it.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-21 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333407', '22222222-2222-4222-8222-222222222309',
    '11111111-1111-4111-8111-111111111209', NULL,
    'We should talk. Built agents used by 100k+ agencies and ran into this exact Goldilocks problem on brand consistency. Happy to walk through the pressure points we hit.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-26 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333408', '22222222-2222-4222-8222-222222222309',
    '11111111-1111-4111-8111-111111111206', '33333333-3333-4333-8333-333333333407',
    'Would love to chat — sending a reach-out now.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-24 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333409', '22222222-2222-4222-8222-222222222303',
    '11111111-1111-4111-8111-111111111203', NULL,
    'Count me in for a 5-minute live demo of the local agent harness. Friday night works way better than a Tuesday if people want to hang out after.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-5 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333410', '22222222-2222-4222-8222-222222222301',
    '11111111-1111-4111-8111-111111111205', NULL,
    'Refreshing to see a real problem with actual carrier pull instead of another generic wrapper. Are you ingesting multi-city municipal schemas yet or focused on Cook County first?',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 hours')
  ),
  (
    '33333333-3333-4333-8333-333333333411', '22222222-2222-4222-8222-222222222301',
    '11111111-1111-4111-8111-111111111201', '33333333-3333-4333-8333-333333333410',
    'Started in Chicago/Cook County and now normalizing several major metros. Every city stores parcel IDs and inspection outcomes differently, which is why the data engineering moat is real.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-45 minutes')
  ),
  (
    '33333333-3333-4333-8333-333333333412', '22222222-2222-4222-8222-222222222315',
    '11111111-1111-4111-8111-111111111208', NULL,
    'Raising from coastal funds while building engineering and customer ops in Chicago is a very real arbitrage. Retention is night and day compared to SF, and a huge chunk of US logistics, insurance, and manufacturing buyers are within a 30-minute drive.',
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-60 hours')
  );

INSERT OR IGNORE INTO upvotes (post_id, member_id, created_at) VALUES
  -- Post 301 (6 pts)
  ('22222222-2222-4222-8222-222222222301', '11111111-1111-4111-8111-111111111201', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 hours')),
  ('22222222-2222-4222-8222-222222222301', '11111111-1111-4111-8111-111111111205', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 hours')),
  ('22222222-2222-4222-8222-222222222301', '11111111-1111-4111-8111-111111111208', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 hours')),
  ('22222222-2222-4222-8222-222222222301', '11111111-1111-4111-8111-111111111209', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 hours')),
  ('22222222-2222-4222-8222-222222222301', '11111111-1111-4111-8111-111111111203', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-50 minutes')),
  ('22222222-2222-4222-8222-222222222301', '11111111-1111-4111-8111-111111111204', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-40 minutes')),
  -- Post 302 (5 pts)
  ('22222222-2222-4222-8222-222222222302', '11111111-1111-4111-8111-111111111202', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 hours')),
  ('22222222-2222-4222-8222-222222222302', '11111111-1111-4111-8111-111111111207', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 hours')),
  ('22222222-2222-4222-8222-222222222302', '11111111-1111-4111-8111-111111111208', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 hours')),
  ('22222222-2222-4222-8222-222222222302', '11111111-1111-4111-8111-111111111203', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 hours')),
  ('22222222-2222-4222-8222-222222222302', '11111111-1111-4111-8111-111111111210', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 hours')),
  -- Post 303 (7 pts)
  ('22222222-2222-4222-8222-222222222303', '11111111-1111-4111-8111-111111111210', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours')),
  ('22222222-2222-4222-8222-222222222303', '11111111-1111-4111-8111-111111111201', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-5 hours')),
  ('22222222-2222-4222-8222-222222222303', '11111111-1111-4111-8111-111111111202', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-5 hours')),
  ('22222222-2222-4222-8222-222222222303', '11111111-1111-4111-8111-111111111203', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-5 hours')),
  ('22222222-2222-4222-8222-222222222303', '11111111-1111-4111-8111-111111111205', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 hours')),
  ('22222222-2222-4222-8222-222222222303', '11111111-1111-4111-8111-111111111206', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 hours')),
  ('22222222-2222-4222-8222-222222222303', '11111111-1111-4111-8111-111111111209', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 hours')),
  -- Post 304 (5 pts)
  ('22222222-2222-4222-8222-222222222304', '11111111-1111-4111-8111-111111111209', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-9 hours')),
  ('22222222-2222-4222-8222-222222222304', '11111111-1111-4111-8111-111111111204', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-8 hours')),
  ('22222222-2222-4222-8222-222222222304', '11111111-1111-4111-8111-111111111201', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-8 hours')),
  ('22222222-2222-4222-8222-222222222304', '11111111-1111-4111-8111-111111111208', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 hours')),
  ('22222222-2222-4222-8222-222222222304', '11111111-1111-4111-8111-111111111210', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours')),
  -- Post 305 (4 pts)
  ('22222222-2222-4222-8222-222222222305', '11111111-1111-4111-8111-111111111204', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-13 hours')),
  ('22222222-2222-4222-8222-222222222305', '11111111-1111-4111-8111-111111111207', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-12 hours')),
  ('22222222-2222-4222-8222-222222222305', '11111111-1111-4111-8111-111111111208', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-11 hours')),
  ('22222222-2222-4222-8222-222222222305', '11111111-1111-4111-8111-111111111209', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-10 hours')),
  -- Post 306 (5 pts)
  ('22222222-2222-4222-8222-222222222306', '11111111-1111-4111-8111-111111111208', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-16 hours')),
  ('22222222-2222-4222-8222-222222222306', '11111111-1111-4111-8111-111111111201', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-15 hours')),
  ('22222222-2222-4222-8222-222222222306', '11111111-1111-4111-8111-111111111202', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-14 hours')),
  ('22222222-2222-4222-8222-222222222306', '11111111-1111-4111-8111-111111111206', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-14 hours')),
  ('22222222-2222-4222-8222-222222222306', '11111111-1111-4111-8111-111111111210', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-13 hours')),
  -- Post 307 (4 pts)
  ('22222222-2222-4222-8222-222222222307', '11111111-1111-4111-8111-111111111203', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-20 hours')),
  ('22222222-2222-4222-8222-222222222307', '11111111-1111-4111-8111-111111111205', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-19 hours')),
  ('22222222-2222-4222-8222-222222222307', '11111111-1111-4111-8111-111111111206', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-18 hours')),
  ('22222222-2222-4222-8222-222222222307', '11111111-1111-4111-8111-111111111207', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-18 hours')),
  -- Post 308 (4 pts)
  ('22222222-2222-4222-8222-222222222308', '11111111-1111-4111-8111-111111111210', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-24 hours')),
  ('22222222-2222-4222-8222-222222222308', '11111111-1111-4111-8111-111111111201', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-23 hours')),
  ('22222222-2222-4222-8222-222222222308', '11111111-1111-4111-8111-111111111203', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-22 hours')),
  ('22222222-2222-4222-8222-222222222308', '11111111-1111-4111-8111-111111111209', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-22 hours')),
  -- Post 309 (3 pts)
  ('22222222-2222-4222-8222-222222222309', '11111111-1111-4111-8111-111111111206', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-29 hours')),
  ('22222222-2222-4222-8222-222222222309', '11111111-1111-4111-8111-111111111209', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-28 hours')),
  ('22222222-2222-4222-8222-222222222309', '11111111-1111-4111-8111-111111111203', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-27 hours')),
  -- Post 310 (3 pts)
  ('22222222-2222-4222-8222-222222222310', '11111111-1111-4111-8111-111111111207', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-34 hours')),
  ('22222222-2222-4222-8222-222222222310', '11111111-1111-4111-8111-111111111202', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-33 hours')),
  ('22222222-2222-4222-8222-222222222310', '11111111-1111-4111-8111-111111111204', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-32 hours')),
  -- Post 311 (3 pts)
  ('22222222-2222-4222-8222-222222222311', '11111111-1111-4111-8111-111111111205', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-39 hours')),
  ('22222222-2222-4222-8222-222222222311', '11111111-1111-4111-8111-111111111203', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-38 hours')),
  ('22222222-2222-4222-8222-222222222311', '11111111-1111-4111-8111-111111111208', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-37 hours')),
  -- Post 312 (3 pts)
  ('22222222-2222-4222-8222-222222222312', '11111111-1111-4111-8111-111111111201', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-44 hours')),
  ('22222222-2222-4222-8222-222222222312', '11111111-1111-4111-8111-111111111205', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-43 hours')),
  ('22222222-2222-4222-8222-222222222312', '11111111-1111-4111-8111-111111111207', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-42 hours')),
  -- Post 313 (2 pts)
  ('22222222-2222-4222-8222-222222222313', '11111111-1111-4111-8111-111111111203', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-51 hours')),
  ('22222222-2222-4222-8222-222222222313', '11111111-1111-4111-8111-111111111209', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-50 hours')),
  -- Post 314 (2 pts)
  ('22222222-2222-4222-8222-222222222314', '11111111-1111-4111-8111-111111111209', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-58 hours')),
  ('22222222-2222-4222-8222-222222222314', '11111111-1111-4111-8111-111111111206', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-57 hours')),
  -- Post 315 (4 pts)
  ('22222222-2222-4222-8222-222222222315', '11111111-1111-4111-8111-111111111202', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-66 hours')),
  ('22222222-2222-4222-8222-222222222315', '11111111-1111-4111-8111-111111111208', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-65 hours')),
  ('22222222-2222-4222-8222-222222222315', '11111111-1111-4111-8111-111111111204', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-64 hours')),
  ('22222222-2222-4222-8222-222222222315', '11111111-1111-4111-8111-111111111201', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-63 hours'));
