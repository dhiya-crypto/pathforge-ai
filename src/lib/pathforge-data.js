export const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "dashboard", label: "Dashboard" },
  { id: "chat", label: "AI Chat" },
  { id: "skills", label: "Skill Builder" },
  { id: "notes", label: "Notes" },
  { id: "career", label: "Career" },
  { id: "support", label: "Support" },
  { id: "community", label: "Community" },
  { id: "settings", label: "Settings" },
];

export const LANDING_NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "systems", label: "Systems" },
  { id: "modes", label: "Modes" },
  { id: "daily-loop", label: "Daily Loop" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
];

export const FEATURE_HIGHLIGHTS = [
  {
    title: "Main Brain AI",
    description:
      "A central assistant for coding, learning, productivity, questions, and emotionally intelligent guidance.",
  },
  {
    title: "Daily Life Dashboard",
    description:
      "Daily goals, reminders, tasks, progress tracking, and AI-generated missions to keep momentum alive.",
  },
  {
    title: "Skill Builder Mode",
    description:
      "Generate learning paths, practice exercises, and daily challenges that adapt to the user's focus.",
  },
  {
    title: "Memory and Privacy",
    description:
      "Remember goals and preferences in normal mode, or switch to private mode to avoid storing personal data.",
  },
];

export const LANDING_STATS = [
  { value: "4", label: "Adaptive AI modes" },
  { value: "24/7", label: "Daily guidance loop" },
  { value: "Private", label: "One-tap privacy mode" },
  { value: "1 OS", label: "For work, growth, and recovery" },
];

export const LANDING_MODE_CARDS = [
  {
    id: "study",
    title: "Study Mode",
    description:
      "Turns dense topics into clear explanations, key bullets, revision loops, and focused practice prompts.",
  },
  {
    id: "coding",
    title: "Coding Mode",
    description:
      "Helps debug, explain architecture, write code, and turn vague ideas into working product steps.",
  },
  {
    id: "career",
    title: "Career Mode",
    description:
      "Connects personality, strengths, and interests into practical role suggestions and step-by-step roadmaps.",
  },
  {
    id: "support",
    title: "Support Mode",
    description:
      "Detects emotional tone, responds calmly, and breaks heavy moments into small stabilizing next actions.",
  },
];

export const LANDING_LOOP_STEPS = [
  {
    id: "01",
    title: "Open Your Daily Mission",
    description:
      "Start with goals, reminders, progress, and an AI-generated mission tailored to your current focus.",
  },
  {
    id: "02",
    title: "Work In The Right Mode",
    description:
      "Switch between study, coding, career, and emotional support without leaving the same operating system.",
  },
  {
    id: "03",
    title: "Keep Momentum Alive",
    description:
      "Save memory in normal mode, go private when needed, and return the next day with continuity instead of reset.",
  },
];

export const LANDING_FAQ = [
  {
    question: "Is PathForge just another chatbot?",
    answer:
      "No. The landing experience is centered on a daily operating system: dashboard, missions, modes, memory, privacy, and guided tools that work together.",
  },
  {
    question: "Can users choose how personal the AI becomes?",
    answer:
      "Yes. Normal mode stores goals and preferences for personalization, while private mode keeps sensitive sessions from being saved.",
  },
  {
    question: "Does it support both learning and emotional support?",
    answer:
      "That is the point of the product. PathForge is designed to help with coding, notes, productivity, career direction, and emotional regulation in one place.",
  },
];

export const TOOL_CARDS = [
  {
    id: "chat",
    title: "AI Chat",
    eyebrow: "Main Brain",
    description: "Code, study, ask, plan, and think with one adaptable AI assistant.",
  },
  {
    id: "skills",
    title: "Skill Builder",
    eyebrow: "Growth Mode",
    description: "Generate a path, practice daily, and track improvement over time.",
  },
  {
    id: "notes",
    title: "Notes Simplifier",
    eyebrow: "Study Engine",
    description: "Compress dense notes into summaries, simple explanations, and key bullets.",
  },
  {
    id: "career",
    title: "Career Lab",
    eyebrow: "3-Test Engine",
    description: "Turn personality, skills, and interests into a roadmap and concrete next steps.",
  },
  {
    id: "support",
    title: "Crashout Support",
    eyebrow: "Calm Room",
    description: "Get grounded emotional support, calm advice, and step-by-step recovery help.",
  },
  {
    id: "community",
    title: "Community",
    eyebrow: "Shared Growth",
    description: "Share notes, roadmaps, and ideas with an optional social layer.",
  },
];

