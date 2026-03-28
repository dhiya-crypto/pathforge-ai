import "dotenv/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "data");
const STORE_PATH = process.env.PATHFORGE_STORE_PATH || join(DATA_DIR, "pathforge-store.json");

const DEFAULT_PREFERENCES = {
  theme: "dark",
  assistantTone: "supportive",
  focusArea: "coding",
  weeklyGoal: "Ship one meaningful win every day.",
  lifeNorthStar: "Build a life that feels calm, capable, and creative.",
  personality: "friendly",
  preferredMode: "study",
  privateMode: false,
  voiceEnabled: true,
  remindersEnabled: true,
  communityEnabled: true,
  planTier: "free",
};

const DEFAULT_PROGRESS = {
  streak: 1,
  notesSessions: 0,
  supportSessions: 0,
  chatSessions: 0,
  careerCompletedAt: null,
  tasksCompleted: 0,
  missionsCompleted: 0,
  skillSessions: 0,
};

const DEFAULT_DAILY_DASHBOARD = {
  dailyGoals: [
    "Protect one focused block for your highest-value task.",
    "Review one idea that strengthens your current path.",
    "Check in with your energy before the day runs away from you.",
  ],
  tasks: [
    {
      id: "focus-block",
      title: "Finish one deep-work session",
      category: "Focus",
      done: false,
    },
    {
      id: "skill-block",
      title: "Practice one skill-building exercise",
      category: "Growth",
      done: false,
    },
    {
      id: "reset-block",
      title: "Take one calm reset before burnout builds",
      category: "Wellbeing",
      done: false,
    },
  ],
  reminders: [
    { id: "r1", time: "09:00", text: "Open PathForge and choose the most important task." },
    { id: "r2", time: "14:00", text: "Reset posture, water, and attention for 5 minutes." },
    { id: "r3", time: "21:00", text: "Reflect on one win before ending the day." },
  ],
  aiMission: "Complete one focused 45-minute sprint in your strongest mode today.",
  progressScore: 24,
  coachNote: "Small consistent wins beat dramatic overhauls.",
};

const DEFAULT_SKILL_BUILDER = {
  topic: "JavaScript foundations",
  level: "Beginner",
  currentPlan: null,
  completedChallenges: [],
  improvementLog: [],
};

function nextId(size = 10) {
  return randomBytes(size).toString("hex");
}

function createCommunitySeed() {
  return [
    {
      id: nextId(),
      createdAt: new Date().toISOString(),
      type: "roadmap",
      title: "Frontend to Full Stack Path",
      summary: "A shared roadmap from HTML/CSS basics to shipping full-stack products.",
      content:
        "Start with layout and JavaScript fundamentals, then build React projects, learn APIs, and finish with one portfolio-ready full-stack app.",
      authorName: "PathForge Community",
      sharedFrom: "Seed roadmap",
      collabOpen: true,
    },
    {
      id: nextId(),
      createdAt: new Date().toISOString(),
      type: "notes",
      title: "Quick Note System for Exam Revision",
      summary: "Break long notes into summaries, plain-language explanations, and flash bullets.",
      content:
        "Use one short summary, one simple explanation, and three bullets for every topic. It keeps revision fast and lowers overwhelm.",
      authorName: "PathForge Community",
      sharedFrom: "Seed note",
      collabOpen: false,
    },
  ];
}

function createStore() {
  return {
    users: [],
    sessions: [],
    communityPosts: createCommunitySeed(),
  };
}

function mergeDailyDashboard(dashboard = {}) {
  return {
    ...DEFAULT_DAILY_DASHBOARD,
    ...(dashboard || {}),
    dailyGoals: Array.isArray(dashboard?.dailyGoals)
      ? dashboard.dailyGoals
      : DEFAULT_DAILY_DASHBOARD.dailyGoals,
    tasks: Array.isArray(dashboard?.tasks) && dashboard.tasks.length
      ? dashboard.tasks
      : DEFAULT_DAILY_DASHBOARD.tasks,
    reminders: Array.isArray(dashboard?.reminders) && dashboard.reminders.length
      ? dashboard.reminders
      : DEFAULT_DAILY_DASHBOARD.reminders,
  };
}

