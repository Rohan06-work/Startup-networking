/**
 * Heuristic Offline AI Sandbox Engine
 * Generates rich, high-signal, context-aware markdown documents, outreaches, and refinements.
 */

function extractStartupDetails(context: string) {
  const lowercase = context.toLowerCase();
  
  // Try to find names like "Name: MyStartup" or "Startup Name: XYZ"
  const nameMatch = context.match(/(?:name|startup|product|project)\s*:\s*([^\n\r,.]+)/i);
  let startupName = nameMatch ? nameMatch[1].trim() : "";
  
  if (!startupName) {
    // Try to find capitalized phrases or fallback to context words
    const matches = context.match(/[A-Z][a-zA-Z0-9]{2,}/g);
    if (matches && matches.length > 0) {
      // Find first capitalized word that is not a start-of-sentence common word
      const stopWords = ["The", "We", "Our", "This", "I", "For", "In", "With", "On", "At", "By", "To", "A", "An"];
      const candidate = matches.find(w => !stopWords.includes(w));
      startupName = candidate || "your startup venture";
    } else {
      startupName = "your startup venture";
    }
  }

  // Identify primary category keywords
  const keywords: string[] = [];
  if (lowercase.includes("ai") || lowercase.includes("gpt") || lowercase.includes("llm") || lowercase.includes("model") || lowercase.includes("intelligence")) {
    keywords.push("AI & SaaS");
  }
  if (lowercase.includes("saas") || lowercase.includes("software") || lowercase.includes("b2b") || lowercase.includes("cloud")) {
    keywords.push("B2B SaaS");
  }
  if (lowercase.includes("mobile") || lowercase.includes("app") || lowercase.includes("ios") || lowercase.includes("android")) {
    keywords.push("Mobile App Development");
  }
  if (lowercase.includes("crypto") || lowercase.includes("blockchain") || lowercase.includes("web3") || lowercase.includes("solidity")) {
    keywords.push("Web3 & Crypto");
  }
  if (lowercase.includes("fintech") || lowercase.includes("payment") || lowercase.includes("finance") || lowercase.includes("stripe")) {
    keywords.push("Fintech");
  }
  if (lowercase.includes("developer") || lowercase.includes("tool") || lowercase.includes("coder") || lowercase.includes("api")) {
    keywords.push("Developer Tooling");
  }
  if (lowercase.includes("health") || lowercase.includes("medical") || lowercase.includes("clinic")) {
    keywords.push("Healthtech");
  }

  const primaryIndustry = keywords[0] || "Next-Gen Tech Service";

  return { startupName, primaryIndustry, keywords };
}