export const CHAT_MODES = [
  { id: "general", label: "General" },
  { id: "study", label: "Study" },
  { id: "coding", label: "Coding" },
  { id: "career", label: "Career" },
  { id: "support", label: "Support" },
  { id: "productivity", label: "Productivity" },
];

export const CHAT_STARTERS = [
  "Help me debug a React state bug.",
  "Explain recursion like I am new to programming.",
  "Turn this messy to-do list into a realistic daily plan.",
  "I feel stuck between two career directions.",
];

export const SUPPORT_PROMPTS = [
  "I feel overwhelmed and I do not know where to start.",
  "I am anxious about my future.",
  "I keep comparing myself to everyone else.",
  "I need motivation without fake positivity.",
];

export const CRASHOUT_PROMPT =
  "I'm not okay. Everything feels too loud right now. Help me calm down and break this into small steps.";

export const AI_PERSONALITIES = [
  {
    id: "friendly",
    label: "Friendly",
    description: "Warm, collaborative, and reassuring without losing clarity.",
  },
  {
    id: "mentor",
    label: "Strict Mentor",
    description: "Direct, structured, and focused on follow-through.",
  },
  {
    id: "coach",
    label: "Motivational Coach",
    description: "Energetic, future-facing, and momentum-driven.",
  },
];

export const PLAN_OPTIONS = [
  {
    id: "free",
    label: "Free",
    price: "$0",
    description: "Core chat, dashboard, notes, skill builder, and starter career guidance.",
  },
  {
    id: "premium",
    label: "Premium",
    price: "$12/mo",
    description: "Deeper AI responses, more personalized mentoring, and richer career analysis.",
  },
];

export const SAMPLE_NOTES = `Neural networks are layered systems that learn patterns from data by adjusting weights through training. The input layer receives data, hidden layers transform it through learned relationships, and the output layer produces a prediction. Backpropagation helps the model reduce error by updating weights after comparing predictions with actual outcomes. Overfitting happens when a model memorizes training data instead of learning useful patterns, so techniques like dropout, regularization, and validation data are used to improve generalization.`;

export const SKILL_TOPICS = [
  "JavaScript foundations",
  "React state management",
  "Data structures",
  "UI design systems",
  "Public speaking",
  "Career storytelling",
  "Emotional resilience",
];

export const COMMUNITY_SEED = [
  {
    id: "seed-roadmap",
    type: "roadmap",
    title: "Frontend to Full Stack Path",
    summary: "A practical roadmap from web basics to shipping full-stack products.",
    content:
      "Master HTML, CSS, and JavaScript first. Then build React projects, learn APIs and databases, and finish with one portfolio-ready full-stack build.",
    authorName: "PathForge Community",
    sharedFrom: "Seed roadmap",
    collabOpen: true,
    createdAt: new Date("2026-03-25T10:00:00.000Z").toISOString(),
  },
  {
    id: "seed-note",
    type: "notes",
    title: "Revision Method for Dense Subjects",
    summary: "Summaries, simple explanations, and key bullets make review much easier.",
    content:
      "For every topic, create one short summary, one explanation in simple language, and three key bullets. That keeps revision quick and lowers overwhelm.",
    authorName: "PathForge Community",
    sharedFrom: "Seed note",
    collabOpen: false,
    createdAt: new Date("2026-03-24T15:00:00.000Z").toISOString(),
  },
];

export const DEFAULT_PREFERENCES = {
  theme: "dark",
  assistantTone: "supportive",
  focusArea: "coding",
  weeklyGoal: "Ship one meaningful win every day.",
  lifeNorthStar: "Build a life that feels clear, useful, and emotionally steady.",
  personality: "friendly",
  preferredMode: "study",
  privateMode: false,
  voiceEnabled: true,
  remindersEnabled: true,
  communityEnabled: true,
  planTier: "free",
};

