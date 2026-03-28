import "dotenv/config";
import express from "express";
import cors from "cors";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildStoredEntry,
  buildStoredMessage,
  createCommunityPost,
  DEFAULT_DAILY_DASHBOARD,
  DEFAULT_PREFERENCES,
  DEFAULT_SKILL_BUILDER,
  getUserFromToken,
  listCommunityPosts,
  loginUser,
  mergeDailyDashboard,
  mergeSkillBuilder,
  registerUser,
  trimHistory,
  updateUser,
} from "./store.js";
import {
  generateCareerReport,
  generateChatReply,
  generateDashboardPlan,
  generateSkillPlan,
  generateSupport,
  getAiMode,
  simplifyNotes,
} from "./ai.js";

const app = express();
const port = Number(process.env.PORT || 8791);
const host = process.env.HOST || "0.0.0.0";
const serverRoot = path.dirname(fileURLToPath(import.meta.url));
const distRoot = path.resolve(serverRoot, "../dist");
const distIndexPath = path.join(distRoot, "index.html");
const hasClientBuild = existsSync(distIndexPath);
const usingLiveAi = Boolean(process.env.OPENAI_API_KEY);
const storePathConfigured = Boolean(process.env.PATHFORGE_STORE_PATH);

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(cors());
app.use((req, res, next) => {
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Permissions-Policy", "camera=(), geolocation=()");

  if (req.path.startsWith("/api/")) {
    res.setHeader("Cache-Control", "no-store");
  }

  next();
});
app.use(express.json({ limit: "2mb" }));

function getTokenFromRequest(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

async function getSessionUser(req) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return { token: "", user: null };
  }

  const user = await getUserFromToken(token);
  return { token, user };
}

function shouldPersistSensitiveData(user, preferences) {
  return !(preferences?.privateMode || user?.preferences?.privateMode);
}

function mergePreferences(currentPreferences = {}, payload = {}) {
  return {
    ...DEFAULT_PREFERENCES,
    ...currentPreferences,
    theme: payload.theme ?? currentPreferences.theme ?? DEFAULT_PREFERENCES.theme,
    assistantTone:
      payload.assistantTone ?? currentPreferences.assistantTone ?? DEFAULT_PREFERENCES.assistantTone,
    focusArea: payload.focusArea ?? currentPreferences.focusArea ?? DEFAULT_PREFERENCES.focusArea,
    weeklyGoal: payload.weeklyGoal ?? currentPreferences.weeklyGoal ?? DEFAULT_PREFERENCES.weeklyGoal,
    lifeNorthStar:
      payload.lifeNorthStar ?? currentPreferences.lifeNorthStar ?? DEFAULT_PREFERENCES.lifeNorthStar,
    personality:
      payload.personality ?? currentPreferences.personality ?? DEFAULT_PREFERENCES.personality,
    preferredMode:
      payload.preferredMode ?? currentPreferences.preferredMode ?? DEFAULT_PREFERENCES.preferredMode,
    privateMode:
      payload.privateMode ?? currentPreferences.privateMode ?? DEFAULT_PREFERENCES.privateMode,
    voiceEnabled:
      payload.voiceEnabled ?? currentPreferences.voiceEnabled ?? DEFAULT_PREFERENCES.voiceEnabled,
    remindersEnabled:
      payload.remindersEnabled ??
      currentPreferences.remindersEnabled ??
      DEFAULT_PREFERENCES.remindersEnabled,
    communityEnabled:
      payload.communityEnabled ??
      currentPreferences.communityEnabled ??
      DEFAULT_PREFERENCES.communityEnabled,
    planTier: payload.planTier ?? currentPreferences.planTier ?? DEFAULT_PREFERENCES.planTier,
  };
}

