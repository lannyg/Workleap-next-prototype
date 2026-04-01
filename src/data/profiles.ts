// Profile data for the person profile page
// Maps person IDs from users.ts / team.ts to rich profile data

export type WorkHistoryEntry = {
  role: string;
  company: string;
  period: string;
  current?: boolean;
};

export type ProfileData = {
  name: string;
  initials: string;
  pronouns: string;
  role: string;
  department: string;
  location: string;
  timezone: string;
  localTime: string;
  avatarUrl: string;
  reportsTo?: string;
  startDate?: string;
  employmentType: string;
  email: string;
  slackHandle: string;
  officeNumber?: string;
  workHours: string;
  preferredContact: string;
  skills: string[];
  workHistory: WorkHistoryEntry[];
  education?: string;
  directReports?: { name: string; initials: string; role: string; avatarUrl: string }[];
  teammates?: { name: string; initials: string; role: string; avatarUrl: string }[];
  previousRole?: { title: string; period: string };
  workingWithMe?: string;
  bio: string;
  interests: string[];
  linkedin?: string;
  github?: string;
  privateMemos: string[];
  aiSignals: string[];
  accolades: { text: string; from: string; date: string }[];
  badges?: { label: string; sublabel?: string; type: "tenure" | "award" | "culture" }[];
  connections: string[];
};

// ─── Manager Profiles ──────────────────────────────────────────────────────────

