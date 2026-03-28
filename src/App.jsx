import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  startTransition,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./app.css";
import { api } from "./lib/api";
import {
  CAREER_TESTS,
  CHAT_MODES,
  CHAT_STARTERS,
  COMMUNITY_SEED,
  CRASHOUT_PROMPT,
  DEFAULT_DAILY_DASHBOARD,
  DEFAULT_PREFERENCES,
  DEFAULT_PROGRESS,
  DEFAULT_SKILL_BUILDER,
  FEATURE_HIGHLIGHTS,
  LANDING_FAQ,
  LANDING_LOOP_STEPS,
  LANDING_MODE_CARDS,
  LANDING_STATS,
  NAV_ITEMS,
  PLAN_OPTIONS,
  SAMPLE_NOTES,
  SUPPORT_PROMPTS,
  TOOL_CARDS,
} from "./lib/pathforge-data";
import {
  createLocalCareerResult,
  createLocalChatReply,
  createLocalCommunityPosts,
  createLocalDashboard,
  createLocalNotesResult,
  createLocalSkillPlan,
  createLocalSupportResult,
} from "./lib/local-ai";
import { AuthModal } from "./components/AuthModal";
import { HomeView } from "./components/HomeView";
import { DashboardView } from "./components/DashboardView";
import { ChatView } from "./components/ChatView";
import { NotesView } from "./components/NotesView";
import { CareerView } from "./components/CareerView";
import { SupportView } from "./components/SupportView";
import { SkillBuilderView } from "./components/SkillBuilderView";
import { CommunityView } from "./components/CommunityView";
import { SettingsView } from "./components/SettingsView";

const STORAGE_KEYS = {
  guest: "pathforge-ai-guest-state",
  theme: "pathforge-ai-theme",
  token: "pathforge-ai-session-token",
  community: "pathforge-ai-community-posts",
};

function buildWelcomeMessage() {
  return {
    id: "welcome-seed",
    role: "assistant",
    mode: "general",
    createdAt: new Date().toISOString(),
    content:
      "I am PathForge AI. Ask me to help with code, notes, goals, career choices, productivity, or emotional support.",
  };
}

function createDefaultWorkspace() {
  return {
    preferences: { ...DEFAULT_PREFERENCES },
    progress: { ...DEFAULT_PROGRESS },
    dailyDashboard: { ...DEFAULT_DAILY_DASHBOARD, tasks: [...DEFAULT_DAILY_DASHBOARD.tasks], reminders: [...DEFAULT_DAILY_DASHBOARD.reminders], dailyGoals: [...DEFAULT_DAILY_DASHBOARD.dailyGoals] },
    skillBuilder: { ...DEFAULT_SKILL_BUILDER, completedChallenges: [], improvementLog: [] },
    chatHistory: [buildWelcomeMessage()],
    notesHistory: [],
    supportHistory: [],
    careerAssessment: null,
    communityBookmarks: [],
  };
}

function normalizeWorkspace(workspace = {}) {
  const fallback = createDefaultWorkspace();

  return {
    preferences: {
      ...fallback.preferences,
      ...(workspace.preferences || {}),
    },
    progress: {
      ...fallback.progress,
      ...(workspace.progress || {}),
    },
    dailyDashboard: createLocalDashboard(workspace.dailyDashboard || fallback.dailyDashboard, workspace.preferences || fallback.preferences, workspace.progress || fallback.progress),
    skillBuilder: {
      ...fallback.skillBuilder,
      ...(workspace.skillBuilder || {}),
      completedChallenges: Array.isArray(workspace.skillBuilder?.completedChallenges)
        ? workspace.skillBuilder.completedChallenges
        : [],
      improvementLog: Array.isArray(workspace.skillBuilder?.improvementLog)
        ? workspace.skillBuilder.improvementLog
        : [],
    },
    chatHistory: Array.isArray(workspace.chatHistory) && workspace.chatHistory.length
      ? workspace.chatHistory
      : fallback.chatHistory,
    notesHistory: Array.isArray(workspace.notesHistory) ? workspace.notesHistory : [],
    supportHistory: Array.isArray(workspace.supportHistory) ? workspace.supportHistory : [],
    careerAssessment: workspace.careerAssessment || null,
    communityBookmarks: Array.isArray(workspace.communityBookmarks) ? workspace.communityBookmarks : [],
  };
}