function mergeSkillBuilder(skillBuilder = {}) {
  return {
    ...DEFAULT_SKILL_BUILDER,
    ...(skillBuilder || {}),
    completedChallenges: Array.isArray(skillBuilder?.completedChallenges)
      ? skillBuilder.completedChallenges
      : [],
    improvementLog: Array.isArray(skillBuilder?.improvementLog) ? skillBuilder.improvementLog : [],
  };
}

function hydrateUserRecord(user) {
  if (!user) {
    return user;
  }

  user.preferences = {
    ...DEFAULT_PREFERENCES,
    ...(user.preferences || {}),
  };
  user.progress = {
    ...DEFAULT_PROGRESS,
    ...(user.progress || {}),
  };
  user.chatHistory = Array.isArray(user.chatHistory) ? user.chatHistory : [];
  user.notesHistory = Array.isArray(user.notesHistory) ? user.notesHistory : [];
  user.supportHistory = Array.isArray(user.supportHistory) ? user.supportHistory : [];
  user.careerAssessment = user.careerAssessment || null;
  user.dailyDashboard = mergeDailyDashboard(user.dailyDashboard);
  user.skillBuilder = mergeSkillBuilder(user.skillBuilder);
  user.communityBookmarks = Array.isArray(user.communityBookmarks) ? user.communityBookmarks : [];

  return user;
}

function createUserRecord({ name, email, passwordHash }) {
  const now = new Date().toISOString();

  return hydrateUserRecord({
    id: nextId(12),
    name,
    email,
    passwordHash,
    createdAt: now,
    updatedAt: now,
  });
}

async function ensureStoreFile() {
  await mkdir(DATA_DIR, { recursive: true });

  try {
    await readFile(STORE_PATH, "utf8");
  } catch {
    await writeFile(STORE_PATH, JSON.stringify(createStore(), null, 2));
  }
}

async function readStore() {
  await ensureStoreFile();
  const raw = await readFile(STORE_PATH, "utf8");

  if (!raw.trim()) {
    return createStore();
  }

  const parsed = JSON.parse(raw);

  return {
    users: Array.isArray(parsed.users) ? parsed.users.map(hydrateUserRecord) : [],
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    communityPosts: Array.isArray(parsed.communityPosts) && parsed.communityPosts.length
      ? parsed.communityPosts
      : createCommunitySeed(),
  };
}

async function writeStore(store) {
  await ensureStoreFile();
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2));
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, hash] = String(storedHash || "").split(":");
  if (!salt || !hash) {
    return false;
  }

  const derived = scryptSync(password, salt, 64);
  const saved = Buffer.from(hash, "hex");

  if (saved.length !== derived.length) {
    return false;
  }

  return timingSafeEqual(saved, derived);
}

function createSession(userId) {
  const now = new Date().toISOString();

  return {
    token: nextId(24),
    userId,
    createdAt: now,
    lastSeenAt: now,
  };
}

function sanitizeUser(user) {
  if (!user) {
    return null;
  }

  const currentUser = hydrateUserRecord({ ...user });

  return {
    id: currentUser.id,
    name: currentUser.name,
    email: currentUser.email,
    createdAt: currentUser.createdAt,
    updatedAt: currentUser.updatedAt,
    preferences: currentUser.preferences,
    progress: currentUser.progress,
    chatHistory: currentUser.chatHistory,
    notesHistory: currentUser.notesHistory,
    supportHistory: currentUser.supportHistory,
    careerAssessment: currentUser.careerAssessment,
    dailyDashboard: currentUser.dailyDashboard,
    skillBuilder: currentUser.skillBuilder,
    communityBookmarks: currentUser.communityBookmarks,
  };
}