function trimCommunityPayload(payload = {}) {
  return {
    type: String(payload.type || "note").slice(0, 24),
    title: String(payload.title || "").trim().slice(0, 120),
    summary: String(payload.summary || "").trim().slice(0, 220),
    content: String(payload.content || "").trim().slice(0, 2400),
    sharedFrom: String(payload.sharedFrom || "Manual post").trim().slice(0, 80),
    collabOpen: Boolean(payload.collabOpen),
  };
}

app.get("/api/health", async (_req, res) => {
  const posts = await listCommunityPosts();
  res.json({
    ok: true,
    product: "PathForge AI",
    mode: getAiMode(),
    hasOpenAIKey: Boolean(process.env.OPENAI_API_KEY),
    communityPosts: posts.length,
  });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const result = await registerUser(req.body || {});
    res.json(result);
  } catch (error) {
    res.status(400).json({
      error: error?.message || "Unable to create account.",
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const result = await loginUser(req.body || {});
    res.json(result);
  } catch (error) {
    res.status(400).json({
      error: error?.message || "Unable to sign in.",
    });
  }
});

app.get("/api/auth/me", async (req, res) => {
  try {
    const { user } = await getSessionUser(req);
    if (!user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to load session.",
    });
  }
});

app.post("/api/preferences", async (req, res) => {
  try {
    const { token, user } = await getSessionUser(req);
    if (!user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    const payload = req.body || {};
    const updated = await updateUser(token, async (currentUser) => {
      currentUser.preferences = mergePreferences(currentUser.preferences, payload);
    });

    res.json({ user: updated });
  } catch (error) {
    const status = /Authentication required/i.test(error?.message || "") ? 401 : 400;
    res.status(status).json({
      error: error?.message || "Unable to save preferences.",
    });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const { token, user } = await getSessionUser(req);
    const message = String(req.body?.message || "").trim();
    const mode = req.body?.mode || "general";
    const preferences = mergePreferences(user?.preferences, req.body?.preferences || {});
    const history = Array.isArray(req.body?.history)
      ? req.body.history
      : Array.isArray(user?.chatHistory)
        ? user.chatHistory
        : [];

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const reply = await generateChatReply({
      message,
      mode,
      preferences,
      history,
    });

    let latestUser = buildStoredMessage({ role: "user", content: message, mode });
    let latestAssistant = buildStoredMessage({ role: "assistant", content: reply, mode });

    if (token && user && shouldPersistSensitiveData(user, preferences)) {
      const updated = await updateUser(token, async (currentUser) => {
        currentUser.chatHistory = trimHistory([
          ...(currentUser.chatHistory || []),
          latestUser,
          latestAssistant,
        ]);
        currentUser.progress = {
          ...(currentUser.progress || {}),
          chatSessions: (currentUser.progress?.chatSessions || 0) + 1,
        };
      });

      latestUser = updated.chatHistory.at(-2) || latestUser;
      latestAssistant = updated.chatHistory.at(-1) || latestAssistant;
    }

    res.json({
      message: latestAssistant,
      userMessage: latestUser,
    });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to process chat request.",
    });
  }
});

app.post("/api/notes", async (req, res) => {
  try {
    const { token, user } = await getSessionUser(req);
    const notes = String(req.body?.notes || "");
    const preferences = mergePreferences(user?.preferences, req.body?.preferences || {});

    if (!notes.trim()) {
      return res.status(400).json({ error: "Notes are required." });
    }

    const result = await simplifyNotes({ notes, preferences });
    let entry = buildStoredEntry({ raw: notes, result });

    if (token && user && shouldPersistSensitiveData(user, preferences)) {
      const updated = await updateUser(token, async (currentUser) => {
        const nextEntry = buildStoredEntry({ raw: notes, result });
        currentUser.notesHistory = [nextEntry, ...(currentUser.notesHistory || [])].slice(0, 12);
        currentUser.progress = {
          ...(currentUser.progress || {}),
          notesSessions: (currentUser.progress?.notesSessions || 0) + 1,
        };
      });

      entry = updated.notesHistory[0];
    }

    res.json({ entry });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to simplify notes.",
    });
  }
});