export const DEFAULT_PROGRESS = {
  streak: 1,
  notesSessions: 0,
  supportSessions: 0,
  chatSessions: 0,
  careerCompletedAt: null,
  tasksCompleted: 0,
  missionsCompleted: 0,
  skillSessions: 0,
};

export const DEFAULT_DAILY_DASHBOARD = {
  dailyGoals: [
    "Protect one focused block for the most important task.",
    "Move one learning or career decision forward.",
    "Check in with your energy before the day starts drifting.",
  ],
  tasks: [
    { id: "task-1", title: "Finish one deep-work session", category: "Focus", done: false },
    { id: "task-2", title: "Practice one growth skill", category: "Growth", done: false },
    { id: "task-3", title: "Take one reset before burnout", category: "Wellbeing", done: false },
  ],
  reminders: [
    { id: "rem-1", time: "09:00", text: "Choose the one task that matters most today." },
    { id: "rem-2", time: "14:00", text: "Reset posture, breathe, and refocus for five minutes." },
    { id: "rem-3", time: "21:00", text: "Reflect on one win before ending the day." },
  ],
  aiMission: "Complete one focused sprint in your strongest mode today.",
  progressScore: 24,
  coachNote: "Small consistent wins beat dramatic overhauls.",
};

export const DEFAULT_SKILL_BUILDER = {
  topic: "JavaScript foundations",
  level: "Beginner",
  currentPlan: null,
  completedChallenges: [],
  improvementLog: [],
};