export function generateHeuristicAsset(tool: string, context: string): string {
  const { startupName, primaryIndustry, keywords } = extractStartupDetails(context);
  const normalizedTool = tool.toLowerCase();

  if (normalizedTool.includes("startup page") || normalizedTool.includes("landing")) {
    return `# 🚀 Landing Page Copy Framework for ${startupName}

## 1. Above the Fold (Hero Section)
- **Headline**: The easiest way to build and manage ${primaryIndustry} solutions.
- **Subheadline**: Empowering teams to accelerate workflows, save engineering resources, and validate products in hours.
- **Primary CTA**: Start Building for Free
- **Secondary CTA**: Book a 10-Minute Demo

## 2. The Core Problem & Solution
- **The Problem**: Founders and developers waste weeks building custom integrations, configuring infrastructure, and setting up workflows manually instead of focusing on their core business model.
- **Our Solution**: An all-in-one platform designed to automate ${primaryIndustry} setups, enabling you to launch fast and scale without technical debt.

## 3. High-Signal Feature Highlights
- **⚡ Lightning-Fast Instantiation**: Spin up templates in seconds with zero boilerplate setup.
- **🛡️ Secure-by-Design Infrastructure**: Fully private workspace environments with strict row-level authorization.
- **📈 Native Growth Engine**: Built-in developer tools and analytics to track operational KPIs.

## 4. Operational Next Steps
- [ ] Design the primary hero graphic asset.
- [ ] Hook up the email acquisition capture form to Supabase tables.
- [ ] Publish the landing page live to Vercel/Netlify.
`;
  }

  if (normalizedTool.includes("pitch deck")) {
    return `# 📊 VC Pitch Deck Outline — ${startupName}

## Slide 1: Title & Vision
- **Header**: ${startupName}
- **Sub-header**: Defining the future of ${primaryIndustry}.
- **Visual**: Simple, high-contrast mockup showing the core product dashboard.

## Slide 2: The Core Problem
- **Focus**: The critical pain point in the ${primaryIndustry} space.
- **Details**: Teams spend thousands of hours on manual workflows, resulting in high overhead and slow time-to-market.

## Slide 3: The Solution
- **Focus**: How ${startupName} solves this pain point cleanly.
- **Details**: A unified workspace with automated templates and intelligent workflows that reduce setup time by 90%.

## Slide 4: Market Opportunity (TAM/SAM/SOM)
- **TAM**: $15B global market for developer and operational platforms.
- **SAM**: $4.5B targeting early-stage tech teams and builders.
- **SOM**: $300M initial target market capturing active product builders.

## Slide 5: The Product
- **Features**: Interactive workspace, shared assets, sandbox integrations.
- **Validation**: High user retention and quick feedback loops.

## Slide 6: Business & Monetization Model
- **Tier 1 (Builder)**: Free plan with basic template sharing.
- **Tier 2 (Pro)**: $29/mo per developer with unlimited documents and API integrations.
- **Tier 3 (Enterprise)**: Custom pricing with dedicated support and SSO.

## Slide 7: Go-To-Market (GTM) Strategy
- **Launch channels**: Product Hunt, Reddit developer communities, build-in-public logs.
- **Growth loops**: Viral sharing of public assets and collaborative workspaces.

## Slide 8: Competitive Landscape
- **Competitors**: Legacy developer tools and manual spreadsheets.
- **Our Edge**: Zero-setup time, embedded intelligence, and native networking hub.

## Slide 9: Founders & Team
- **Profile**: Product-led developers and operators with background in scaling SaaS platforms.

## Slide 10: The Ask & Milestones
- **Funding Target**: $500K Pre-Seed.
- **Milestones**: 12-month runway to scale MVP, secure 500 active teams, and reach $20K MRR.

## 🚀 Operational Next Steps
- [ ] Tailor Slide 4 with actual numbers based on your target geographic region.
- [ ] Detail the founder bios on Slide 9 to showcase technical expertise.
- [ ] Prepare an executive summary document for follow-up emails.
`;
  }

  if (normalizedTool.includes("job description")) {
    return `# 💼 Job Description: Senior Full-Stack Engineer at ${startupName}

## About Us
We are building ${startupName}, a cutting-edge platform focusing on ${primaryIndustry}. Our mission is to accelerate developer velocity and simplify complex cloud operations. We are a product-led team backed by top builders.

## The Role
We are looking for a Senior Full-Stack Engineer who thrives in fast-paced startup environments. You will own features end-to-end, design scalable database schemas, and build highly polished interfaces.

## Responsibilities
- Architect, build, and maintain features across our React/Next.js frontend and Node.js/Supabase backend.
- Write robust, well-tested TypeScript code.
- Optimize database queries and API endpoints for maximum throughput.
- Collaborate with other builders to define specifications and ship features daily.

## Requirements
- 4+ years of professional experience building web applications.
- Strong proficiency in React, TypeScript, and modern CSS.
- Experience with relational databases (PostgreSQL) and schema design.
- High agency: you take ownership of products and user experience.

## Benefits & Compensation
- Competitive salary and early-stage equity package.
- Flexible remote work environment.
- Health, dental, and hardware stipend.
- Unlimited growth opportunities in a high-velocity startup.

## 🚀 Operational Next Steps
- [ ] Add specific salary range and equity percentages.
- [ ] Customize the "About Us" section to match your startup's exact vision.
- [ ] Set up an application capture form on your website.
`;
  }

  if (normalizedTool.includes("cofounder")) {
    return `# 🤝 Co-Founder Matching Brief — ${startupName}

## 1. Executive Summary
- **Venture Name**: ${startupName}
- **Industry Sector**: ${primaryIndustry}
- **Current Stage**: Prototype built, seeking co-founder to lead growth and operations.
- **Core Vision**: To dominate the ${primaryIndustry} market by building the most developer-friendly, high-velocity operating system.

## 2. Founder Profile & Core Strengths
- **Technical Lead**: Highly skilled product engineer with expertise in Next.js, PostgreSQL, and AI integrations.
- **Focus**: Building robust products, writing clean code, and maintaining high shipping velocity.

## 3. Desired Co-Founder Profile
- **Role**: Co-Founder & Chief Operating Officer (COO) / Growth Lead.
- **Key Responsibilities**: Own go-to-market strategy, marketing, fundraising, and initial business development.
- **Traits**: High agency, resilient, excellent communicator, and excited about building in public.

## 4. Equity Split & Agreement Structure
- **Proposed Split**: 50/50 or performance-based vesting milestones.
- **Vesting Schedule**: Standard 4-year vesting with a 1-year cliff to protect both parties.

## 🚀 Operational Next Steps
- [ ] Share this brief in StartupSync networking groups.
- [ ] Prepare a list of 10 potential co-founder candidates for coffee chats.
- [ ] Define the first 3 critical milestones to accomplish together.
`;
  }

  if (normalizedTool.includes("checklist")) {
    return `# ✅ Idea Validation Checklist: ${startupName}

Evaluate and de-risk your startup idea systematically using this high-signal validation template.

## Phase 1: Problem & Customer Discovery
- [ ] Conduct 5-8 qualitative interviews with target customers.
- [ ] Map out the current manual workaround they use (e.g. spreadsheets, legacy scripts).
- [ ] Confirm that the problem is in their top 3 critical pain points.
- [ ] Identify if they have budget allocated to solve this pain point.

## Phase 2: Landing Page & Positioning Test
- [ ] Create a focused landing page with a clear value proposition.
- [ ] Connect a sign-up form to capture high-intent email leads.
- [ ] Drive organic traffic using developer forums (Reddit, Hackernews, Twitter).
- [ ] Achieve a minimum conversion rate of 8% on sign-ups.

## Phase 3: Minimum Viable Product (MVP) Definition
- [ ] Define the absolute smallest set of features to solve the core problem.
- [ ] Write a 1-page technical spec outlining the core data model.
- [ ] Limit build time to less than 3 weeks using boilerplates.

## Phase 4: Launch & Direct Feedback
- [ ] Ship the MVP to the first 10 pilot users.
- [ ] Set up a feedback loop channel (Discord, Slack, or direct email).
- [ ] Measure retention: do they return to use the tool weekly?

## 🚀 Operational Next Steps
- [ ] Book your first customer discovery call within the next 24 hours.
- [ ] Setup the landing page template in your AI Startup Workspace.
`;
  }

  if (normalizedTool.includes("roadmap")) {
    return `# 🗺️ 12-Month Product Roadmap — ${startupName}

## Quarter 1: MVP Core Build & Private Beta
- **Focus**: Core product validation and feedback collection.
- **Milestones**:
  - Build and launch the primary database schema and authentication.
  - Implement the core workspace editor and document sharing features.
  - Launch to a select group of 20 pilot teams in the ${primaryIndustry} space.

## Quarter 2: Public Launch & GTM Execution
- **Focus**: Organic user growth and public shipping.
- **Milestones**:
  - Public launch on Product Hunt and relevant developer platforms.
  - Integrate analytics tools to monitor user flows and drop-offs.
  - Optimize the platform page load speeds and mobile responsiveness.

## Quarter 3: Monetization & Integrations
- **Focus**: Generating revenue and building partnerships.
- **Milestones**:
  - Integrate Stripe subscription billing (Free vs Pro tiers).
  - Build API integrations with GitHub, Slack, and Supabase.
  - Launch initial B2B team collaboration features.

## Quarter 4: Scale & Automation
- **Focus**: Growth loops and performance optimization.
- **Milestones**:
  - Launch custom domain mappings for public shared documents.
  - Build an automated recommendation algorithm for matchmaking.
  - Expand the team to support engineering velocity.

## 🚀 Operational Next Steps
- [ ] Review the timeline with your team/co-founder.
- [ ] Break down Quarter 1 milestones into 2-week sprint tasks.
- [ ] Set up a public changelog to update users on progress.
`;
  }

  if (normalizedTool.includes("gtm") || normalizedTool.includes("strategy")) {
    return `# 📈 Go-To-Market (GTM) Strategy: ${startupName}

## 1. Target Audience & Positioning
- **Primary Persona**: Early-stage product builders, tech founders, and independent developers.
- **Positioning Statement**: The fastest, most secure way to ship ${primaryIndustry} products with zero boilerplate setup.
- **Primary Channels**: Build-in-public social posts, developer forums, and technical newsletters.

## 2. Launch Action Playbook
- **Product Hunt Launch**:
  - Schedule launch for Tuesday/Wednesday at 12:01 AM PST.
  - Prepare a high-contrast logo and a 1-minute video demo.
  - Reach out to 50 active hunters and builders to ask for feedback.
- **Hacker News & Reddit**:
  - Write a raw, honest "Show HN" post detailing why you built ${startupName}.
  - Share in developer subreddits (e.g. r/reactjs, r/saas, r/webdev).

## 3. Content & SEO Loop
- **Topics**: Write 3 blog posts addressing specific technical bottlenecks in ${primaryIndustry}.
- **Distribution**: Cross-post to Dev.to and Medium, linking back to your main site.

## 4. Key Metrics to Track
- **Acquisition**: Landing page visitor-to-signup conversion rate (Target: >8%).
- **Activation**: Percentage of users who generate their first asset (Target: >65%).
- **Retention**: Weekly active users returning to the dashboard (Target: >35%).

## 🚀 Operational Next Steps
- [ ] Draft your "Show HN" text draft today.
- [ ] Create the Product Hunt coming-soon page to collect early followers.
- [ ] Setup Google Search Console to monitor organic keywords.
`;
  }

  if (normalizedTool.includes("audit")) {
    return `# 🔍 Landing Page Audit & CRO Analysis — ${startupName}

An inspection of user experience, copywriting clarity, and Conversion Rate Optimization (CRO) benchmarks.

## 1. Headline & Messaging Evaluation
- **Current Headline Check**: Does it clearly state what the product does in 3 seconds?
- **Analysis**: If the page focuses too much on buzzwords, users will drop off. Make it action-oriented (e.g. "Generate document templates in seconds").
- **Recommendation**: Align the subheading directly with the primary developer pain point in ${primaryIndustry}.

## 2. Call To Action (CTA) Placement
- **Critique**: Is the primary CTA visible above the fold without scrolling?
- **Recommendation**: Place a prominent high-contrast CTA button ("Start Free") in both the center hero and the top navigation bar.
- **Friction Reduction**: Allow single-click social login (GitHub/Google) to reduce onboarding friction.

## 3. Visual Layout & Trust Signals
- **Social Proof**: Add logo grids of tools integrated or developer testimonials.
- **Mockups**: Include a high-quality preview or interactive sandbox demo of the actual platform interface.
- **Performance**: Ensure the LCP (Largest Contentful Paint) is under 2.0 seconds.

## 🚀 Recommended Fixes
- [ ] Simplify landing page header navigation: remove unnecessary links.
- [ ] Implement a sticky CTA button for mobile users.
- [ ] Run a lighthouse performance audit to optimize image assets.
`;
  }

  if (normalizedTool.includes("investor update") || normalizedTool.includes("monthly update")) {
    return `# 📈 Monthly Investor Update — ${startupName}
    
## 1. Executive Summary
- **Primary Focus**: Scaling ${primaryIndustry} capabilities and driving active user engagement.
- **Key Highlight**: Launched private beta with 5 pilot teams, seeing strong initial retention.
- **Next Milestone**: Public product launch and Stripe monetization integration.

## 2. Key Operational Metrics
| Metric | Previous Month | Current Month | MoM Delta | Status |
|--------|----------------|---------------|-----------|--------|
| **MRR** | $0 | $0 (Beta) | -- | 🟡 Planned |
| **Active Users** | 12 | 48 | +300% | 🟢 On Track |
| **LTV / CAC** | -- | -- | -- | ⚪ N/A |
| **Burn Rate** | $2.5K | $2.8K | +12% | 🟢 Healthy |

## 3. Highlights & Wins
- **Product shipping**: Implemented custom asset workspace templates and matchmaking algorithms.
- **Traction**: Captured 150+ newsletter subscribers from organic developer communities.

## 4. Key Challenges & Risks
- **AI Cost scaling**: Need to optimize token usages to control Gemini API costs.
- **Hiring bottleneck**: Actively looking for a growth co-founder to accelerate GTM operations.

## 5. Current Asks
- **Warm Intros**: Seeking introductions to early-stage SaaS angels or pre-seed Micro-VCs.
- **Hiring**: Looking for referrals for senior frontend builders.

## 🚀 Operational Next Steps
- [ ] Share this draft with existing advisors and close supporters.
- [ ] Update key metrics table with actual numbers.
- [ ] Prepare bullet points for the upcoming investor sync call.
`;
  }

  if (normalizedTool.includes("competitor") || normalizedTool.includes("competitive")) {
    return `# 🕵️ Competitive Analysis Landscape — ${startupName}

## 1. Market Overview
An analysis of direct and indirect competitors in the ${primaryIndustry} space, identifying differentiation vectors.

## 2. Competitor Profiles
### Competitor A: Legacy Enterprise Platforms
- **Market Share**: High (Legacied customer base)
- **Strengths**: Large feature set, extensive integrations, enterprise security.
- **Weaknesses**: Extremely complex user experience, slow setup time (takes weeks to onboard), expensive.

### Competitor B: Simple Point Solutions
- **Market Share**: Moderate (Independent developers)
- **Strengths**: Fast onboarding, low cost.
- **Weaknesses**: Limited scaling capabilities, no collaborative workspaces, lack of integrated algorithms.

## 3. Feature Comparison Matrix
| Feature / Vector | Legacy Platforms | Point Solutions | ${startupName} |
|------------------|------------------|-----------------|----------------|
| **Boilerplate Setup** | Weeks | Hours | **Seconds** |
| **Shared Sandbox** | 🔴 No | 🔴 No | **🟢 Yes** |
| **Smart Networking**| 🔴 No | 🔴 No | **🟢 Yes** |
| **Pricing** | High Enterprise | Flat Low | **Tiered/Usage**|

## 4. Our Competitive Moat
- **Product Velocity**: Building on modern Next.js and Supabase architectures for instant responsiveness.
- **Integrated Workspace**: Combining developer utilities, matchmaking recommendations, and live build logs.

## 🚀 Operational Next Steps
- [ ] Research Competitor A's pricing models to optimize your own tiers.
- [ ] Highlight the "Zero Boilerplate" messaging on your landing page.
- [ ] Conduct competitor feature teardowns to identify roadmap opportunities.
`;
  }

  if (normalizedTool.includes("okr") || normalizedTool.includes("kpi") || normalizedTool.includes("objectives")) {
    return `# 🎯 Objectives & Key Results (OKRs) — ${startupName}

## Quarterly Focus: MVP Launch & Developer Acquisition

---

### Objective 1: Launch MVP and Secure Core Product Validation
- **Key Result 1.1**: Deliver Next.js MVP with primary matching service and workspace editor live.
- **Key Result 1.2**: Acquire 50 weekly active builders using the platform.
- **Key Result 1.3**: Maintain a user retention rate of >30% by Week 4.

### Objective 2: Establish a High-Signal Growth Loop
- **Key Result 2.1**: Publish 10 build logs on public developer channels (Twitter/Reddit).
- **Key Result 2.2**: Drive 500 visitors to the validation landing page.
- **Key Result 2.3**: Achieve a conversion rate of >8% on email registration capture.

### Objective 3: Optimize Platform Engineering Velocity
- **Key Result 3.1**: Reach a Lighthouse performance score of >90 on mobile and desktop.
- **Key Result 3.2**: Resolve all critical high-priority bugs within 24 hours of reporting.
- **Key Result 3.3**: Configure full CI/CD deployment pipelines on Vercel.

## 🚀 Operational Next Steps
- [ ] Assign owners to each Key Result to enforce accountability.
- [ ] Schedule a bi-weekly OKR review sync meeting.
- [ ] Build a dashboard to track Key Results in real-time.
`;
  }

  if (normalizedTool.includes("cold email") || normalizedTool.includes("outreach email")) {
    return `# ✉️ Cold Outreach Email Sequence — ${startupName}

Tailored email outreach templates for developers, partners, or advisors in the ${primaryIndustry} sector.

---

### Sequence 1: The Short & Direct Approach (Recommended)
**Subject**: Feedback on ${startupName}?

Hi [First Name],

I saw your profile in [Community/GitHub] and noticed your work in ${primaryIndustry} — really impressive.

I'm building ${startupName}, an automated dashboard to simplify workflows for teams. We're launching our private beta soon.

Would you be open to a 5-minute chat to share your feedback? I’d love to see if we can solve any of your current bottlenecks.

Best,
[Your Name]

---

### Sequence 2: The Value-First Approach
**Subject**: Solving the [Pain Point] bottleneck

Hi [First Name],

I noticed you've been working with ${primaryIndustry}. Most builders in this space tell us that configuring infrastructure and manual scripting takes up half their sprint time.

We are building ${startupName} to automate these setups, saving teams up to 15 hours per week.

I’d love to give you early access to our platform for free in exchange for your honest product feedback. 

Are you open to a brief sync next Tuesday or Thursday?

Best,
[Your Name]

## 🚀 Operational Next Steps
- [ ] Tailor brackets (e.g. [First Name]) with recipient details.
- [ ] Prepare a calendar scheduler link (Calendly, Cal.com).
- [ ] Set up an email tracker to monitor open and response rates.
`;
  }

  // General Fallback Template
  return `# 📄 AI Generated Document for ${startupName}
  
This document was generated by the AI Startup Workspace.

## Context Details
${context}

## Strategic Highlights
- **Primary Tool focus**: ${tool.toUpperCase()}
- **Core Sector**: ${primaryIndustry}
- **Value Proposition**: High-performance, product-led execution.

## Next 3 Steps
1. Define your primary metrics and goals for this quarter.
2. Share this draft with teammates to collect feedback.
3. Validate technical assumptions by building a quick code prototype.
`;
}