function normalizeWorkspaceFromUser(user) {
  return normalizeWorkspace({
    preferences: user.preferences,
    progress: user.progress,
    dailyDashboard: user.dailyDashboard,
    skillBuilder: user.skillBuilder,
    chatHistory: user.chatHistory,
    notesHistory: user.notesHistory,
    supportHistory: user.supportHistory,
    careerAssessment: user.careerAssessment,
    communityBookmarks: user.communityBookmarks,
  });
}

function readGuestWorkspace() {
  if (typeof window === "undefined") {
    return createDefaultWorkspace();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.guest);
    return raw ? normalizeWorkspace(JSON.parse(raw)) : createDefaultWorkspace();
  } catch {
    return createDefaultWorkspace();
  }
}

function getInitialTheme() {
  if (typeof window === "undefined") {
    return "dark";
  }

  return window.localStorage.getItem(STORAGE_KEYS.theme) || DEFAULT_PREFERENCES.theme;
}

function getInitialToken() {
  if (typeof window === "undefined") {
    return "";
  }

  return window.localStorage.getItem(STORAGE_KEYS.token) || "";
}

function getViewFromHash() {
  if (typeof window === "undefined") {
    return "home";
  }

  const hash = window.location.hash.replace("#", "");
  return NAV_ITEMS.some((item) => item.id === hash) ? hash : "home";
}

function createLocalEntry(payload) {
  return {
    id: Math.random().toString(16).slice(2),
    createdAt: new Date().toISOString(),
    ...payload,
  };
}

function mergePostsById(posts = []) {
  return Array.from(new Map(posts.map((post) => [post.id, post])).values()).sort((left, right) => {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}

function readLocalCommunityPosts() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.community);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalCommunityPosts(posts) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEYS.community, JSON.stringify(posts));
}