const sarahChen: ProfileData = {
  name: "Sarah Chen",
  initials: "SC",
  pronouns: "she/her",
  role: "Product Team Lead",
  department: "Product",
  location: "San Francisco, CA",
  timezone: "America/Los_Angeles",
  localTime: "9:32 AM PST",
  avatarUrl: "https://i.pravatar.cc/80?img=47",
  reportsTo: "Diana Morales",
  startDate: "Sep 2023",
  employmentType: "Full-time",
  email: "sarah.chen@workleap.com",
  slackHandle: "@sarah.chen",
  workHours: "9am–6pm PST",
  preferredContact: "Slack DM",
  skills: ["Product Strategy", "Team Leadership", "Agile", "User Research", "Roadmap Planning", "Stakeholder Management"],
  workHistory: [
    { role: "Product Team Lead", company: "Workleap", period: "Sep 2023 – Present", current: true },
    { role: "Senior Product Manager", company: "Figma", period: "2021 – 2023" },
    { role: "Product Manager", company: "Notion", period: "2019 – 2021" },
  ],
  education: "MBA, Stanford University",
  directReports: [
    { name: "Jordan Lee", initials: "JL", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=33" },
    { name: "Marcus Rivera", initials: "MR", role: "Senior Engineer", avatarUrl: "https://i.pravatar.cc/80?img=12" },
    { name: "Priya Sharma", initials: "PS", role: "Product Designer", avatarUrl: "https://i.pravatar.cc/80?img=45" },
    { name: "Alex Park", initials: "AP", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=68" },
    { name: "Nina Torres", initials: "NT", role: "QA Lead", avatarUrl: "https://i.pravatar.cc/80?img=44" },
  ],
  workingWithMe: "I believe in transparent communication and giving people the space to do their best work. I prefer async updates for status and save meetings for decisions. If something is blocking you, tell me early — I'd rather help clear it than hear about it late. I do a weekly written recap for the team every Friday.",
  bio: "Product leader who thrives at the intersection of user empathy and engineering execution. I joined Workleap because I believe manager tools should feel as intuitive as the consumer products we use daily. Outside work, I'm a competitive rock climber and amateur ceramicist.",
  interests: ["Rock climbing", "Ceramics", "Science fiction", "Cooking"],
  linkedin: "linkedin.com/in/sarahchen",
  privateMemos: [
    "Sarah mentioned wanting to eventually move into a VP Product role — keep an eye on growth opportunities.",
    "Prefers direct feedback over sandwich method.",
  ],
  aiSignals: [
    "Team on track for Q1 release — all signals clear this week.",
    "Sarah's 1:1 attendance with her reports is 100% over the last 6 months.",
  ],
  accolades: [
    { text: "Sarah's product instincts saved us 3 weeks of rework on the Signals feature.", from: "Diana Morales", date: "Mar 2026" },
    { text: "Best onboarding experience I've ever had — Sarah made week one feel purposeful.", from: "Alex Park", date: "Dec 2025" },
    { text: "Consistently the most prepared person in every meeting she's in.", from: "Marcus Rivera", date: "Nov 2025" },
  ],
  badges: [
    { label: "2 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Ship It", sublabel: "Signals v2 launch", type: "award" },
    { label: "Culture Champion", sublabel: "Q4 2025", type: "culture" },
  ],
  connections: ["Diana Morales", "Tom Nguyen", "Raj Patel"],
};

const tomNguyen: ProfileData = {
  name: "Tom Nguyen",
  initials: "TN",
  pronouns: "he/him",
  role: "Design Lead",
  department: "Design",
  location: "Portland, OR",
  timezone: "America/Los_Angeles",
  localTime: "9:32 AM PST",
  avatarUrl: "https://i.pravatar.cc/80?img=11",
  reportsTo: "Diana Morales",
  startDate: "Mar 2024",
  employmentType: "Full-time",
  email: "tom.nguyen@workleap.com",
  slackHandle: "@tom.nguyen",
  workHours: "10am–7pm PST",
  preferredContact: "Slack DM",
  skills: ["Design Systems", "Figma", "User Research", "Prototyping", "Design Leadership", "Accessibility"],
  workHistory: [
    { role: "Design Lead", company: "Workleap", period: "Mar 2024 – Present", current: true },
    { role: "Senior Designer", company: "Stripe", period: "2021 – 2024" },
    { role: "Product Designer", company: "Airbnb", period: "2018 – 2021" },
  ],
  education: "BFA Visual Communication, RISD",
  directReports: [
    { name: "Lena Okafor", initials: "LO", role: "Product Designer", avatarUrl: "https://i.pravatar.cc/80?img=25" },
  ],
  workingWithMe: "I'm visual-first — if you can show me a sketch or prototype, I'll give you better feedback than from a doc. I block mornings for deep work, so reach me after 1pm for non-urgent things. I care a lot about craft and I'll push back on 'good enough' when I think we can do better.",
  bio: "Design-obsessed leader focused on making complex enterprise tools feel simple. Spent the last 6 years at Stripe and Airbnb refining my belief that good design is invisible. I'm building the design practice at Workleap from the ground up.",
  interests: ["Typography", "Architecture", "Film photography", "Trail running"],
  linkedin: "linkedin.com/in/tomnguyen",
  github: "github.com/tomn-design",
  privateMemos: [
    "Tom is very protective of his team — approach design feedback through him, not around him.",
  ],
  aiSignals: [
    "Lena had an unusually quiet week — may be worth a check-in.",
  ],
  accolades: [
    { text: "Tom's design system overhaul cut our component inconsistency by 60%.", from: "Sarah Chen", date: "Feb 2026" },
    { text: "Incredible eye for detail — caught a usability issue no one else saw.", from: "Priya Sharma", date: "Jan 2026" },
  ],
  badges: [
    { label: "1 Year", sublabel: "at Workleap", type: "tenure" },
    { label: "Design Excellence", sublabel: "Design system v2", type: "award" },
  ],
  connections: ["Sarah Chen", "Diana Morales", "Priya Sharma"],
};

const dianaMorales: ProfileData = {
  name: "Diana Morales",
  initials: "DM",
  pronouns: "she/her",
  role: "VP of Engineering",
  department: "Engineering",
  location: "New York, NY",
  timezone: "America/New_York",
  localTime: "12:32 PM EST",
  avatarUrl: "https://i.pravatar.cc/80?img=48",
  startDate: "Jan 2022",
  employmentType: "Full-time",
  email: "diana.morales@workleap.com",
  slackHandle: "@diana.morales",
  officeNumber: "NYC-402",
  workHours: "8am–5pm EST",
  preferredContact: "Email for decisions, Slack for quick questions",
  skills: ["Engineering Leadership", "Org Design", "Strategic Planning", "Scaling Teams", "Executive Communication", "Technical Architecture"],
  workHistory: [
    { role: "VP of Engineering", company: "Workleap", period: "Jan 2022 – Present", current: true },
    { role: "Director of Engineering", company: "Datadog", period: "2019 – 2022" },
    { role: "Engineering Manager", company: "Google", period: "2015 – 2019" },
  ],
  education: "MS Computer Science, MIT",
  directReports: [
    { name: "James Whitfield", initials: "JW", role: "Engineering Manager, Platform", avatarUrl: "https://i.pravatar.cc/80?img=52" },
    { name: "Mei-Lin Chang", initials: "MC", role: "Engineering Manager, Mobile", avatarUrl: "https://i.pravatar.cc/80?img=27" },
    { name: "Carlos Gutierrez", initials: "CG", role: "Engineering Manager, Infrastructure", avatarUrl: "https://i.pravatar.cc/80?img=14" },
    { name: "Aisha Robinson", initials: "AR", role: "Engineering Manager, Data", avatarUrl: "https://i.pravatar.cc/80?img=20" },
    { name: "Sarah Chen", initials: "SC", role: "Product Team Lead", avatarUrl: "https://i.pravatar.cc/80?img=47" },
  ],
  workingWithMe: "I make decisions quickly when I have the right data. Bring me options with tradeoffs, not open-ended problems. I do skip-levels monthly and take them seriously — don't prep your reports to tell me everything's fine. I'd rather hear the hard truth early.",
  bio: "Engineering executive who has scaled orgs from 20 to 200. I believe the best engineering cultures are built on psychological safety and clear expectations. Before Workleap, I led platform engineering at Datadog through their hypergrowth phase.",
  interests: ["Marathon running", "Board games", "Mentoring first-time managers", "Latin jazz"],
  linkedin: "linkedin.com/in/dianamorales",
  privateMemos: [
    "Diana is navigating post-reorg uncertainty — be sensitive to the pressure she's under from the board.",
    "She values managers who bring solutions, not just problems.",
  ],
  aiSignals: [
    "Infrastructure attrition is a top concern — 3 departures in 6 months.",
    "Engagement scores dropped across all 4 engineering teams.",
    "Cross-team tension between Platform and Data over API ownership.",
  ],
  accolades: [
    { text: "Diana's leadership through the reorg was steady and humane — I always felt informed.", from: "Carlos Gutierrez", date: "Mar 2026" },
    { text: "Best skip-level manager I've ever had. She actually listens.", from: "Jordan Lee", date: "Feb 2026" },
  ],
  badges: [
    { label: "4 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Org Builder", sublabel: "Scaled eng 3x", type: "award" },
    { label: "Mentor of the Year", sublabel: "2025", type: "culture" },
  ],
  connections: ["Raj Patel", "Maya Rodriguez", "Sarah Chen", "Tom Nguyen"],
};

const rajPatel: ProfileData = {
  name: "Raj Patel",
  initials: "RP",
  pronouns: "he/him",
  role: "Customer Success Director",
  department: "Customer Success",
  location: "Chicago, IL",
  timezone: "America/Chicago",
  localTime: "11:32 AM CST",
  avatarUrl: "https://i.pravatar.cc/80?img=69",
  reportsTo: "Diana Morales",
  startDate: "Jun 2022",
  employmentType: "Full-time",
  email: "raj.patel@workleap.com",
  slackHandle: "@raj.patel",
  workHours: "8am–5pm CST",
  preferredContact: "Slack",
  skills: ["Customer Success", "Account Management", "Team Scaling", "Retention Strategy", "Executive Relationships", "Renewals"],
  workHistory: [
    { role: "Customer Success Director", company: "Workleap", period: "Jun 2022 – Present", current: true },
    { role: "Senior CSM Manager", company: "Salesforce", period: "2019 – 2022" },
    { role: "Customer Success Manager", company: "HubSpot", period: "2016 – 2019" },
  ],
  education: "BA Business Administration, University of Michigan",
  directReports: [
    { name: "Emma Walsh", initials: "EW", role: "Senior CSM", avatarUrl: "https://i.pravatar.cc/80?img=5" },
    { name: "Derek Huang", initials: "DH", role: "CSM", avatarUrl: "https://i.pravatar.cc/80?img=53" },
    { name: "Sophia Martinez", initials: "SM", role: "CSM", avatarUrl: "https://i.pravatar.cc/80?img=23" },
    { name: "Rachel Kim", initials: "RK", role: "Senior CSM", avatarUrl: "https://i.pravatar.cc/80?img=9" },
    { name: "Olivia Taylor", initials: "OT", role: "Senior CSM", avatarUrl: "https://i.pravatar.cc/80?img=32" },
  ],
  workingWithMe: "I manage a large team, so I rely on bi-weekly 1:1s and weekly written updates. If something is urgent, Slack me directly — don't wait for our next 1:1. I trust my senior people to run independently and spend more coaching time with newer team members.",
  bio: "Built and scaled customer success teams from 3 to 15+. I believe the best CS teams are proactive, not reactive — we should know about a churn risk before the customer does. Joined Workleap to bring enterprise-grade CS practices to a product I genuinely love using.",
  interests: ["Cricket", "Chicago deep dish debates", "Podcasts", "Volunteering"],
  linkedin: "linkedin.com/in/rajpatel",
  privateMemos: [
    "Raj is stretched thin with 15 reports — the availability pulse score confirms it.",
    "He's quietly exploring a team lead promotion for Olivia to create a layer.",
  ],
  aiSignals: [
    "Marcus Johnson may be disengaging — performance declined over 6 weeks.",
    "Two of Kate's healthcare accounts at churn risk — $300K ARR.",
    "Team pulse: manager availability scored 58, below benchmark.",
  ],
  accolades: [
    { text: "Raj built a CS culture that actually puts customers first. Rare.", from: "Diana Morales", date: "Mar 2026" },
    { text: "Even with 15 reports, he makes every 1:1 feel focused and valuable.", from: "Sophia Martinez", date: "Feb 2026" },
  ],
  badges: [
    { label: "3 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Retention Hero", sublabel: "95% renewal rate", type: "award" },
  ],
  connections: ["Diana Morales", "Maya Rodriguez", "Sarah Chen"],
};

const mayaRodriguez: ProfileData = {
  name: "Maya Rodriguez",
  initials: "MR",
  pronouns: "she/her",
  role: "Head of People",
  department: "People",
  location: "Austin, TX",
  timezone: "America/Chicago",
  localTime: "11:32 AM CST",
  avatarUrl: "https://i.pravatar.cc/80?img=29",
  startDate: "Feb 2023",
  employmentType: "Full-time",
  email: "maya.rodriguez@workleap.com",
  slackHandle: "@maya.rodriguez",
  workHours: "9am–6pm CST",
  preferredContact: "Email for sensitive topics, Slack for everything else",
  skills: ["People Strategy", "Org Development", "DEI", "Compensation & Benefits", "Employee Relations", "People Analytics"],
  workHistory: [
    { role: "Head of People", company: "Workleap", period: "Feb 2023 – Present", current: true },
    { role: "Senior People Partner", company: "Stripe", period: "2020 – 2023" },
    { role: "HR Business Partner", company: "LinkedIn", period: "2017 – 2020" },
  ],
  education: "MA Industrial-Organizational Psychology, Columbia University",
  directReports: [
    { name: "Claire Dubois", initials: "CD", role: "People Operations Manager", avatarUrl: "https://i.pravatar.cc/80?img=38" },
    { name: "Jason Park", initials: "JP", role: "People Analytics Lead", avatarUrl: "https://i.pravatar.cc/80?img=64" },
  ],
  workingWithMe: "I'm a data-informed people leader — bring me the numbers alongside the narrative. I handle sensitive information with discretion and expect the same from my team. My door is always open for confidential conversations, but put non-urgent things in writing so I can triage effectively.",
  bio: "People leader who believes HR should be a strategic function, not an admin one. I'm building the people infrastructure at Workleap to support rapid scaling while preserving what makes our culture special. Former I/O psychologist who still geeks out over organizational dynamics.",
  interests: ["Organizational psychology", "Texas BBQ", "Yoga", "True crime podcasts"],
  linkedin: "linkedin.com/in/mayarodriguez",
  privateMemos: [
    "Maya has board visibility and takes the equity/pay gap issues very seriously — don't treat it as a checkbox.",
  ],
  aiSignals: [
    "Attrition accelerating — 7 departures this quarter vs 3 last.",
    "Onboarding NPS dropped from 72 to 58.",
    "Gender pay gap in engineering widened to 6.2%.",
  ],
  accolades: [
    { text: "Maya overhauled our benefits program and saved us $200K without reducing coverage. Brilliant.", from: "Diana Morales", date: "Jan 2026" },
    { text: "The new manager development program is the best investment we've made in people this year.", from: "Sarah Chen", date: "Dec 2025" },
  ],
  badges: [
    { label: "3 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "People Champion", sublabel: "Benefits overhaul", type: "culture" },
  ],
  connections: ["Diana Morales", "Raj Patel", "Claire Dubois"],
};

// ─── Team Member Profiles (Sarah's team) ───────────────────────────────────────

const jordanLee: ProfileData = {
  name: "Jordan Lee",
  initials: "JL",
  pronouns: "they/them",
  role: "Engineer",
  department: "Product Engineering",
  location: "Seattle, WA",
  timezone: "America/Los_Angeles",
  localTime: "9:32 AM PST",
  avatarUrl: "https://i.pravatar.cc/80?img=33",
  reportsTo: "Sarah Chen",
  startDate: "Jul 2025",
  employmentType: "Full-time",
  email: "jordan.lee@workleap.com",
  slackHandle: "@jordan.lee",
  workHours: "9am–5pm PST",
  preferredContact: "Slack",
  skills: ["React", "TypeScript", "Node.js", "GraphQL", "Testing", "CI/CD"],
  workHistory: [
    { role: "Engineer", company: "Workleap", period: "Jul 2025 – Present", current: true },
    { role: "Junior Engineer", company: "Vercel", period: "2023 – 2025" },
  ],
  education: "BS Computer Science, University of Washington",
  teammates: [
    { name: "Marcus Rivera", initials: "MR", role: "Senior Engineer", avatarUrl: "https://i.pravatar.cc/80?img=12" },
    { name: "Priya Sharma", initials: "PS", role: "Product Designer", avatarUrl: "https://i.pravatar.cc/80?img=45" },
    { name: "Alex Park", initials: "AP", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=68" },
    { name: "Nina Torres", initials: "NT", role: "QA Lead", avatarUrl: "https://i.pravatar.cc/80?img=44" },
  ],
  bio: "Full-stack engineer who loves building tools that help people work better. I'm drawn to hard problems at the intersection of data and UX. Still early in my career but committed to growing fast.",
  interests: ["Open source", "Board games", "Hiking", "Mechanical keyboards"],
  github: "github.com/jordanlee",
  privateMemos: [
    "Jordan's meeting load spiked this week — multiple patterns shifted at once.",
  ],
  aiSignals: [
    "High meeting load, goal at risk, missed 1:1s this week.",
  ],
  accolades: [
    { text: "Jordan ramped incredibly fast — shipping production code in week 2.", from: "Sarah Chen", date: "Aug 2025" },
    { text: "Great pair programming partner. Patient and thorough.", from: "Marcus Rivera", date: "Jan 2026" },
  ],
  badges: [
    { label: "8 Months", sublabel: "at Workleap", type: "tenure" },
  ],
  connections: ["Marcus Rivera", "Alex Park"],
};

const marcusRivera: ProfileData = {
  name: "Marcus Rivera",
  initials: "MR",
  pronouns: "he/him",
  role: "Senior Engineer",
  department: "Product Engineering",
  location: "Austin, TX",
  timezone: "America/Chicago",
  localTime: "11:32 AM CST",
  avatarUrl: "https://i.pravatar.cc/80?img=12",
  reportsTo: "Sarah Chen",
  startDate: "Mar 2024",
  employmentType: "Full-time",
  email: "marcus.rivera@workleap.com",
  slackHandle: "@marcus.rivera",
  workHours: "8am–4pm CST",
  preferredContact: "Slack (async preferred)",
  skills: ["System Design", "TypeScript", "Go", "PostgreSQL", "Performance Optimization", "Mentoring"],
  workHistory: [
    { role: "Senior Engineer", company: "Workleap", period: "Mar 2024 – Present", current: true },
    { role: "Engineer", company: "Shopify", period: "2021 – 2024" },
    { role: "Junior Engineer", company: "Twilio", period: "2019 – 2021" },
  ],
  education: "BS Computer Engineering, UT Austin",
  teammates: [
    { name: "Jordan Lee", initials: "JL", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=33" },
    { name: "Priya Sharma", initials: "PS", role: "Product Designer", avatarUrl: "https://i.pravatar.cc/80?img=45" },
    { name: "Alex Park", initials: "AP", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=68" },
    { name: "Nina Torres", initials: "NT", role: "QA Lead", avatarUrl: "https://i.pravatar.cc/80?img=44" },
  ],
  workingWithMe: "I'm async-first. I write long, detailed PRs and expect the same from reviewers. I block the first 3 hours of my day for deep work — no meetings before 11am. I pair well with Priya on design-engineering handoffs.",
  bio: "Backend-leaning fullstack engineer with a passion for performance and clean architecture. I care deeply about developer experience and believe great tools make great teams. Proud async advocate.",
  interests: ["Barbecue", "Retro gaming", "Cycling", "Reading sci-fi"],
  github: "github.com/marcusrivera",
  privateMemos: [
    "Collaboration with Priya went silent 9 days ago — atypical.",
  ],
  aiSignals: [
    "Collaboration gap with Priya — no interaction in 9 days.",
  ],
  accolades: [
    { text: "Marcus's API redesign cut our response times by 40%. World-class work.", from: "Sarah Chen", date: "Feb 2026" },
    { text: "Always the first to help when someone's stuck. A true team player.", from: "Jordan Lee", date: "Dec 2025" },
  ],
  badges: [
    { label: "2 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Performance Wizard", sublabel: "API redesign", type: "award" },
  ],
  connections: ["Priya Sharma", "Jordan Lee", "Nina Torres"],
};

const priyaSharma: ProfileData = {
  name: "Priya Sharma",
  initials: "PS",
  pronouns: "she/her",
  role: "Product Designer",
  department: "Design",
  location: "Toronto, ON",
  timezone: "America/Toronto",
  localTime: "12:32 PM EST",
  avatarUrl: "https://i.pravatar.cc/80?img=45",
  reportsTo: "Sarah Chen",
  startDate: "Sep 2024",
  employmentType: "Full-time",
  email: "priya.sharma@workleap.com",
  slackHandle: "@priya.sharma",
  workHours: "9am–6pm EST",
  preferredContact: "Slack",
  skills: ["Product Design", "Figma", "User Research", "Prototyping", "Design Systems", "Interaction Design"],
  workHistory: [
    { role: "Product Designer", company: "Workleap", period: "Sep 2024 – Present", current: true },
    { role: "UX Designer", company: "Shopify", period: "2022 – 2024" },
    { role: "Junior Designer", company: "Wealthsimple", period: "2020 – 2022" },
  ],
  education: "BDes Interaction Design, OCAD University",
  teammates: [
    { name: "Jordan Lee", initials: "JL", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=33" },
    { name: "Marcus Rivera", initials: "MR", role: "Senior Engineer", avatarUrl: "https://i.pravatar.cc/80?img=12" },
    { name: "Alex Park", initials: "AP", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=68" },
    { name: "Nina Torres", initials: "NT", role: "QA Lead", avatarUrl: "https://i.pravatar.cc/80?img=44" },
  ],
  workingWithMe: "I'm very active in Slack and like to share work-in-progress early and often. Don't wait for a polished handoff — I prefer collaborative iteration. I work closely with Marcus on design-eng handoffs.",
  bio: "Product designer who believes in designing for the messy reality of how people actually work, not the ideal. I love the overlap between design and data — every pixel should be earned by evidence. Toronto-based, fueled by chai and curiosity.",
  interests: ["Illustration", "Chai tasting", "Rock climbing", "Urban sketching"],
  linkedin: "linkedin.com/in/priyasharma",
  privateMemos: [
    "Priya has been unusually quiet — that's atypical for her high Slack activity.",
  ],
  aiSignals: [
    "Slack activity dropped significantly. Collaboration with Marcus went silent.",
  ],
  accolades: [
    { text: "Priya's redesign of our signal cards was a masterclass in information hierarchy.", from: "Tom Nguyen", date: "Mar 2026" },
    { text: "Easiest design-engineering collaboration I've ever had.", from: "Marcus Rivera", date: "Jan 2026" },
  ],
  badges: [
    { label: "1.5 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Design Star", sublabel: "Signal cards redesign", type: "award" },
  ],
  connections: ["Marcus Rivera", "Tom Nguyen", "Sarah Chen"],
};

const alexPark: ProfileData = {
  name: "Alex Park",
  initials: "AP",
  pronouns: "he/him",
  role: "Engineer",
  department: "Product Engineering",
  location: "San Francisco, CA",
  timezone: "America/Los_Angeles",
  localTime: "9:32 AM PST",
  avatarUrl: "https://i.pravatar.cc/80?img=68",
  reportsTo: "Sarah Chen",
  startDate: "Nov 2025",
  employmentType: "Full-time",
  email: "alex.park@workleap.com",
  slackHandle: "@alex.park",
  workHours: "10am–7pm PST",
  preferredContact: "Slack",
  skills: ["React", "TypeScript", "CSS", "Accessibility", "Frontend Performance"],
  workHistory: [
    { role: "Engineer", company: "Workleap", period: "Nov 2025 – Present", current: true },
    { role: "Frontend Developer", company: "Linear", period: "2023 – 2025" },
  ],
  education: "BS Computer Science, UC Berkeley",
  teammates: [
    { name: "Jordan Lee", initials: "JL", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=33" },
    { name: "Marcus Rivera", initials: "MR", role: "Senior Engineer", avatarUrl: "https://i.pravatar.cc/80?img=12" },
    { name: "Priya Sharma", initials: "PS", role: "Product Designer", avatarUrl: "https://i.pravatar.cc/80?img=45" },
    { name: "Nina Torres", initials: "NT", role: "QA Lead", avatarUrl: "https://i.pravatar.cc/80?img=44" },
  ],
  bio: "Frontend engineer with a passion for accessible, performant interfaces. Still ramping at Workleap but excited about the product vision. Previously at Linear, where I learned to love tight feedback loops between design and engineering.",
  interests: ["Accessibility advocacy", "Pixel art", "Coffee brewing", "Skateboarding"],
  github: "github.com/alexpark",
  privateMemos: [
    "Alex is presenting to leadership in 2 weeks — Sarah's feedback on the presentation is overdue.",
  ],
  aiSignals: [
    "Feedback commitment from Sarah is overdue. Presenting to leadership soon.",
  ],
  accolades: [
    { text: "Alex brought accessibility expertise we were missing. Already making an impact.", from: "Sarah Chen", date: "Jan 2026" },
  ],
  badges: [
    { label: "4 Months", sublabel: "at Workleap", type: "tenure" },
  ],
  connections: ["Jordan Lee", "Marcus Rivera"],
};

const ninaTorres: ProfileData = {
  name: "Nina Torres",
  initials: "NT",
  pronouns: "she/her",
  role: "QA Lead",
  department: "Product Engineering",
  location: "Miami, FL",
  timezone: "America/New_York",
  localTime: "12:32 PM EST",
  avatarUrl: "https://i.pravatar.cc/80?img=44",
  reportsTo: "Sarah Chen",
  startDate: "Mar 2023",
  employmentType: "Full-time",
  email: "nina.torres@workleap.com",
  slackHandle: "@nina.torres",
  workHours: "8am–4pm EST",
  preferredContact: "Slack or email",
  skills: ["Test Automation", "Playwright", "CI/CD", "Quality Strategy", "Release Management", "Performance Testing"],
  workHistory: [
    { role: "QA Lead", company: "Workleap", period: "Mar 2023 – Present", current: true },
    { role: "Senior QA Engineer", company: "Atlassian", period: "2019 – 2023" },
    { role: "QA Engineer", company: "Spotify", period: "2016 – 2019" },
  ],
  education: "BS Software Engineering, FIU",
  teammates: [
    { name: "Jordan Lee", initials: "JL", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=33" },
    { name: "Marcus Rivera", initials: "MR", role: "Senior Engineer", avatarUrl: "https://i.pravatar.cc/80?img=12" },
    { name: "Priya Sharma", initials: "PS", role: "Product Designer", avatarUrl: "https://i.pravatar.cc/80?img=45" },
    { name: "Alex Park", initials: "AP", role: "Engineer", avatarUrl: "https://i.pravatar.cc/80?img=68" },
  ],
  workingWithMe: "I'm detail-oriented and I'll catch things others miss — that's my job. I care about shipping quality, not shipping fast. Give me test specs early and I'll save us rework downstream.",
  bio: "Quality engineering leader who believes testing is a design decision, not an afterthought. Just shipped a test automation framework that reduced our regression cycle from 3 days to 4 hours. Proud of building quality culture, not just quality gates.",
  interests: ["Salsa dancing", "Gardening", "Puzzle games", "Cooking Cuban food"],
  linkedin: "linkedin.com/in/ninatorres",
  privateMemos: [
    "Nina just shipped the test automation framework — a significant milestone worth celebrating.",
  ],
  aiSignals: [
    "Shipped test automation framework — milestone completed.",
  ],
  accolades: [
    { text: "Nina's test automation framework is a game-changer. Regression cycle went from 3 days to 4 hours.", from: "Sarah Chen", date: "Mar 2026" },
    { text: "The most thorough QA professional I've worked with. Sets the standard.", from: "Marcus Rivera", date: "Feb 2026" },
    { text: "Nina caught a critical bug before release that would have affected 10K users. Saved us.", from: "Diana Morales", date: "Nov 2025" },
  ],
  badges: [
    { label: "3 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Ship It", sublabel: "Test automation framework", type: "award" },
    { label: "Quality Guardian", sublabel: "Zero production incidents", type: "culture" },
  ],
  connections: ["Marcus Rivera", "Sarah Chen", "Jordan Lee"],
};

// ─── Tom's Team ─────────────────────────────────────────────────────────────────

const lenaOkafor: ProfileData = {
  name: "Lena Okafor",
  initials: "LO",
  pronouns: "she/her",
  role: "Product Designer",
  department: "Design",
  location: "Vancouver, BC",
  timezone: "America/Los_Angeles",
  localTime: "9:32 AM PST",
  avatarUrl: "https://i.pravatar.cc/80?img=25",
  reportsTo: "Tom Nguyen",
  startDate: "Sep 2025",
  employmentType: "Full-time",
  email: "lena.okafor@workleap.com",
  slackHandle: "@lena.okafor",
  workHours: "9am–5pm PST",
  preferredContact: "Slack",
  skills: ["UI Design", "Figma", "User Testing", "Wireframing", "Visual Design"],
  workHistory: [
    { role: "Product Designer", company: "Workleap", period: "Sep 2025 – Present", current: true },
    { role: "Junior Designer", company: "Canva", period: "2023 – 2025" },
  ],
  education: "BDes Communication Design, Emily Carr University",
  bio: "Designer with a background in visual communication. Still finding my rhythm at Workleap, but loving the product space. I'm passionate about making enterprise tools feel human and approachable.",
  interests: ["Illustration", "Baking", "Hiking", "Photography"],
  privateMemos: [
    "Lena had an unusually quiet week — Slack down 45%, skipped design critique.",
  ],
  aiSignals: [
    "Unusually quiet week — may warrant a check-in.",
  ],
  accolades: [
    { text: "Lena's onboarding redesign concepts were fresh and creative. Promising start.", from: "Tom Nguyen", date: "Dec 2025" },
  ],
  badges: [
    { label: "6 Months", sublabel: "at Workleap", type: "tenure" },
  ],
  connections: ["Tom Nguyen", "Priya Sharma"],
};

// ─── Diana's Team (managers) ────────────────────────────────────────────────────

const jamesWhitfield: ProfileData = {
  name: "James Whitfield",
  initials: "JW",
  pronouns: "he/him",
  role: "Engineering Manager, Platform",
  department: "Engineering — Platform",
  location: "Boston, MA",
  timezone: "America/New_York",
  localTime: "12:32 PM EST",
  avatarUrl: "https://i.pravatar.cc/80?img=52",
  reportsTo: "Diana Morales",
  startDate: "Mar 2023",
  employmentType: "Full-time",
  email: "james.whitfield@workleap.com",
  slackHandle: "@james.whitfield",
  workHours: "9am–6pm EST",
  preferredContact: "Slack",
  skills: ["Platform Engineering", "Distributed Systems", "Team Management", "Technical Architecture", "Kotlin", "AWS"],
  workHistory: [
    { role: "Engineering Manager, Platform", company: "Workleap", period: "Mar 2023 – Present", current: true },
    { role: "Staff Engineer", company: "Stripe", period: "2019 – 2023" },
    { role: "Senior Engineer", company: "Amazon", period: "2016 – 2019" },
  ],
  education: "MS Computer Science, Georgia Tech",
  bio: "Engineering manager who came up through the IC track. I manage 8 engineers on the Platform team and care deeply about building reliable, scalable systems. Still getting comfortable with the people management side — it's a different kind of hard problem.",
  interests: ["Chess", "Home automation", "Woodworking", "Sci-fi"],
  github: "github.com/jwhitfield",
  privateMemos: [
    "James may be avoiding a necessary performance conversation on his team.",
  ],
  aiSignals: [
    "Performance gap on his team — engineer missed 3 consecutive sprints, no formal action taken.",
  ],
  accolades: [
    { text: "James's platform reliability improvements gave us 99.99% uptime last quarter.", from: "Diana Morales", date: "Jan 2026" },
  ],
  badges: [
    { label: "3 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Reliability Champion", sublabel: "99.99% uptime", type: "award" },
  ],
  connections: ["Diana Morales", "Mei-Lin Chang", "Carlos Gutierrez"],
};

const meiLinChang: ProfileData = {
  name: "Mei-Lin Chang",
  initials: "MC",
  pronouns: "she/her",
  role: "Engineering Manager, Mobile",
  department: "Engineering — Mobile",
  location: "San Francisco, CA",
  timezone: "America/Los_Angeles",
  localTime: "9:32 AM PST",
  avatarUrl: "https://i.pravatar.cc/80?img=27",
  reportsTo: "Diana Morales",
  startDate: "Mar 2024",
  employmentType: "Full-time",
  email: "meilin.chang@workleap.com",
  slackHandle: "@meilin.chang",
  workHours: "9am–6pm PST",
  preferredContact: "Slack or in-person",
  skills: ["Mobile Engineering", "iOS", "Android", "Release Management", "Cross-functional Leadership", "Swift"],
  workHistory: [
    { role: "Engineering Manager, Mobile", company: "Workleap", period: "Mar 2024 – Present", current: true },
    { role: "Senior Mobile Engineer", company: "Uber", period: "2020 – 2024" },
    { role: "iOS Developer", company: "Lyft", period: "2017 – 2020" },
  ],
  education: "BS Computer Science, Stanford University",
  bio: "Mobile engineering leader with deep experience in consumer-scale apps. I manage 6 engineers and run a tight ship on releases. I believe in empowering my team to make decisions close to the code and stepping in only when needed.",
  interests: ["Trail running", "Bouldering", "Asian cooking", "Jazz"],
  linkedin: "linkedin.com/in/meilinchang",
  privateMemos: [],
  aiSignals: [
    "Release branch cut going smoothly — all on track.",
  ],
  accolades: [
    { text: "Mei-Lin's mobile releases are the smoothest in the org. Consistently excellent.", from: "Diana Morales", date: "Feb 2026" },
    { text: "She creates an environment where people do their best work. I've grown more under Mei-Lin than any other manager.", from: "Anonymous skip-level", date: "Jan 2026" },
  ],
  badges: [
    { label: "2 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Ship It", sublabel: "Mobile v3 launch", type: "award" },
    { label: "People First", sublabel: "Top manager score", type: "culture" },
  ],
  connections: ["Diana Morales", "James Whitfield", "Sarah Chen"],
};

const carlosGutierrez: ProfileData = {
  name: "Carlos Gutierrez",
  initials: "CG",
  pronouns: "he/him",
  role: "Engineering Manager, Infrastructure",
  department: "Engineering — Infrastructure",
  location: "Denver, CO",
  timezone: "America/Denver",
  localTime: "10:32 AM MST",
  avatarUrl: "https://i.pravatar.cc/80?img=14",
  reportsTo: "Diana Morales",
  startDate: "Mar 2022",
  employmentType: "Full-time",
  email: "carlos.gutierrez@workleap.com",
  slackHandle: "@carlos.gutierrez",
  workHours: "8am–5pm MST",
  preferredContact: "Slack",
  skills: ["Infrastructure", "Kubernetes", "AWS", "Terraform", "SRE", "Team Management", "On-Call Operations"],
  workHistory: [
    { role: "Engineering Manager, Infrastructure", company: "Workleap", period: "Mar 2022 – Present", current: true },
    { role: "Senior SRE", company: "Netflix", period: "2018 – 2022" },
    { role: "DevOps Engineer", company: "GitHub", period: "2015 – 2018" },
  ],
  education: "BS Computer Science, CU Boulder",
  bio: "Infrastructure engineering leader who believes reliability is a feature. I've been at Workleap the longest of any engineering manager, and I take pride in the systems my team has built. Going through a tough stretch with attrition but committed to getting through it.",
  interests: ["Mountain biking", "Homebrewing", "Board games", "Backcountry skiing"],
  github: "github.com/carlosg",
  privateMemos: [
    "Third departure in 6 months — Carlos's team is under real strain.",
    "Watch for burnout signals from Carlos himself.",
  ],
  aiSignals: [
    "Third engineer departing — team down to 4 from 7. On-call rotation unsustainable.",
  ],
  accolades: [
    { text: "Carlos held the infrastructure team together through a brutal attrition cycle. Deeply respected.", from: "Diana Morales", date: "Mar 2026" },
    { text: "Our infrastructure has never been more reliable. That's Carlos.", from: "James Whitfield", date: "Dec 2025" },
  ],
  badges: [
    { label: "4 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Iron Foundation", sublabel: "99.99% uptime", type: "award" },
    { label: "Resilience", sublabel: "Team through adversity", type: "culture" },
  ],
  connections: ["Diana Morales", "James Whitfield", "Aisha Robinson"],
};

const aishaRobinson: ProfileData = {
  name: "Aisha Robinson",
  initials: "AR",
  pronouns: "she/her",
  role: "Engineering Manager, Data",
  department: "Engineering — Data",
  location: "Atlanta, GA",
  timezone: "America/New_York",
  localTime: "12:32 PM EST",
  avatarUrl: "https://i.pravatar.cc/80?img=20",
  reportsTo: "Diana Morales",
  startDate: "Sep 2024",
  employmentType: "Full-time",
  email: "aisha.robinson@workleap.com",
  slackHandle: "@aisha.robinson",
  workHours: "9am–6pm EST",
  preferredContact: "Slack",
  skills: ["Data Engineering", "Python", "Spark", "Data Pipelines", "Team Management", "Technical Strategy"],
  workHistory: [
    { role: "Engineering Manager, Data", company: "Workleap", period: "Sep 2024 – Present", current: true },
    { role: "Staff Data Engineer", company: "Snowflake", period: "2021 – 2024" },
    { role: "Senior Data Engineer", company: "Meta", period: "2018 – 2021" },
  ],
  education: "MS Data Science, Georgia Tech",
  bio: "Data engineering leader with a strong IC background. Relatively new to management but learning fast. I manage 7 engineers and I'm passionate about building data infrastructure that the whole org can trust. Currently working through a cross-team dependency challenge.",
  interests: ["Data visualization", "Jazz piano", "Hiking", "Mentoring"],
  linkedin: "linkedin.com/in/aisharobinson",
  privateMemos: [
    "Cross-team tension with James's Platform team over API ownership.",
  ],
  aiSignals: [
    "Cross-team conflict with Platform over API ownership — Slack exchanges getting terse.",
  ],
  accolades: [
    { text: "Aisha built the data pipeline from scratch. It's now the most reliable system we have.", from: "Diana Morales", date: "Jan 2026" },
  ],
  badges: [
    { label: "1.5 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Data Pioneer", sublabel: "Pipeline v1 launch", type: "award" },
  ],
  connections: ["Diana Morales", "James Whitfield", "Carlos Gutierrez"],
};

// ─── Raj's Team (select profiles) ───────────────────────────────────────────────

const emmaWalsh: ProfileData = {
  name: "Emma Walsh",
  initials: "EW",
  pronouns: "she/her",
  role: "Senior CSM",
  department: "Customer Success",
  location: "New York, NY",
  timezone: "America/New_York",
  localTime: "12:32 PM EST",
  avatarUrl: "https://i.pravatar.cc/80?img=5",
  reportsTo: "Raj Patel",
  startDate: "Mar 2022",
  employmentType: "Full-time",
  email: "emma.walsh@workleap.com",
  slackHandle: "@emma.walsh",
  workHours: "8am–5pm EST",
  preferredContact: "Slack",
  skills: ["Enterprise Account Management", "Customer Strategy", "Renewal Negotiation", "Executive Relationships", "Mentoring"],
  workHistory: [
    { role: "Senior CSM", company: "Workleap", period: "Mar 2022 – Present", current: true },
    { role: "CSM", company: "Gainsight", period: "2019 – 2022" },
    { role: "Account Manager", company: "Zendesk", period: "2017 – 2019" },
  ],
  education: "BA Communications, NYU",
  bio: "Enterprise customer success professional who believes the best retention strategy is genuine partnership. I handle our largest accounts and mentor newer CSMs. Four years in and still love what I do.",
  interests: ["Running", "Broadway", "Wine tasting", "Travel"],
  linkedin: "linkedin.com/in/emmawalsh",
  privateMemos: [],
  aiSignals: [
    "Enterprise account Meridian Corp escalated to executive review — $450K ARR.",
  ],
  accolades: [
    { text: "Emma's enterprise account portfolio has the highest NPS in the company.", from: "Raj Patel", date: "Feb 2026" },
    { text: "Emma mentored me through my first enterprise QBR. Couldn't have done it without her.", from: "Tyler Brooks", date: "Mar 2026" },
  ],
  badges: [
    { label: "4 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Enterprise Star", sublabel: "$2M+ portfolio", type: "award" },
    { label: "Mentor", sublabel: "4 CSMs mentored", type: "culture" },
  ],
  connections: ["Raj Patel", "Olivia Taylor", "Rachel Kim"],
};

const oliviaTaylor: ProfileData = {
  name: "Olivia Taylor",
  initials: "OT",
  pronouns: "she/her",
  role: "Senior CSM",
  department: "Customer Success",
  location: "Denver, CO",
  timezone: "America/Denver",
  localTime: "10:32 AM MST",
  avatarUrl: "https://i.pravatar.cc/80?img=32",
  reportsTo: "Raj Patel",
  startDate: "Mar 2021",
  employmentType: "Full-time",
  email: "olivia.taylor@workleap.com",
  slackHandle: "@olivia.taylor",
  workHours: "8am–5pm MST",
  preferredContact: "Slack",
  skills: ["Account Management", "Team Leadership", "Mentoring", "Process Improvement", "Customer Strategy"],
  workHistory: [
    { role: "Senior CSM", company: "Workleap", period: "Mar 2021 – Present", current: true },
    { role: "CSM", company: "Intercom", period: "2018 – 2021" },
    { role: "Support Lead", company: "Freshdesk", period: "2016 – 2018" },
  ],
  education: "BA Psychology, University of Colorado",
  bio: "Most tenured CSM on the team, informally leading from the front. I mentor 4 newer CSMs and consistently exceed targets. Looking for my next growth opportunity and ready to take on more formal leadership responsibility.",
  interests: ["Snowboarding", "Podcasts", "Dog training", "Cooking"],
  linkedin: "linkedin.com/in/oliviataylor",
  privateMemos: [
    "Promotion conversation is overdue — Olivia has brought it up 3 consecutive 1:1s.",
    "A competitor reached out to her recently.",
  ],
  aiSignals: [
    "Retention risk — promotion conversation overdue, competitor outreach.",
  ],
  accolades: [
    { text: "Olivia is the unofficial team lead. She makes everyone around her better.", from: "Raj Patel", date: "Mar 2026" },
    { text: "I wouldn't have survived my first year without Olivia's mentorship.", from: "Sophia Martinez", date: "Jan 2026" },
  ],
  badges: [
    { label: "5 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Top Performer", sublabel: "Exceeds quota 8 quarters", type: "award" },
    { label: "Team Builder", sublabel: "Informal team lead", type: "culture" },
  ],
  connections: ["Raj Patel", "Emma Walsh", "Rachel Kim", "Sophia Martinez"],
};

// ─── Maya's Team ────────────────────────────────────────────────────────────────

const claireDubois: ProfileData = {
  name: "Claire Dubois",
  initials: "CD",
  pronouns: "she/her",
  role: "People Operations Manager",
  department: "People",
  location: "Montreal, QC",
  timezone: "America/Toronto",
  localTime: "12:32 PM EST",
  avatarUrl: "https://i.pravatar.cc/80?img=38",
  reportsTo: "Maya Rodriguez",
  startDate: "Mar 2023",
  employmentType: "Full-time",
  email: "claire.dubois@workleap.com",
  slackHandle: "@claire.dubois",
  workHours: "9am–5pm EST",
  preferredContact: "Email",
  skills: ["People Operations", "Payroll", "Benefits Administration", "Compliance", "Process Design", "Vendor Management"],
  workHistory: [
    { role: "People Operations Manager", company: "Workleap", period: "Mar 2023 – Present", current: true },
    { role: "HR Operations Lead", company: "Shopify", period: "2019 – 2023" },
    { role: "HR Coordinator", company: "Ubisoft Montreal", period: "2016 – 2019" },
  ],
  education: "BA Human Resources, McGill University",
  bio: "People ops leader who makes the trains run on time. I handle payroll, benefits, compliance, and the thousand small things that keep an organization functioning. Currently managing the annual benefits renewal — my favorite kind of puzzle.",
  interests: ["French literature", "Cross-country skiing", "Baking bread", "Jazz festivals"],
  linkedin: "linkedin.com/in/clairedubois",
  privateMemos: [],
  aiSignals: [
    "Benefits renewal on track — no flags.",
  ],
  accolades: [
    { text: "Claire's benefits renewal saved us $200K. She negotiated like a pro.", from: "Maya Rodriguez", date: "Jan 2026" },
  ],
  badges: [
    { label: "3 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Ops Excellence", sublabel: "Benefits overhaul", type: "award" },
  ],
  connections: ["Maya Rodriguez", "Jason Park"],
};

const jasonPark: ProfileData = {
  name: "Jason Park",
  initials: "JP",
  pronouns: "he/him",
  role: "People Analytics Lead",
  department: "People",
  location: "San Francisco, CA",
  timezone: "America/Los_Angeles",
  localTime: "9:32 AM PST",
  avatarUrl: "https://i.pravatar.cc/80?img=64",
  reportsTo: "Maya Rodriguez",
  startDate: "Mar 2025",
  employmentType: "Full-time",
  email: "jason.park@workleap.com",
  slackHandle: "@jason.park",
  workHours: "10am–7pm PST",
  preferredContact: "Slack",
  skills: ["People Analytics", "Data Visualization", "SQL", "Python", "Tableau", "Statistical Analysis"],
  workHistory: [
    { role: "People Analytics Lead", company: "Workleap", period: "Mar 2025 – Present", current: true },
    { role: "Data Analyst", company: "Lattice", period: "2022 – 2025" },
    { role: "Business Analyst", company: "Deloitte", period: "2020 – 2022" },
  ],
  education: "MS Statistics, UC Berkeley",
  bio: "Built the people analytics function from scratch at Workleap. I believe people data should drive real decisions, not just fill dashboards. Working on making our board-ready metrics tell a compelling story about our talent strategy.",
  interests: ["Data viz", "Basketball", "Cooking", "Board games"],
  github: "github.com/jasonpark",
  privateMemos: [
    "Board metrics dashboard is behind schedule — Jason needs support with stakeholder expectations.",
  ],
  aiSignals: [
    "Board-ready dashboard behind schedule.",
  ],
  accolades: [
    { text: "Jason's attrition analysis gave us insights we'd never have found without data. Exactly why we hired him.", from: "Maya Rodriguez", date: "Mar 2026" },
  ],
  badges: [
    { label: "1 Year", sublabel: "at Workleap", type: "tenure" },
  ],
  connections: ["Maya Rodriguez", "Claire Dubois"],
};

// ─── Additional Raj team members (with basic profiles) ──────────────────────────

const derekHuang: ProfileData = {
  name: "Derek Huang",
  initials: "DH",
  pronouns: "he/him",
  role: "CSM",
  department: "Customer Success",
  location: "San Francisco, CA",
  timezone: "America/Los_Angeles",
  localTime: "9:32 AM PST",
  avatarUrl: "https://i.pravatar.cc/80?img=53",
  reportsTo: "Raj Patel",
  startDate: "Mar 2024",
  employmentType: "Full-time",
  email: "derek.huang@workleap.com",
  slackHandle: "@derek.huang",
  workHours: "9am–6pm PST",
  preferredContact: "Slack",
  skills: ["Account Management", "Mid-Market", "Renewals", "Customer Onboarding"],
  workHistory: [
    { role: "CSM", company: "Workleap", period: "Mar 2024 – Present", current: true },
    { role: "CSM", company: "Asana", period: "2022 – 2024" },
  ],
  education: "BA Business, USC",
  bio: "Solid mid-market CSM who quietly gets things done. Recently absorbed accounts from a departing colleague and managing the extra load without complaint.",
  interests: ["Surfing", "Photography", "Ramen making"],
  privateMemos: ["Overloaded after absorbing 3 extra accounts — after-hours work up 40%."],
  aiSignals: ["Capacity risk — account overload after colleague departure."],
  accolades: [
    { text: "Derek absorbed 3 accounts without dropping a single ball. Reliable.", from: "Raj Patel", date: "Mar 2026" },
  ],
  connections: ["Raj Patel", "Emma Walsh"],
};

const sophiaMartinez: ProfileData = {
  name: "Sophia Martinez",
  initials: "SM",
  pronouns: "she/her",
  role: "CSM",
  department: "Customer Success",
  location: "Miami, FL",
  timezone: "America/New_York",
  localTime: "12:32 PM EST",
  avatarUrl: "https://i.pravatar.cc/80?img=23",
  reportsTo: "Raj Patel",
  startDate: "Mar 2025",
  employmentType: "Full-time",
  email: "sophia.martinez@workleap.com",
  slackHandle: "@sophia.martinez",
  workHours: "9am–6pm EST",
  preferredContact: "Slack",
  skills: ["Customer Relationships", "Renewals", "NPS Strategy", "Onboarding"],
  workHistory: [
    { role: "CSM", company: "Workleap", period: "Mar 2025 – Present", current: true },
    { role: "Account Coordinator", company: "Monday.com", period: "2023 – 2025" },
  ],
  education: "BA Marketing, University of Miami",
  bio: "Relationship-driven CSM with the highest NPS scores on the team. Just completed a perfect renewal quarter — all 8 accounts renewed with 12% average expansion.",
  interests: ["Salsa dancing", "Beach volleyball", "Cooking", "Travel"],
  privateMemos: [],
  aiSignals: ["Perfect renewal quarter — 100% retention, 12% expansion."],
  accolades: [
    { text: "Sophia's NPS scores are the highest on the team for the second consecutive quarter.", from: "Raj Patel", date: "Mar 2026" },
  ],
  badges: [
    { label: "1 Year", sublabel: "at Workleap", type: "tenure" },
    { label: "Renewal Star", sublabel: "100% Q1 renewals", type: "award" },
  ],
  connections: ["Raj Patel", "Olivia Taylor"],
};

const kateMorrison: ProfileData = {
  name: "Kate Morrison",
  initials: "KM",
  pronouns: "she/her",
  role: "CSM",
  department: "Customer Success",
  location: "Chicago, IL",
  timezone: "America/Chicago",
  localTime: "11:32 AM CST",
  avatarUrl: "https://i.pravatar.cc/80?img=36",
  reportsTo: "Raj Patel",
  startDate: "Sep 2023",
  employmentType: "Full-time",
  email: "kate.morrison@workleap.com",
  slackHandle: "@kate.morrison",
  workHours: "8am–5pm CST",
  preferredContact: "Email",
  skills: ["Healthcare Vertical", "Account Management", "Domain Expertise", "Churn Prevention"],
  workHistory: [
    { role: "CSM", company: "Workleap", period: "Sep 2023 – Present", current: true },
    { role: "CSM", company: "Epic Systems", period: "2020 – 2023" },
  ],
  education: "BS Health Informatics, UIC",
  bio: "Healthcare vertical specialist who brings deep domain knowledge to every customer conversation. Currently managing two key accounts through a tricky renewal period.",
  interests: ["Healthcare tech", "Running", "Reading", "Volunteering"],
  privateMemos: ["Two key accounts at churn risk — $300K ARR combined, renewals in 45 days."],
  aiSignals: ["HealthFirst and MedCore both at churn risk simultaneously."],
  accolades: [
    { text: "Kate is our healthcare expert. Customers trust her implicitly.", from: "Raj Patel", date: "Jan 2026" },
  ],
  badges: [
    { label: "2.5 Years", sublabel: "at Workleap", type: "tenure" },
    { label: "Domain Expert", sublabel: "Healthcare vertical", type: "award" },
  ],
  connections: ["Raj Patel", "Emma Walsh"],
};

// ─── Profile Directory ──────────────────────────────────────────────────────────

export const profileDirectory: Record<string, ProfileData> = {
  // Managers / user profiles
  "sarah-chen": sarahChen,
  "tom-nguyen": tomNguyen,
  "diana-morales": dianaMorales,
  "raj-patel": rajPatel,
  "maya-rodriguez": mayaRodriguez,

  // Sarah's team
  "jordan-lee": jordanLee,
  "marcus-rivera": marcusRivera,
  "priya-sharma": priyaSharma,
  "alex-park": alexPark,
  "nina-torres": ninaTorres,

  // Tom's team
  "lena-okafor": lenaOkafor,

  // Diana's team
  "james-whitfield": jamesWhitfield,
  "mei-lin-chang": meiLinChang,
  "carlos-gutierrez": carlosGutierrez,
  "aisha-robinson": aishaRobinson,

  // Raj's team (select)
  "emma-walsh": emmaWalsh,
  "olivia-taylor": oliviaTaylor,
  "derek-huang": derekHuang,
  "sophia-martinez": sophiaMartinez,
  "kate-morrison": kateMorrison,

  // Maya's team
  "claire-dubois": claireDubois,
  "jason-park": jasonPark,
};