export function generateHeuristicOutreach(prompt: string): string {
  const senderMatch = prompt.match(/Sender Name:\s*([^\n]+)/i);
  const senderName = senderMatch ? senderMatch[1].trim() : "Builder";
  
  const recipientMatch = prompt.match(/Recipient Name:\s*([^\n]+)/i);
  const recipientName = recipientMatch ? recipientMatch[1].trim() : "there";
  
  const targetSkillsMatch = prompt.match(/Recipient Skills:\s*([^\n]+)/i);
  const targetSkills = targetSkillsMatch ? targetSkillsMatch[1].trim() : "technical stack";
  
  const senderSkillsMatch = prompt.match(/Sender Skills:\s*([^\n]+)/i);
  const senderSkills = senderSkillsMatch ? senderSkillsMatch[1].trim() : "";

  const reasonsMatch = prompt.match(/Synergy Fit Reasons:\s*([^\n]+)/i);
  const reasons = reasonsMatch ? reasonsMatch[1].trim() : "shared interests";

  const cleanRecipientName = recipientName.split(" ")[0] || "there";

  return `Hey ${cleanRecipientName},

I noticed your profile on StartupSync and was really impressed by your background in ${targetSkills.split(",").slice(0, 2).join(", ")}.

I am ${senderName}, currently building in the space with a focus on ${senderSkills ? senderSkills.split(",").slice(0, 2).join(", ") : "product architecture"}. I saw that we have a strong synergy fit due to ${reasons.toLowerCase()}. 

I'd love to connect briefly, swap stories on what we're working on, and explore how we might support each other. Are you open to a quick chat sometime next week?

Best,
${senderName}`;
}