function formatAuthUser(user) {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

export default function App() {
  const [view, setView] = useState(getViewFromHash);
  const [theme, setTheme] = useState(getInitialTheme);
  const [sessionToken, setSessionToken] = useState(getInitialToken);
  const [user, setUser] = useState(null);
  const [workspace, setWorkspace] = useState(readGuestWorkspace);
  const [appMode, setAppMode] = useState("demo");
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [communityPosts, setCommunityPosts] = useState(() => createLocalCommunityPosts(readLocalCommunityPosts()));
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("register");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [chatMode, setChatMode] = useState("general");
  const [chatLoading, setChatLoading] = useState(false);
  const [notesInput, setNotesInput] = useState("");
  const [notesLoading, setNotesLoading] = useState(false);
  const [careerAnswers, setCareerAnswers] = useState({});
  const [careerLoading, setCareerLoading] = useState(false);
  const [supportInput, setSupportInput] = useState("");
  const [supportLoading, setSupportLoading] = useState(false);
  const [dashboardQuery, setDashboardQuery] = useState("");
  const [taskDraft, setTaskDraft] = useState("");
  const [skillTopic, setSkillTopic] = useState(DEFAULT_SKILL_BUILDER.topic);
  const [skillLevel, setSkillLevel] = useState(DEFAULT_SKILL_BUILDER.level);
  const [skillLoading, setSkillLoading] = useState(false);
  const [communityLoading, setCommunityLoading] = useState(false);
  const [composePost, setComposePost] = useState({
    type: "notes",
    title: "",
    summary: "",
    content: "",
    collabOpen: false,
  });
  const [isListening, setIsListening] = useState(false);
  const deferredQuery = useDeferredValue(dashboardQuery);
  const recognitionRef = useRef(null);
  const voiceTargetRef = useRef("chat");

  const visibleHistory = workspace.chatHistory.length ? workspace.chatHistory : [buildWelcomeMessage()];
  const latestNotesEntry = workspace.notesHistory[0] || null;
  const latestSupportEntry = workspace.supportHistory[0] || null;
  const latestCareerEntry = workspace.careerAssessment || null;
  const latestSkillPlan = workspace.skillBuilder.currentPlan || null;
  const canPersistRemotely = Boolean(sessionToken && user && !workspace.preferences.privateMode);
  const apiToken = canPersistRemotely ? sessionToken : "";

  const filteredToolCards = useMemo(() => {
    if (!deferredQuery.trim()) {
      return TOOL_CARDS;
    }

    const search = deferredQuery.trim().toLowerCase();
    return TOOL_CARDS.filter((tool) => {
      const haystack = `${tool.title} ${tool.eyebrow} ${tool.description}`.toLowerCase();
      return haystack.includes(search);
    });
  }, [deferredQuery]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    if (workspace.preferences.privateMode || sessionToken) {
      window.localStorage.removeItem(STORAGE_KEYS.guest);
      return;
    }

    window.localStorage.setItem(STORAGE_KEYS.guest, JSON.stringify(workspace));
  }, [workspace, sessionToken]);

  useEffect(() => {
    setSkillTopic(workspace.skillBuilder.topic || DEFAULT_SKILL_BUILDER.topic);
    setSkillLevel(workspace.skillBuilder.level || DEFAULT_SKILL_BUILDER.level);
  }, [workspace.skillBuilder.topic, workspace.skillBuilder.level]);

  useEffect(() => {
    const handleHashChange = () => {
      startTransition(() => {
        setView(getViewFromHash());
      });
    };

    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    api
      .getHealth()
      .then((data) => {
        setAppMode(data.mode || "demo");
      })
      .catch(() => {
        setAppMode("demo");
      });
  }, []);

  useEffect(() => {
    if (!sessionToken || !online) {
      return;
    }

    let cancelled = false;

    api
      .me(sessionToken)
      .then(({ user: nextUser }) => {
        if (cancelled) {
          return;
        }

        setUser(formatAuthUser(nextUser));
        setWorkspace(normalizeWorkspaceFromUser(nextUser));
        setTheme(nextUser.preferences?.theme || DEFAULT_PREFERENCES.theme);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        setUser(null);
        pushStatus("Cloud memory is unavailable right now. PathForge will keep working locally.");
      });

    return () => {
      cancelled = true;
    };
  }, [sessionToken, online]);

  useEffect(() => {
    async function loadCommunity() {
      const localPosts = readLocalCommunityPosts();

      if (!online) {
        setCommunityPosts(createLocalCommunityPosts(localPosts));
        return;
      }

      try {
        const response = await api.getCommunityPosts();
        setCommunityPosts(mergePostsById([...(response.posts || []), ...localPosts, ...COMMUNITY_SEED]));
      } catch {
        setCommunityPosts(createLocalCommunityPosts(localPosts));
      }
    }

    void loadCommunity();
  }, [online]);

  useEffect(() => {
    if (!statusMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => setStatusMessage(""), 2600);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return undefined;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();

      if (!transcript) {
        return;
      }

      if (voiceTargetRef.current === "chat") {
        setChatInput((current) => `${current ? `${current} ` : ""}${transcript}`.trim());
      } else {
        setSupportInput((current) => `${current ? `${current} ` : ""}${transcript}`.trim());
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;

    return () => {
      recognitionRef.current = null;
    };
  }, []);

  function navigate(nextView) {
    window.location.hash = nextView;
    startTransition(() => {
      setView(nextView);
    });
  }

  function pushStatus(message) {
    setStatusMessage(message);
  }

  function updateWorkspace(nextWorkspace) {
    startTransition(() => {
      setWorkspace(normalizeWorkspace(nextWorkspace));
    });
  }

  function handlePreferenceChange(key, value) {
    const nextPreferences = {
      ...workspace.preferences,
      [key]: value,
    };

    updateWorkspace({
      ...workspace,
      preferences: nextPreferences,
    });

    if (key === "theme") {
      setTheme(value);
    }

    if (key === "privateMode" && value) {
      pushStatus("Private mode enabled. New activity will stay session-only.");
    }
  }

  function handleThemeToggle() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    handlePreferenceChange("theme", nextTheme);
  }

  async function handleSavePreferences() {
    setSavingPreferences(true);

    try {
      if (sessionToken) {
        const response = await api.savePreferences(workspace.preferences, sessionToken);
        updateWorkspace(normalizeWorkspaceFromUser(response.user));
      }

      pushStatus(sessionToken ? "Settings saved to PathForge memory." : "Settings saved locally.");
    } catch (error) {
      pushStatus(error.message);
    } finally {
      setSavingPreferences(false);
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const response =
        authMode === "register" ? await api.register(authForm) : await api.login(authForm);

      window.localStorage.setItem(STORAGE_KEYS.token, response.token);
      setSessionToken(response.token);
      setUser(formatAuthUser(response.user));
      setWorkspace(normalizeWorkspaceFromUser(response.user));
      setTheme(response.user.preferences?.theme || DEFAULT_PREFERENCES.theme);
      setAuthOpen(false);
      setAuthForm({ name: "", email: "", password: "" });
      pushStatus(authMode === "register" ? "Account created." : "Signed in.");
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(STORAGE_KEYS.token);
    setSessionToken("");
    setUser(null);
    setWorkspace(readGuestWorkspace());
    pushStatus("Signed out. Guest workspace restored.");
  }

  function startListening(target) {
    if (!recognitionRef.current) {
      pushStatus("Voice input is not supported in this browser.");
      return;
    }

    try {
      voiceTargetRef.current = target;
      setIsListening(true);
      recognitionRef.current.start();
    } catch {
      setIsListening(false);
    }
  }

  function speakText(text) {
    if (!workspace.preferences.voiceEnabled) {
      pushStatus("Enable voice interaction in settings first.");
      return;
    }

    if (!("speechSynthesis" in window)) {
      pushStatus("Text-to-speech is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = workspace.preferences.personality === "mentor" ? 0.95 : 1;
    utterance.pitch = workspace.preferences.personality === "coach" ? 1.06 : 1;
    window.speechSynthesis.speak(utterance);
  }

  function speakLatestChat() {
    const latestAssistant = [...visibleHistory].reverse().find((item) => item.role === "assistant");
    if (!latestAssistant) {
      pushStatus("There is no assistant message to read aloud yet.");
      return;
    }

    speakText(latestAssistant.content);
  }

  function speakLatestSupport() {
    if (!latestSupportEntry) {
      pushStatus("There is no support response to read aloud yet.");
      return;
    }

    speakText(latestSupportEntry.result.supportiveMessage);
  }

  async function runChatMessage(text) {
    const message = String(text || "").trim();
    if (!message || chatLoading) {
      return;
    }

    setChatLoading(true);

    try {
      let response;

      if (online) {
        response = await api.chat(
          {
            message,
            mode: chatMode,
            history: workspace.preferences.privateMode ? [] : workspace.chatHistory,
            preferences: workspace.preferences,
          },
          apiToken
        );
      } else {
        const reply = createLocalChatReply({
          message,
          mode: chatMode,
          preferences: workspace.preferences,
          history: workspace.chatHistory,
        });
        response = {
          userMessage: createLocalEntry({ role: "user", content: message, mode: chatMode }),
          message: createLocalEntry({ role: "assistant", content: reply, mode: chatMode }),
        };
      }

      updateWorkspace({
        ...workspace,
        chatHistory: [...workspace.chatHistory, response.userMessage, response.message],
        progress: {
          ...workspace.progress,
          chatSessions: (workspace.progress.chatSessions || 0) + 1,
        },
      });
      setChatInput("");
    } catch (error) {
      const reply = createLocalChatReply({
        message,
        mode: chatMode,
        preferences: workspace.preferences,
        history: workspace.chatHistory,
      });

      updateWorkspace({
        ...workspace,
        chatHistory: [
          ...workspace.chatHistory,
          createLocalEntry({ role: "user", content: message, mode: chatMode }),
          createLocalEntry({ role: "assistant", content: reply, mode: chatMode }),
        ],
        progress: {
          ...workspace.progress,
          chatSessions: (workspace.progress.chatSessions || 0) + 1,
        },
      });
      setChatInput("");
      pushStatus(`Using offline chat fallback. ${error.message}`);
    } finally {
      setChatLoading(false);
    }
  }

  function handleChatSend(event) {
    event.preventDefault();
    void runChatMessage(chatInput);
  }

  function handleChatComposerKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void runChatMessage(chatInput);
    }
  }

  async function handleSimplifyNotes() {
    if (!notesInput.trim() || notesLoading) {
      return;
    }

    setNotesLoading(true);

    try {
      let response;

      if (online) {
        response = await api.simplifyNotes(
          {
            notes: notesInput,
            preferences: workspace.preferences,
          },
          apiToken
        );
      } else {
        response = {
          entry: createLocalEntry({
            raw: notesInput,
            result: createLocalNotesResult(notesInput),
          }),
        };
      }

      updateWorkspace({
        ...workspace,
        notesHistory: [response.entry, ...workspace.notesHistory].slice(0, 10),
        progress: {
          ...workspace.progress,
          notesSessions: (workspace.progress.notesSessions || 0) + 1,
        },
      });
    } catch (error) {
      updateWorkspace({
        ...workspace,
        notesHistory: [
          createLocalEntry({
            raw: notesInput,
            result: createLocalNotesResult(notesInput),
          }),
          ...workspace.notesHistory,
        ].slice(0, 10),
        progress: {
          ...workspace.progress,
          notesSessions: (workspace.progress.notesSessions || 0) + 1,
        },
      });
      pushStatus(`Using offline notes fallback. ${error.message}`);
    } finally {
      setNotesLoading(false);
    }
  }

  function handleCareerAnswer(testId, question, option) {
    setCareerAnswers((current) => ({
      ...current,
      [question.id]: {
        testId,
        questionId: question.id,
        question: question.prompt,
        id: option.id,
        label: option.label,
        scores: option.scores,
      },
    }));
  }

  async function handleCareerAnalyze() {
    if (careerLoading) {
      return;
    }

    const answers = Object.values(careerAnswers);
    if (!answers.length) {
      return;
    }

    setCareerLoading(true);

    try {
      let response;

      if (online) {
        response = await api.analyzeCareer(
          {
            answers,
            preferences: workspace.preferences,
          },
          apiToken
        );
      } else {
        response = {
          entry: createLocalEntry({
            answers,
            result: createLocalCareerResult(answers, workspace.preferences),
          }),
        };
      }

      updateWorkspace({
        ...workspace,
        careerAssessment: response.entry,
        progress: {
          ...workspace.progress,
          careerCompletedAt: response.entry.createdAt,
        },
      });
    } catch (error) {
      updateWorkspace({
        ...workspace,
        careerAssessment: createLocalEntry({
          answers,
          result: createLocalCareerResult(answers, workspace.preferences),
        }),
        progress: {
          ...workspace.progress,
          careerCompletedAt: new Date().toISOString(),
        },
      });
      pushStatus(`Using offline career fallback. ${error.message}`);
    } finally {
      setCareerLoading(false);
    }
  }

  async function runSupportMessage(message, crashout = false) {
    const text = String(message || "").trim();
    if (!text || supportLoading) {
      return;
    }

    setSupportLoading(true);

    try {
      let response;

      if (online) {
        response = await api.support(
          {
            message: text,
            preferences: workspace.preferences,
            crashout,
          },
          apiToken
        );
      } else {
        response = {
          entry: createLocalEntry({
            message: text,
            crashout,
            result: createLocalSupportResult(text, crashout),
          }),
        };
      }

      updateWorkspace({
        ...workspace,
        supportHistory: [response.entry, ...workspace.supportHistory].slice(0, 10),
        progress: {
          ...workspace.progress,
          supportSessions: (workspace.progress.supportSessions || 0) + 1,
        },
      });
      setSupportInput("");
    } catch (error) {
      updateWorkspace({
        ...workspace,
        supportHistory: [
          createLocalEntry({
            message: text,
            crashout,
            result: createLocalSupportResult(text, crashout),
          }),
          ...workspace.supportHistory,
        ].slice(0, 10),
        progress: {
          ...workspace.progress,
          supportSessions: (workspace.progress.supportSessions || 0) + 1,
        },
      });
      setSupportInput("");
      pushStatus(`Using offline support fallback. ${error.message}`);
    } finally {
      setSupportLoading(false);
    }
  }

  function handleSupportSubmit() {
    void runSupportMessage(supportInput, false);
  }

  function handleCrashout() {
    navigate("support");
    setSupportInput(CRASHOUT_PROMPT);
    void runSupportMessage(CRASHOUT_PROMPT, true);
  }

  async function handleGenerateMission() {
    try {
      let dailyDashboard;

      if (online) {
        const response = await api.getDashboardMission(
          {
            preferences: workspace.preferences,
            progress: workspace.progress,
            dailyDashboard: workspace.dailyDashboard,
          },
          apiToken
        );
        dailyDashboard = response.dailyDashboard;
      } else {
        dailyDashboard = createLocalDashboard(
          workspace.dailyDashboard,
          workspace.preferences,
          workspace.progress
        );
      }

      updateWorkspace({
        ...workspace,
        dailyDashboard,
      });
    } catch (error) {
      updateWorkspace({
        ...workspace,
        dailyDashboard: createLocalDashboard(
          workspace.dailyDashboard,
          workspace.preferences,
          workspace.progress
        ),
      });
      pushStatus(`Using offline mission generator. ${error.message}`);
    }
  }

  async function persistDashboardState(nextDashboard) {
    if (!apiToken || !online) {
      return;
    }

    try {
      const response = await api.saveDashboardState(
        {
          dailyDashboard: nextDashboard,
          preferences: workspace.preferences,
        },
        apiToken
      );

      updateWorkspace({
        ...workspace,
        dailyDashboard: response.dailyDashboard,
        progress: {
          ...workspace.progress,
          ...(response.progress || {}),
        },
      });
    } catch {
      // Keep local optimistic state.
    }
  }

  function handleToggleTask(taskId) {
    const tasks = workspace.dailyDashboard.tasks.map((task) =>
      task.id === taskId ? { ...task, done: !task.done } : task
    );
    const nextDashboard = createLocalDashboard(
      { ...workspace.dailyDashboard, tasks },
      workspace.preferences,
      workspace.progress
    );

    updateWorkspace({
      ...workspace,
      dailyDashboard: nextDashboard,
      progress: {
        ...workspace.progress,
        tasksCompleted: tasks.filter((task) => task.done).length,
      },
    });

    void persistDashboardState(nextDashboard);
  }

  function handleAddTask() {
    const title = taskDraft.trim();
    if (!title) {
      return;
    }

    const tasks = [
      ...workspace.dailyDashboard.tasks,
      {
        id: `task-${Date.now()}`,
        title,
        category: "Custom",
        done: false,
      },
    ];
    const nextDashboard = createLocalDashboard(
      { ...workspace.dailyDashboard, tasks },
      workspace.preferences,
      workspace.progress
    );

    updateWorkspace({
      ...workspace,
      dailyDashboard: nextDashboard,
    });
    setTaskDraft("");
    void persistDashboardState(nextDashboard);
  }

  async function handleGenerateSkillPlan() {
    const topic = skillTopic.trim();
    if (!topic || skillLoading) {
      return;
    }

    setSkillLoading(true);

    try {
      let skillBuilder;

      if (online) {
        const response = await api.generateSkillPlan(
          {
            topic,
            level: skillLevel,
            preferences: workspace.preferences,
            skillBuilder: workspace.skillBuilder,
          },
          apiToken
        );
        skillBuilder = response.skillBuilder;
      } else {
        skillBuilder = {
          ...workspace.skillBuilder,
          topic,
          level: skillLevel,
          currentPlan: createLocalSkillPlan(topic, skillLevel, workspace.preferences),
        };
      }

      updateWorkspace({
        ...workspace,
        skillBuilder,
        progress: {
          ...workspace.progress,
          skillSessions: (workspace.progress.skillSessions || 0) + 1,
        },
      });
    } catch (error) {
      updateWorkspace({
        ...workspace,
        skillBuilder: {
          ...workspace.skillBuilder,
          topic,
          level: skillLevel,
          currentPlan: createLocalSkillPlan(topic, skillLevel, workspace.preferences),
        },
        progress: {
          ...workspace.progress,
          skillSessions: (workspace.progress.skillSessions || 0) + 1,
        },
      });
      pushStatus(`Using offline skill builder fallback. ${error.message}`);
    } finally {
      setSkillLoading(false);
    }
  }

  async function persistSkillState(nextSkillBuilder) {
    if (!apiToken || !online) {
      return;
    }

    try {
      await api.saveSkillState(
        {
          skillBuilder: nextSkillBuilder,
          preferences: workspace.preferences,
        },
        apiToken
      );
    } catch {
      // Keep optimistic client state.
    }
  }

  function handleToggleChallenge(challenge) {
    const completedChallenges = workspace.skillBuilder.completedChallenges.includes(challenge)
      ? workspace.skillBuilder.completedChallenges.filter((item) => item !== challenge)
      : [...workspace.skillBuilder.completedChallenges, challenge];

    const nextSkillBuilder = {
      ...workspace.skillBuilder,
      completedChallenges,
      improvementLog: [
        {
          at: new Date().toISOString(),
          note: `Updated challenge: ${challenge}`,
        },
        ...workspace.skillBuilder.improvementLog,
      ].slice(0, 20),
    };

    updateWorkspace({
      ...workspace,
      skillBuilder: nextSkillBuilder,
      progress: {
        ...workspace.progress,
        skillSessions: Math.max(workspace.progress.skillSessions || 0, completedChallenges.length),
      },
    });

    void persistSkillState(nextSkillBuilder);
  }

  function updateComposePost(key, value) {
    setComposePost((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function createCommunityPost(post) {
    if (workspace.preferences.privateMode) {
      pushStatus("Community sharing is disabled in private mode.");
      return;
    }

    if (!workspace.preferences.communityEnabled) {
      pushStatus("Enable community features in settings first.");
      return;
    }

    setCommunityLoading(true);

    try {
      let createdPost;

      try {
        if (online) {
          const response = await api.createCommunityPost(
            {
              ...post,
              preferences: workspace.preferences,
              authorName: user?.name || "Guest Pathfinder",
            },
            apiToken
          );
          createdPost = response.post;
        } else {
          throw new Error("Offline");
        }
      } catch {
        createdPost = createLocalEntry({
          ...post,
          authorName: user?.name || "Guest Pathfinder",
        });
      }

      const nextLocalPosts = mergePostsById([createdPost, ...readLocalCommunityPosts()]);
      saveLocalCommunityPosts(nextLocalPosts);
      setCommunityPosts(mergePostsById([createdPost, ...communityPosts]));
      pushStatus("Shared with the community feed.");
      setComposePost({
        type: "notes",
        title: "",
        summary: "",
        content: "",
        collabOpen: false,
      });
    } catch (error) {
      pushStatus(error.message);
    } finally {
      setCommunityLoading(false);
    }
  }

  function handleCreateCommunityPost() {
    if (!composePost.title.trim() || !composePost.summary.trim() || !composePost.content.trim()) {
      pushStatus("Add a title, summary, and content before sharing.");
      return;
    }

    void createCommunityPost({
      ...composePost,
      sharedFrom: "Manual post",
    });
  }

  function shareLatestNote() {
    if (!latestNotesEntry) {
      pushStatus("There is no notes summary to share yet.");
      return;
    }

    void createCommunityPost({
      type: "notes",
      title: "Shared note summary",
      summary: latestNotesEntry.result.summary,
      content: latestNotesEntry.result.easyExplanation,
      collabOpen: false,
      sharedFrom: "Notes Simplifier",
    });
  }

  function shareLatestCareer() {
    if (!latestCareerEntry) {
      pushStatus("Generate a career roadmap before sharing it.");
      return;
    }

    void createCommunityPost({
      type: "roadmap",
      title: latestCareerEntry.result.profileTitle,
      summary: latestCareerEntry.result.interestSummary,
      content: latestCareerEntry.result.stepPlan.join(" "),
      collabOpen: true,
      sharedFrom: "Career Lab",
    });
  }

  function shareLatestSkill() {
    if (!latestSkillPlan) {
      pushStatus("Generate a skill plan before sharing it.");
      return;
    }

    void createCommunityPost({
      type: "skill-plan",
      title: latestSkillPlan.topic,
      summary: latestSkillPlan.summary,
      content: latestSkillPlan.learningPath.join(" "),
      collabOpen: true,
      sharedFrom: "Skill Builder",
    });
  }

  function renderView() {
    if (view === "dashboard") {
      return (
        <DashboardView
          appMode={appMode}
          isLoggedIn={Boolean(user)}
          navigate={navigate}
          online={online}
          onAddTask={handleAddTask}
          onCrashout={handleCrashout}
          onGenerateMission={handleGenerateMission}
          onToggleTask={handleToggleTask}
          profile={workspace}
          query={dashboardQuery}
          setQuery={setDashboardQuery}
          setTaskDraft={setTaskDraft}
          taskDraft={taskDraft}
          toolCards={filteredToolCards}
        />
      );
    }

    if (view === "chat") {
      return (
        <ChatView
          history={visibleHistory}
          input={chatInput}
          isListening={isListening}
          loading={chatLoading}
          mode={chatMode}
          modes={CHAT_MODES}
          onChangeInput={setChatInput}
          onComposerKeyDown={handleChatComposerKeyDown}
          onModeChange={setChatMode}
          onSend={handleChatSend}
          onSpeakLatest={speakLatestChat}
          onStartListening={startListening}
          personality={workspace.preferences.personality}
          privateMode={workspace.preferences.privateMode}
          starters={CHAT_STARTERS}
          voiceEnabled={workspace.preferences.voiceEnabled}
        />
      );
    }

    if (view === "skills") {
      return (
        <SkillBuilderView
          canShare={!workspace.preferences.privateMode && workspace.preferences.communityEnabled}
          level={skillLevel}
          loading={skillLoading}
          onChangeLevel={setSkillLevel}
          onChangeTopic={setSkillTopic}
          onGenerate={handleGenerateSkillPlan}
          onShareLatest={shareLatestSkill}
          onToggleChallenge={handleToggleChallenge}
          skillBuilder={workspace.skillBuilder}
          topic={skillTopic}
        />
      );
    }

    if (view === "notes") {
      return (
        <NotesView
          canShare={!workspace.preferences.privateMode && workspace.preferences.communityEnabled}
          history={workspace.notesHistory.slice(0, 4)}
          latestEntry={latestNotesEntry}
          loading={notesLoading}
          notesInput={notesInput}
          onChangeInput={setNotesInput}
          onLoadSample={() => setNotesInput(SAMPLE_NOTES)}
          onShareLatest={shareLatestNote}
          onSimplify={handleSimplifyNotes}
        />
      );
    }

    if (view === "career") {
      return (
        <CareerView
          answeredCount={Object.keys(careerAnswers).length}
          answers={careerAnswers}
          latestEntry={latestCareerEntry}
          loading={careerLoading}
          onAnalyze={handleCareerAnalyze}
          onAnswer={handleCareerAnswer}
          onShareLatest={shareLatestCareer}
          planTier={workspace.preferences.planTier}
          tests={CAREER_TESTS}
          totalQuestions={CAREER_TESTS.reduce((total, test) => total + test.questions.length, 0)}
        />
      );
    }

    if (view === "support") {
      return (
        <SupportView
          history={workspace.supportHistory.slice(0, 4)}
          input={supportInput}
          isListening={isListening}
          latestEntry={latestSupportEntry}
          loading={supportLoading}
          onChangeInput={setSupportInput}
          onCrashout={handleCrashout}
          onPrompt={setSupportInput}
          onSpeakLatest={speakLatestSupport}
          onStartListening={startListening}
          onSubmit={handleSupportSubmit}
          prompts={SUPPORT_PROMPTS}
          voiceEnabled={workspace.preferences.voiceEnabled}
        />
      );
    }

    if (view === "community") {
      return (
        <CommunityView
          canShare={!workspace.preferences.privateMode && workspace.preferences.communityEnabled}
          compose={composePost}
          loading={communityLoading}
          onChangeCompose={updateComposePost}
          onCreatePost={handleCreateCommunityPost}
          onShareLatestCareer={shareLatestCareer}
          onShareLatestNote={shareLatestNote}
          onShareLatestSkill={shareLatestSkill}
          posts={communityPosts}
          privateMode={workspace.preferences.privateMode}
        />
      );
    }

    if (view === "settings") {
      return (
        <SettingsView
          onPreferenceChange={handlePreferenceChange}
          onSave={handleSavePreferences}
          preferences={workspace.preferences}
          saving={savingPreferences}
        />
      );
    }

    return (
      <HomeView
        appMode={appMode}
        faqItems={LANDING_FAQ}
        featureHighlights={FEATURE_HIGHLIGHTS}
        isLoggedIn={Boolean(user)}
        landingStats={LANDING_STATS}
        modeCards={LANDING_MODE_CARDS}
        navigate={navigate}
        onOpenAuth={() => {
          setAuthMode("register");
          setAuthOpen(true);
        }}
        online={online}
        planOptions={PLAN_OPTIONS}
        workflowSteps={LANDING_LOOP_STEPS}
      />
    );
  }

  return (
    <div className="app-shell">
      <div className="background-grid" />
      <div className="glow glow-one" />
      <div className="glow glow-two" />
      <div className="glow glow-three" />

      <header className="topbar">
        <button className="brand" onClick={() => navigate("home")} type="button">
          <span className="brand-mark">PF</span>
          <span>
            <strong>PathForge AI</strong>
            <small>Personal Life Operating System</small>
          </span>
        </button>

        <nav className="nav-links" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <button
              className={view === item.id ? "nav-link active" : "nav-link"}
              key={item.id}
              onClick={() => navigate(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="topbar-actions">
          <span className={`status-pill ${online ? "online" : "offline"}`}>
            {online ? `${appMode} online` : "Offline fallback"}
          </span>
          <button className="theme-toggle" onClick={handleThemeToggle} type="button">
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          {user ? (
            <button className="secondary-button compact-button" onClick={handleLogout} type="button">
              {user.name}
            </button>
          ) : (
            <button className="primary-button compact-button" onClick={() => setAuthOpen(true)} type="button">
              Login
            </button>
          )}
        </div>
      </header>

      {statusMessage ? <div className="toast-banner">{statusMessage}</div> : null}

      <main className="page-shell">
        <AnimatePresence mode="wait">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="page-stage"
            exit={{ opacity: 0, y: 18 }}
            initial={{ opacity: 0, y: 18 }}
            key={view}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="footer-bar">
        <span>{workspace.preferences.planTier === "premium" ? "Premium mode" : "Free mode"}</span>
        <span>{workspace.preferences.privateMode ? "Private mode enabled" : "Memory enabled"}</span>
        <span>{workspace.preferences.voiceEnabled ? "Voice available" : "Voice disabled"}</span>
      </footer>

      <AuthModal
        error={authError}
        form={authForm}
        loading={authLoading}
        mode={authMode}
        onClose={() => setAuthOpen(false)}
        onFormChange={(key, value) => setAuthForm((current) => ({ ...current, [key]: value }))}
        onModeChange={(nextMode) => {
          setAuthMode(nextMode);
          setAuthError("");
        }}
        onSubmit={handleAuthSubmit}
        open={authOpen}
      />
    </div>
  );
}