function normalizeEmail(email = "") {
  return email.trim().toLowerCase();
}

export async function registerUser({ name, email, password }) {
  const cleanName = String(name || "").trim();
  const cleanEmail = normalizeEmail(email);
  const cleanPassword = String(password || "");

  if (cleanName.length < 2) {
    throw new Error("Name must be at least 2 characters.");
  }

  if (!cleanEmail.includes("@")) {
    throw new Error("Enter a valid email address.");
  }

  if (cleanPassword.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const store = await readStore();
  const exists = store.users.some((user) => user.email === cleanEmail);

  if (exists) {
    throw new Error("An account with that email already exists.");
  }

  const user = createUserRecord({
    name: cleanName,
    email: cleanEmail,
    passwordHash: hashPassword(cleanPassword),
  });

  const session = createSession(user.id);
  store.users.push(user);
  store.sessions.push(session);
  await writeStore(store);

  return {
    token: session.token,
    user: sanitizeUser(user),
  };
}

export async function loginUser({ email, password }) {
  const cleanEmail = normalizeEmail(email);
  const cleanPassword = String(password || "");
  const store = await readStore();
  const user = store.users.find((item) => item.email === cleanEmail);

  if (!user || !verifyPassword(cleanPassword, user.passwordHash)) {
    throw new Error("Email or password is incorrect.");
  }

  const session = createSession(user.id);
  store.sessions.push(session);
  user.updatedAt = new Date().toISOString();
  await writeStore(store);

  return {
    token: session.token,
    user: sanitizeUser(user),
  };
}

export async function getUserFromToken(token) {
  if (!token) {
    return null;
  }

  const store = await readStore();
  const session = store.sessions.find((item) => item.token === token);

  if (!session) {
    return null;
  }

  const user = store.users.find((item) => item.id === session.userId);

  if (!user) {
    return null;
  }

  hydrateUserRecord(user);
  session.lastSeenAt = new Date().toISOString();
  await writeStore(store);

  return sanitizeUser(user);
}

export async function updateUser(token, mutate) {
  const store = await readStore();
  const session = store.sessions.find((item) => item.token === token);

  if (!session) {
    throw new Error("Authentication required.");
  }

  const user = store.users.find((item) => item.id === session.userId);

  if (!user) {
    throw new Error("User session is invalid.");
  }

  hydrateUserRecord(user);
  await mutate(user);
  user.updatedAt = new Date().toISOString();
  session.lastSeenAt = new Date().toISOString();
  await writeStore(store);

  return sanitizeUser(user);
}

export async function listCommunityPosts() {
  const store = await readStore();
  return [...store.communityPosts].sort((left, right) => {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}

export async function createCommunityPost({
  type,
  title,
  summary,
  content,
  authorName,
  sharedFrom,
  collabOpen = false,
}) {
  const store = await readStore();
  const post = {
    id: nextId(),
    createdAt: new Date().toISOString(),
    type: type || "note",
    title,
    summary,
    content,
    authorName: authorName || "Guest Pathfinder",
    sharedFrom: sharedFrom || "Manual post",
    collabOpen: Boolean(collabOpen),
  };

  store.communityPosts = [post, ...store.communityPosts].slice(0, 80);
  await writeStore(store);

  return post;
}

export function trimHistory(items, limit = 40) {
  return items.slice(Math.max(items.length - limit, 0));
}

export function buildStoredMessage({ role, content, mode = "general" }) {
  return {
    id: nextId(),
    role,
    content,
    mode,
    createdAt: new Date().toISOString(),
  };
}

export function buildStoredEntry(payload) {
  return {
    id: nextId(),
    createdAt: new Date().toISOString(),
    ...payload,
  };
}

export {
  DEFAULT_DAILY_DASHBOARD,
  DEFAULT_PREFERENCES,
  DEFAULT_PROGRESS,
  DEFAULT_SKILL_BUILDER,
  mergeDailyDashboard,
  mergeSkillBuilder,
};
