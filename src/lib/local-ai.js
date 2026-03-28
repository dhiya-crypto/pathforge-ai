import {
  COMMUNITY_SEED,
  CRASHOUT_PROMPT,
  DEFAULT_DAILY_DASHBOARD,
  DEFAULT_SKILL_BUILDER,
} from "./pathforge-data";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function detectTone(text = "") {
  const normalized = text.toLowerCase();

  if (/(anxious|panic|overwhelmed|stress|worried|afraid)/i.test(normalized)) {
    return "anxious";
  }

  if (/(sad|lonely|down|hurt|empty)/i.test(normalized)) {
    return "low";
  }

  if (/(angry|frustrated|mad|upset)/i.test(normalized)) {
    return "frustrated";
  }

  if (/(excited|hopeful|motivated|proud|good)/i.test(normalized)) {
    return "hopeful";
  }

  return "steady";
}

export function createLocalChatReply({ message, mode, preferences, history }) {
  const tone = preferences.assistantTone || "supportive";
  const personality = preferences.personality || "friendly";
  const focusArea = preferences.focusArea || "coding";
  const recent = history.slice(-2).map((entry) => entry.content).join(" ");
  const normalized = message.toLowerCase();

  if (mode === "productivity") {
    return "Build the day around one high-leverage coding block, one smaller maintenance task, and one real recovery break. Protect the hardest task first, keep the list short, and stop before your focus collapses.";
  }

  if (mode === "study") {
    return "Break the topic into what it is, why it matters, and one example. Rewrite it in simpler language, test yourself once, and stop while your focus is still clean.";
  }

  if (mode === "career") {
    return `Turn the decision into one experiment instead of a life verdict. Based on your current focus on ${focusArea}, test one direction in a concrete way this week and use the result as evidence.`;
  }

  if (mode === "support") {
    return "You do not need to solve everything at once. Start by naming the loudest pressure, take one stabilizing action, and let the rest wait.";
  }

  if (/(bug|error|debug|react|node|code|function|api)/i.test(normalized)) {
    return `PathForge in ${personality} mode says: isolate the failing part, compare expected and actual behavior, and inspect the latest error before changing code. Share the snippet or stack trace and we can debug it step by step in a ${tone} way.`;
  }

  if (/(study|explain|learn|summary|notes)/i.test(normalized)) {
    return "Break the topic into: what it is, why it matters, and one example. Then rewrite it in simple language and test yourself with one question.";
  }

  if (/(career|job|future|roadmap|choose)/i.test(normalized)) {
    return `Start with three questions: what energizes you, what skills appear naturally, and what kind of life you want around the work. Based on your current focus on ${focusArea}, turn the next step into one small experiment instead of a giant life decision.`;
  }

  if (/(help|sad|stress|anxious|overwhelmed|alone)/i.test(normalized)) {
    return "You do not need to solve everything at once. Name the loudest problem, choose one action under ten minutes, and let the rest stay paused for now.";
  }

  return `PathForge AI is ready. Ask me to code, explain, plan, simplify notes, guide a career decision, or help you calm things down in a ${tone}, ${personality} voice. ${recent ? `Recent context: ${recent.slice(0, 120)}.` : ""}`.trim();
}

export function createLocalNotesResult(notes = "") {
  const clean = notes.replace(/\s+/g, " ").trim();
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const summary = sentences.slice(0, 2).join(" ") || "Paste notes and PathForge will simplify them here.";
  const keyPoints = sentences.slice(0, 5);

  return {
    summary,
    easyExplanation: summary
      ? `Imagine the topic is saying one simple thing: ${summary}`
      : "These notes explain a topic by breaking it into smaller ideas.",
    keyPoints: keyPoints.length ? keyPoints : ["No key points yet."],
    nextSteps: keyPoints.length
      ? keyPoints.slice(0, 3).map((point) => `Review this idea: ${point.replace(/[.!?]+$/, "")}`)
      : ["Highlight the most important parts and try again."],
  };
}