app.post("/api/career", async (req, res) => {
  try {
    const { token, user } = await getSessionUser(req);
    const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
    const preferences = mergePreferences(user?.preferences, req.body?.preferences || {});

    if (!answers.length) {
      return res.status(400).json({ error: "Career answers are required." });
    }

    const result = await generateCareerReport({ answers, preferences });
    let entry = buildStoredEntry({ answers, result });

    if (token && user && shouldPersistSensitiveData(user, preferences)) {
      const updated = await updateUser(token, async (currentUser) => {
        const nextEntry = buildStoredEntry({ answers, result });
        currentUser.careerAssessment = nextEntry;
        currentUser.progress = {
          ...(currentUser.progress || {}),
          careerCompletedAt: nextEntry.createdAt,
          streak: Math.max(currentUser.progress?.streak || 1, 3),
        };
      });

      entry = updated.careerAssessment;
    }

    res.json({ entry });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to generate career roadmap.",
    });
  }
});

app.post("/api/support", async (req, res) => {
  try {
    const { token, user } = await getSessionUser(req);
    const message = String(req.body?.message || "").trim();
    const crashout = Boolean(req.body?.crashout);
    const preferences = mergePreferences(user?.preferences, req.body?.preferences || {});

    if (!message) {
      return res.status(400).json({ error: "Support message is required." });
    }

    const result = await generateSupport({ message, preferences, crashout });
    let entry = buildStoredEntry({ message, result, crashout });

    if (token && user && shouldPersistSensitiveData(user, preferences)) {
      const updated = await updateUser(token, async (currentUser) => {
        const nextEntry = buildStoredEntry({ message, result, crashout });
        currentUser.supportHistory = [nextEntry, ...(currentUser.supportHistory || [])].slice(0, 12);
        currentUser.progress = {
          ...(currentUser.progress || {}),
          supportSessions: (currentUser.progress?.supportSessions || 0) + 1,
        };
      });

      entry = updated.supportHistory[0];
    }

    res.json({ entry });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to generate support response.",
    });
  }
});

app.post("/api/dashboard/missions", async (req, res) => {
  try {
    const { token, user } = await getSessionUser(req);
    const preferences = mergePreferences(user?.preferences, req.body?.preferences || {});
    const progress = user?.progress || req.body?.progress || {};
    const currentDashboard = mergeDailyDashboard(req.body?.dailyDashboard || user?.dailyDashboard || {});
    const result = await generateDashboardPlan({
      preferences,
      progress,
      dailyDashboard: currentDashboard,
    });

    if (token && user && shouldPersistSensitiveData(user, preferences)) {
      const updated = await updateUser(token, async (currentUser) => {
        currentUser.dailyDashboard = mergeDailyDashboard(result);
      });

      return res.json({ dailyDashboard: updated.dailyDashboard });
    }

    res.json({ dailyDashboard: mergeDailyDashboard(result) });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to generate daily dashboard.",
    });
  }
});

app.post("/api/dashboard/state", async (req, res) => {
  try {
    const { token, user } = await getSessionUser(req);
    if (!user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    const preferences = mergePreferences(user.preferences, req.body?.preferences || {});
    if (!shouldPersistSensitiveData(user, preferences)) {
      return res.json({ dailyDashboard: mergeDailyDashboard(req.body?.dailyDashboard || DEFAULT_DAILY_DASHBOARD) });
    }

    const updated = await updateUser(token, async (currentUser) => {
      currentUser.dailyDashboard = mergeDailyDashboard(req.body?.dailyDashboard || currentUser.dailyDashboard);
      currentUser.progress = {
        ...(currentUser.progress || {}),
        tasksCompleted: currentUser.dailyDashboard.tasks.filter((task) => task.done).length,
      };
    });

    res.json({ dailyDashboard: updated.dailyDashboard, progress: updated.progress });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to save dashboard state.",
    });
  }
});