export const CAREER_TESTS = [
  {
    id: "personality",
    title: "Test 1: Personality",
    subtitle: "How you naturally move through work and decisions.",
    questions: [
      {
        id: "p1",
        prompt: "When a new challenge appears, your first instinct is to...",
        options: [
          { id: "p1a", label: "Start building and learn by doing", scores: { builder: 2, creator: 1 } },
          { id: "p1b", label: "Map the problem before moving", scores: { analyst: 2, leader: 1 } },
          { id: "p1c", label: "Pull people together and create momentum", scores: { leader: 2, guide: 1 } },
          { id: "p1d", label: "Think about who it helps and why it matters", scores: { guide: 2, creator: 1 } },
        ],
      },
      {
        id: "p2",
        prompt: "The kind of work that makes time disappear for you is...",
        options: [
          { id: "p2a", label: "Designing something original", scores: { creator: 2, builder: 1 } },
          { id: "p2b", label: "Solving a complex puzzle", scores: { analyst: 2, builder: 1 } },
          { id: "p2c", label: "Leading a vision and making it real", scores: { leader: 2, creator: 1 } },
          { id: "p2d", label: "Helping someone gain clarity", scores: { guide: 2, leader: 1 } },
        ],
      },
      {
        id: "p3",
        prompt: "In a team, people usually rely on you to...",
        options: [
          { id: "p3a", label: "Make the idea tangible", scores: { builder: 2, creator: 1 } },
          { id: "p3b", label: "Spot patterns and blind spots", scores: { analyst: 2, guide: 1 } },
          { id: "p3c", label: "Set direction and keep momentum", scores: { leader: 2, builder: 1 } },
          { id: "p3d", label: "Keep the people side healthy", scores: { guide: 2, leader: 1 } },
        ],
      },
      {
        id: "p4",
        prompt: "Your ideal environment feels...",
        options: [
          { id: "p4a", label: "Inventive and hands-on", scores: { creator: 2, builder: 1 } },
          { id: "p4b", label: "Quiet, deep, and thoughtful", scores: { analyst: 2, creator: 1 } },
          { id: "p4c", label: "Fast-moving and ambitious", scores: { leader: 2, builder: 1 } },
          { id: "p4d", label: "Meaningful and people-centered", scores: { guide: 2, analyst: 1 } },
        ],
      },
    ],
  },
  {
    id: "skills",
    title: "Test 2: Skills",
    subtitle: "What already feels strong or natural to you.",
    questions: [
      {
        id: "s1",
        prompt: "Which task feels easiest to step into?",
        options: [
          { id: "s1a", label: "Writing or fixing code", scores: { technical: 2, analytical: 1 } },
          { id: "s1b", label: "Breaking messy ideas into logic", scores: { analytical: 2, strategic: 1 } },
          { id: "s1c", label: "Creating visuals, concepts, or stories", scores: { creative: 2, communication: 1 } },
          { id: "s1d", label: "Explaining things clearly to people", scores: { communication: 2, strategic: 1 } },
        ],
      },
      {
        id: "s2",
        prompt: "If you were given a big project, you would most likely...",
        options: [
          { id: "s2a", label: "Build the working system", scores: { technical: 2, creative: 1 } },
          { id: "s2b", label: "Design the strategy and tradeoffs", scores: { strategic: 2, analytical: 1 } },
          { id: "s2c", label: "Shape the user experience", scores: { creative: 2, communication: 1 } },
          { id: "s2d", label: "Present it so others buy in", scores: { communication: 2, strategic: 1 } },
        ],
      },
      {
        id: "s3",
        prompt: "The compliment that fits you best is...",
        options: [
          { id: "s3a", label: "You make hard technical things work", scores: { technical: 2, analytical: 1 } },
          { id: "s3b", label: "You think clearly under complexity", scores: { analytical: 2, strategic: 1 } },
          { id: "s3c", label: "You make ideas feel fresh and exciting", scores: { creative: 2, communication: 1 } },
          { id: "s3d", label: "You make people understand and move", scores: { communication: 2, strategic: 1 } },
        ],
      },
      {
        id: "s4",
        prompt: "What kind of output makes you proud?",
        options: [
          { id: "s4a", label: "A product or system that works well", scores: { technical: 2, strategic: 1 } },
          { id: "s4b", label: "An insight that changes decisions", scores: { analytical: 2, communication: 1 } },
          { id: "s4c", label: "A design or story people remember", scores: { creative: 2, communication: 1 } },
          { id: "s4d", label: "A plan people can actually follow", scores: { strategic: 2, communication: 1 } },
        ],
      },
    ],
  },
  {
    id: "interests",
    title: "Test 3: Interests",
    subtitle: "The worlds and problems that genuinely pull your attention.",
    questions: [
      {
        id: "i1",
        prompt: "What do you naturally read, watch, or learn about?",
        options: [
          { id: "i1a", label: "Apps, AI, software, and new tools", scores: { tech: 2 } },
          { id: "i1b", label: "Markets, brands, and how businesses grow", scores: { business: 2 } },
          { id: "i1c", label: "Design, media, and creative expression", scores: { art: 2 } },
          { id: "i1d", label: "Research, systems, and how the world works", scores: { science: 2 } },
        ],
      },
      {
        id: "i2",
        prompt: "Which problem would you most want to solve?",
        options: [
          { id: "i2a", label: "Making technology more useful", scores: { tech: 2, education: 1 } },
          { id: "i2b", label: "Helping a business make smarter moves", scores: { business: 2 } },
          { id: "i2c", label: "Making ideas feel emotionally powerful", scores: { art: 2 } },
          { id: "i2d", label: "Improving lives through learning or support", scores: { impact: 2, education: 1 } },
        ],
      },
      {
        id: "i3",
        prompt: "A free Saturday with no pressure looks like...",
        options: [
          { id: "i3a", label: "Building a side project or tool", scores: { tech: 2 } },
          { id: "i3b", label: "Studying trends or business ideas", scores: { business: 2 } },
          { id: "i3c", label: "Making, designing, or storytelling", scores: { art: 2 } },
          { id: "i3d", label: "Reading about psychology, science, or people", scores: { science: 1, impact: 1, education: 1 } },
        ],
      },
      {
        id: "i4",
        prompt: "Which future sounds most exciting?",
        options: [
          { id: "i4a", label: "Shipping products people use every day", scores: { tech: 2, business: 1 } },
          { id: "i4b", label: "Helping teams make bold decisions", scores: { business: 2, impact: 1 } },
          { id: "i4c", label: "Creating beautiful, memorable experiences", scores: { art: 2 } },
          { id: "i4d", label: "Guiding people, students, or communities", scores: { education: 2, impact: 1 } },
        ],
      },
    ],
  },
];