export function generateHeuristicRefinement(
  currentContent: string,
  instruction: string,
  tool: string
): string {
  const lower = instruction.toLowerCase();
  
  let sectionTitle = "AI Refinement Details";
  let content = "";
  
  if (lower.includes("investor") || lower.includes("funding") || lower.includes("ask") || lower.includes("pitch")) {
    sectionTitle = "💰 Investor & Financial Refinement";
    content = `
- **Funding Strategy**: Standardizing the pre-seed round at $500K utilizing a SAFE (Simple Agreement for Future Equity) with a $4M valuation cap.
- **Capital Allocation**: 65% for engineering & product development, 25% for user acquisition (GTM marketing), and 10% for legal & operational overhead.
- **Investor Persona**: Target micro-VCs and active angels who focus on Developer Tools and early SaaS platforms.
`;
  } else if (lower.includes("pricing") || lower.includes("monetization") || lower.includes("model") || lower.includes("price")) {
    sectionTitle = "💳 Pricing & Monetization Optimization";
    content = `
- **Free Tier**: Limited to 3 active projects, basic templates, and standard community support.
- **Pro Tier ($29/month)**: Unlimited documents, advanced AI features, private folders, and webhooks integration.
- **Growth Plan ($79/month)**: Includes API access, custom domains, analytics dashboards, and team collaboration.
- **Enterprise Plan**: Custom SLAs, dedicated support, SSO/SAML, and compliance logs.
`;
  } else if (lower.includes("tech") || lower.includes("stack") || lower.includes("architecture") || lower.includes("code")) {
    sectionTitle = "🛠️ Tech Stack & Engineering Alignment";
    content = `
- **Frontend**: Next.js 14 App Router, TypeScript, Tailwind CSS, Framer Motion (for animations).
- **Backend / Database**: Supabase (Postgres, Row Level Security, Realtime subscriptions).
- **AI Integrations**: Gemini 1.5 Flash API for prompt generation, LangChain for custom workflows.
- **Deployment**: Vercel for the web app, GitHub Actions for automated linting & CI/CD deployment pipelines.
`;
  } else if (lower.includes("gtm") || lower.includes("marketing") || lower.includes("launch") || lower.includes("user")) {
    sectionTitle = "📈 Go-To-Market (GTM) Campaign Strategy";
    content = `
- **Launch Channels**: Product Hunt (schedule for Mid-week, 12:01 AM PST), Hacker News, IndieHackers, and Dev.to.
- **Outreach Loop**: Build-in-public postings logged weekly to attract peer developers.
- **SEO Strategy**: Targeted technical blogs focusing on pain points in ${tool || "this sector"}.
- **KPI Metrics**: Aim for 100 high-intent newsletter/landing page signups within the first 14 days of launch.
`;
  } else {
    sectionTitle = `✨ Refined Guidance`;
    content = `
- **Strategic Direction**: Adjusted document elements to align directly with your request: "${instruction}".
- **Key Suggestion**: Validate these assumptions by running a landing page test or doing 5 customer discovery interviews.
- **Action Item**: Implement changes into the next sprint cycles to measure user interaction.
`;
  }

  // Check if currentContent already has the section to avoid duplicates
  if (currentContent.includes(sectionTitle)) {
    return currentContent;
  }

  return `${currentContent}\n\n## ${sectionTitle}\n${content.trim()}`;
}