app.post("/api/skills/plan", async (req, res) => {
  try {
    const { token, user } = await getSessionUser(req);
    const topic = String(req.body?.topic || "").trim();
    const level = String(req.body?.level || "Beginner").trim();
    const preferences = mergePreferences(user?.preferences, req.body?.preferences || {});

    if (!topic) {
      return res.status(400).json({ error: "Skill topic is required." });
    }

    const currentSkillBuilder = mergeSkillBuilder(user?.skillBuilder || req.body?.skillBuilder || DEFAULT_SKILL_BUILDER);
    const currentPlan = await generateSkillPlan({ topic, level, preferences });
    const skillBuilder = mergeSkillBuilder({
      ...currentSkillBuilder,
      topic,
      level,
      currentPlan,
    });

    if (token && user && shouldPersistSensitiveData(user, preferences)) {
      const updated = await updateUser(token, async (currentUser) => {
        currentUser.skillBuilder = skillBuilder;
        currentUser.progress = {
          ...(currentUser.progress || {}),
          skillSessions: (currentUser.progress?.skillSessions || 0) + 1,
        };
      });

      return res.json({ skillBuilder: updated.skillBuilder, progress: updated.progress });
    }

    res.json({ skillBuilder });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to generate skill plan.",
    });
  }
});

app.post("/api/skills/state", async (req, res) => {
  try {
    const { token, user } = await getSessionUser(req);
    if (!user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    const preferences = mergePreferences(user.preferences, req.body?.preferences || {});
    const payload = mergeSkillBuilder(req.body?.skillBuilder || DEFAULT_SKILL_BUILDER);

    if (!shouldPersistSensitiveData(user, preferences)) {
      return res.json({ skillBuilder: payload });
    }

    const updated = await updateUser(token, async (currentUser) => {
      currentUser.skillBuilder = payload;
      currentUser.progress = {
        ...(currentUser.progress || {}),
        skillSessions: Math.max(
          currentUser.progress?.skillSessions || 0,
          payload.completedChallenges.length
        ),
      };
    });

    res.json({ skillBuilder: updated.skillBuilder, progress: updated.progress });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to save skill builder state.",
    });
  }
});

app.get("/api/community/posts", async (_req, res) => {
  try {
    const posts = await listCommunityPosts();
    res.json({ posts });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to load community posts.",
    });
  }
});

app.post("/api/community/posts", async (req, res) => {
  try {
    const { user } = await getSessionUser(req);
    const payload = trimCommunityPayload(req.body || {});
    const preferences = mergePreferences(user?.preferences, req.body?.preferences || {});

    if (!payload.title || !payload.summary || !payload.content) {
      return res.status(400).json({ error: "Title, summary, and content are required." });
    }

    if (user && !preferences.communityEnabled) {
      return res.status(403).json({ error: "Community sharing is disabled in settings." });
    }

    if (user && !shouldPersistSensitiveData(user, preferences)) {
      return res.status(403).json({ error: "Community sharing is not available in private mode." });
    }

    const post = await createCommunityPost({
      ...payload,
      authorName: user?.name || String(req.body?.authorName || "Guest Pathfinder").trim(),
    });

    res.json({ post });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "Unable to create community post.",
    });
  }
});

if (hasClientBuild) {
  app.use(
    express.static(distRoot, {
      index: false,
      maxAge: "1h",
      extensions: ["html"],
    })
  );

  app.get("*", (req, res) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "API route not found." });
    }

    return res.sendFile(distIndexPath);
  });
}

app.listen(port, host, () => {
  console.log(`PathForge AI server running on http://${host}:${port}`);
  if (hasClientBuild) {
    console.log(`Serving production client from ${distRoot}`);
  }
  if (!usingLiveAi) {
    console.log("OpenAI key not configured. PathForge is running in demo AI mode.");
  }
  if (process.env.NODE_ENV === "production" && !storePathConfigured) {
    console.log(
      "PATHFORGE_STORE_PATH is not set. User data will use the local server filesystem, which may be ephemeral on some hosts."
    );
  }
});
