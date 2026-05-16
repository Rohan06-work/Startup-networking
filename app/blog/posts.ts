export type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  content: string[];
};

export const posts: BlogPost[] = [
  {
    id: "1",
    title: "How to find your first 10 core hires as a solo founder",
    excerpt:
      "Scaling a team is hard. Finding the right cultural fit is even harder. Here's our guide to early-stage hiring.",
    category: "Hiring",
    author: "Sarah Chen",
    date: "May 10, 2026",
    readTime: "8 min read",
    content: [
      "Your first ten hires define your startup culture more than any manifesto.",
      "Start with role scorecards: outcomes, constraints, and collaboration patterns. Then recruit for mission fit and execution evidence.",
      "Use a structured loop: sourcing, async work sample, values interview, and paid trial where possible.",
    ],
  },
  {
    id: "2",
    title: "The state of decentralized AI in 2026",
    excerpt:
      "Where is the industry heading? We dive deep into the latest trends in sovereign AI and neural networks.",
    category: "AI Tools",
    author: "Dr. Alex Rivera",
    date: "May 8, 2026",
    readTime: "12 min read",
    content: [
      "The decentralized AI stack is converging around open model governance, edge inference, and verifiable compute.",
      "Winning teams combine model quality with developer ergonomics and predictable cost.",
      "In practice, founders should focus on one real workflow where latency and trust matter.",
    ],
  },
  {
    id: "3",
    title: "Why 'Building in Public' is your best marketing strategy",
    excerpt:
      "Transparency builds trust. Learn how to share your journey and attract a loyal community from day zero.",
    category: "Growth",
    author: "James Wilson",
    date: "May 5, 2026",
    readTime: "6 min read",
    content: [
      "Building in public compounds credibility long before your launch day.",
      "Share decisions, tradeoffs, and lessons, not just wins. People follow conviction and clarity.",
      "Consistency beats virality: a weekly cadence can outperform sporadic polished campaigns.",
    ],
  },
];