export function createLocalSupportResult(message = "", crashout = false) {
  const tone = crashout ? "anxious" : detectTone(message);

  if (crashout || message === CRASHOUT_PROMPT) {
    return {
      tone: "anxious",
      supportiveMessage:
        "You do not need to untangle everything right now. We are only trying to get you steady enough for the next few minutes.",
      practicalAdvice: [
        "Put both feet on the floor and unclench your jaw.",
        "Say what feels most urgent in one short sentence.",
        "Choose the smallest stabilizing action you can do right now.",
      ],
      motivation: "Getting steady is a real win. You do not need a perfect plan first.",
      nextStep: "Take one slow breath and do the smallest safe thing.",
      safetyNote: "",
    };
  }

  if (tone === "anxious") {
    return {
      tone,
      supportiveMessage:
        "It makes sense that your mind is moving fast right now. Let's create a little space around the pressure.",
      practicalAdvice: [
        "Put both feet on the floor and loosen your shoulders.",
        "Write down the exact thing you are afraid will happen.",
        "Answer it with the next practical step, not the whole future.",
      ],
      motivation: "Progress counts even when it looks small from the outside.",
      nextStep: "Do the smallest useful thing you can finish in 10 minutes.",
      safetyNote: "",
    };
  }

  if (tone === "low") {
    return {
      tone,
      supportiveMessage:
        "That sounds heavy, and I am glad you said it out loud. You do not have to carry the whole weight alone tonight.",
      practicalAdvice: [
        "Reach out to one trusted person instead of staying with it alone.",
        "Drink water and move to a different room if you can.",
        "Set one tiny goal for the next hour, not the whole day.",
      ],
      motivation: "You do not need to feel perfect to keep moving.",
      nextStep: "Tell one person how you are doing, even briefly.",
      safetyNote: "",
    };
  }

  return {
    tone,
    supportiveMessage:
      "You are allowed to be a work in progress. We can make this smaller and more manageable.",
    practicalAdvice: [
      "Name the biggest pressure in one sentence.",
      "Choose one action under ten minutes.",
      "Pause anything that does not need your attention right now.",
    ],
    motivation: "Small steady steps still count as progress.",
    nextStep: "Pick the next useful action and ignore the rest for a moment.",
    safetyNote: "",
  };
}

function aggregateSignals(answers = []) {
  const grouped = {
    personality: {},
    skills: {},
    interests: {},
  };

  answers.forEach((answer) => {
    const bucket = grouped[answer.testId];
    if (!bucket) {
      return;
    }

    Object.entries(answer.scores || {}).forEach(([key, value]) => {
      bucket[key] = (bucket[key] || 0) + Number(value || 0);
    });
  });

  function topEntries(bucket) {
    return Object.entries(bucket)
      .sort((left, right) => right[1] - left[1])
      .slice(0, 2)
      .map(([key, value]) => ({ key, value }));
  }

  return {
    personality: topEntries(grouped.personality),
    skills: topEntries(grouped.skills),
    interests: topEntries(grouped.interests),
  };
}

export function createLocalCareerResult(answers = [], preferences = {}) {
  const signals = aggregateSignals(answers);
  const topInterest = signals.interests[0]?.key || "tech";
  const topPersonality = signals.personality[0]?.key || "builder";
  const topSkill = signals.skills[0]?.key || "technical";

  const map = {
    tech: ["AI Product Engineer", "Full Stack Developer", "Developer Educator"],
    business: ["Product Manager", "Growth Strategist", "Founder Associate"],
    art: ["UX Designer", "Brand Strategist", "Creative Technologist"],
    science: ["Data Scientist", "Research Analyst", "Research Engineer"],
    impact: ["Career Coach", "Community Program Manager", "EdTech Strategist"],
    education: ["Learning Experience Designer", "Curriculum Builder", "Student Success Coach"],
  };

  const titles = map[topInterest] || map.tech;

  return {
    profileTitle: `${topPersonality} energy with strong ${topInterest} interest`,
    personalitySummary: `You tend to move like a ${topPersonality}, which means direction and meaningful work matter to you.`,
    skillSummary: `Your strongest visible skill signal right now is ${topSkill}.`,
    interestSummary: `Your interests lean most toward ${topInterest}, so your best experiments should live there first.`,
    topSignals: signals,
    careerSuggestions: titles.map((title, index) => ({
      title,
      match: 92 - index * 4,
      reason: `This path fits your current mix of ${topPersonality}, ${topSkill}, and ${topInterest} signals.`,
      skillsToLearn:
        index === 0
          ? ["Problem solving", "Communication", "Portfolio building", "Execution"]
          : index === 1
            ? ["Research", "Systems thinking", "Consistency", "Iteration"]
            : ["Storytelling", "Leadership", "Feedback", "Adaptability"],
      firstStep: "Turn this into one small real-world project or experiment in the next 7 days.",
    })),
    roadmap: {
      foundation: [
        "Pick one direction to test for the next 30 days.",
        "Build one small proof-of-work piece each week.",
        "Track what feels energizing versus merely impressive.",
      ],
      momentum: [
        "Collect feedback and strengthen the weak spots deliberately.",
        "Turn your best work into a visible portfolio artifact.",
        "Find a mentor, peer group, or accountability loop.",
      ],
      launch: [
        "Apply for internships, projects, or collaborations tied to your best-fit path.",
        "Refine your story so you can explain what you are building toward.",
        "Review your direction every 90 days using evidence, not panic.",
      ],
    },
    skillsToLearn: ["Execution", "Communication", "Systems thinking", "Resilience", "Portfolio building"],
    stepPlan: [
      "Week 1: choose a path to test and define success clearly.",
      "Weeks 2-4: ship small proof-of-work pieces.",
      "Weeks 5-8: ask for feedback and improve weak spots.",
      "Weeks 9-12: publish, apply, or present your strongest work.",
    ],
    encouragement: `Use your ${preferences.assistantTone || "supportive"} rhythm and let action teach you what overthinking cannot.`,
  };
}

export function createLocalDashboard(dashboard = DEFAULT_DAILY_DASHBOARD, preferences = {}, progress = {}) {
  const current = {
    ...DEFAULT_DAILY_DASHBOARD,
    ...(dashboard || {}),
    tasks: Array.isArray(dashboard?.tasks) && dashboard.tasks.length
      ? dashboard.tasks
      : DEFAULT_DAILY_DASHBOARD.tasks,
    reminders: Array.isArray(dashboard?.reminders) && dashboard.reminders.length
      ? dashboard.reminders
      : DEFAULT_DAILY_DASHBOARD.reminders,
    dailyGoals: Array.isArray(dashboard?.dailyGoals) && dashboard.dailyGoals.length
      ? dashboard.dailyGoals
      : DEFAULT_DAILY_DASHBOARD.dailyGoals,
  };
  const completedTasks = current.tasks.filter((task) => task.done).length;
  const focusArea = preferences.focusArea || "coding";
  const missionMap = {
    coding: "Ship one focused build or debugging sprint before checking low-value tasks.",
    learning: "Learn one concept deeply enough to explain it simply.",
    career: "Move one career decision forward with evidence instead of rumination.",
    support: "Protect your energy and choose one stabilizing action early.",
    productivity: "Finish the task that creates the most momentum for the rest of the day.",
  };

  return {
    ...current,
    aiMission: missionMap[focusArea] || missionMap.productivity,
    coachNote: "Choose one meaningful win and let the rest be secondary.",
    progressScore: clamp(20 + completedTasks * 24 + (progress.skillSessions || 0), 10, 100),
  };
}

export function createLocalSkillPlan(topic, level, preferences = {}) {
  const subject = (topic || DEFAULT_SKILL_BUILDER.topic).trim();
  const currentLevel = level || "Beginner";

  return {
    topic: subject,
    level: currentLevel,
    summary: `This ${currentLevel.toLowerCase()} plan turns ${subject} into a repeatable daily practice instead of a vague goal.`,
    learningPath: [
      `Understand the core ideas behind ${subject}.`,
      `Practice with one small hands-on exercise.`,
      `Build one tiny output that proves you can use ${subject}.`,
      `Review mistakes and turn your best work into a visible artifact.`,
    ],
    practiceExercises: [
      `Explain ${subject} in simple language.`,
      `Complete one focused exercise or mini-project in ${subject}.`,
      `Review one weak point and rewrite the correct version.`,
    ],
    dailyChallenges: [
      `Spend 25 focused minutes practicing ${subject}.`,
      `Create one tiny proof of work related to ${subject}.`,
      `Teach one idea from ${subject} as if helping a beginner.`,
    ],
    trackingTip: `Because your current focus is ${preferences.focusArea || "learning"}, track outputs completed instead of just hours spent.`,
    nextMilestone: `Within 7 days, produce one visible proof of progress in ${subject}.`,
  };
}

export function createLocalCommunityPosts(localPosts = []) {
  return [...localPosts, ...COMMUNITY_SEED].sort((left, right) => {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}
