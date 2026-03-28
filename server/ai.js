import "dotenv/config";
import OpenAI from "openai";
import {
  DEFAULT_DAILY_DASHBOARD,
  DEFAULT_SKILL_BUILDER,
  mergeDailyDashboard,
} from "./store.js";

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const OPENAI_FREE_MODEL = process.env.OPENAI_MODEL_FREE || "gpt-5.4-mini";
const OPENAI_PREMIUM_MODEL = process.env.OPENAI_MODEL_PREMIUM || "gpt-5.4";

const personalityLabels = {
  creator: "creative maker",
  leader: "natural lead",
  analyst: "thoughtful analyst",
  builder: "systems builder",
  guide: "empathetic guide",
};

const skillLabels = {
  technical: "technical",
  analytical: "analytical",
  creative: "creative",
  communication: "communication",
  strategic: "strategic",
};

const interestLabels = {
  tech: "technology",
  business: "business",
  art: "design and storytelling",
  science: "science and research",
  impact: "social impact",
  education: "learning and coaching",
};

const careerPlaybooks = {
  tech: [
    {
      title: "AI Product Engineer",
      focusSkills: ["JavaScript", "API design", "prompt engineering", "system thinking"],
      path: "Build small AI tools, then expand into products that solve real user problems.",
    },
    {
      title: "Full Stack Developer",
      focusSkills: ["frontend systems", "backend APIs", "databases", "debugging"],
      path: "Learn foundations, ship projects, and build a portfolio around real features.",
    },
    {
      title: "Developer Educator",
      focusSkills: ["coding", "teaching", "writing", "community leadership"],
      path: "Blend technical depth with explanation skills and public-facing content.",
    },
  ],
  business: [
    {
      title: "Product Manager",
      focusSkills: ["strategy", "communication", "user research", "prioritization"],
      path: "Learn to connect user needs, execution, and business outcomes.",
    },
    {
      title: "Growth Strategist",
      focusSkills: ["experimentation", "analytics", "messaging", "market research"],
      path: "Combine data, storytelling, and action to grow products or brands.",
    },
    {
      title: "Founder Associate",
      focusSkills: ["operations", "decision-making", "communication", "adaptability"],
      path: "Work close to leadership and learn how fast-moving businesses actually run.",
    },
  ],
  art: [
    {
      title: "UX Designer",
      focusSkills: ["design systems", "user empathy", "wireframing", "research"],
      path: "Learn to design products that feel clear, useful, and memorable.",
    },
    {
      title: "Brand Strategist",
      focusSkills: ["storytelling", "visual identity", "audience insight", "copy"],
      path: "Shape how people feel about products, companies, and ideas.",
    },
    {
      title: "Creative Technologist",
      focusSkills: ["design", "frontend code", "interactive media", "prototyping"],
      path: "Use both code and design to build standout digital experiences.",
    },
  ],
  science: [
    {
      title: "Data Scientist",
      focusSkills: ["statistics", "Python", "data storytelling", "modeling"],
      path: "Turn raw data into explanations, forecasts, and better decisions.",
    },
    {
      title: "Research Analyst",
      focusSkills: ["structured thinking", "evidence gathering", "writing", "analysis"],
      path: "Investigate problems deeply and convert findings into clear recommendations.",
    },
    {
      title: "Research Engineer",
      focusSkills: ["coding", "experimentation", "mathematics", "iteration"],
      path: "Bridge scientific thinking and product building through experiments.",
    },
  ],
  impact: [
    {
      title: "Community Program Manager",
      focusSkills: ["coordination", "communication", "systems design", "empathy"],
      path: "Design programs that help people and improve outcomes at scale.",
    },
    {
      title: "Career Coach",
      focusSkills: ["listening", "advising", "clarity frameworks", "motivation"],
      path: "Guide people through uncertainty with practical structure and emotional steadiness.",
    },
    {
      title: "EdTech Strategist",
      focusSkills: ["learning design", "product thinking", "research", "execution"],
      path: "Build or improve tools that make learning more accessible and effective.",
    },
  ],
  education: [
    {
      title: "Learning Experience Designer",
      focusSkills: ["instructional design", "content strategy", "research", "facilitation"],
      path: "Create learning journeys that feel engaging, clear, and lasting.",
    },
    {
      title: "Curriculum Builder",
      focusSkills: ["structure", "writing", "teaching", "assessment design"],
      path: "Build programs that help people develop skills step by step.",
    },
    {
      title: "Student Success Coach",
      focusSkills: ["guidance", "motivation", "systems", "communication"],
      path: "Help learners stay consistent, confident, and on track.",
    },
  ],
};

function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function rankEntries(scoreMap, labels, count = 2) {
  return Object.entries(scoreMap)
    .sort((left, right) => right[1] - left[1])
    .filter((entry) => entry[1] > 0)
    .slice(0, count)
    .map(([key, value]) => ({
      key,
      label: labels[key] || key,
      value,
    }));
}

function aggregateCareerSignals(answers = []) {
  const grouped = {
    personality: {},
    skills: {},
    interests: {},
  };

  answers.forEach((answer) => {
    const bucket = grouped[answer.testId];
    if (!bucket || !answer.scores || typeof answer.scores !== "object") {
      return;
    }

    Object.entries(answer.scores).forEach(([key, value]) => {
      bucket[key] = (bucket[key] || 0) + Number(value || 0);
    });
  });

  return {
    personality: rankEntries(grouped.personality, personalityLabels, 2),
    skills: rankEntries(grouped.skills, skillLabels, 2),
    interests: rankEntries(grouped.interests, interestLabels, 2),
  };
}

function detectTone(text = "") {
  const normalized = text.toLowerCase();

  if (/(suicide|kill myself|self harm|hurt myself|end my life)/i.test(normalized)) {
    return "crisis";
  }

  if (/(anxious|panic|overwhelmed|stress|worried|afraid)/i.test(normalized)) {
    return "anxious";
  }

  if (/(sad|lonely|down|hurt|empty|tired of everything)/i.test(normalized)) {
    return "low";
  }

  if (/(angry|frustrated|annoyed|mad|upset)/i.test(normalized)) {
    return "frustrated";
  }

  if (/(excited|hopeful|motivated|proud|good)/i.test(normalized)) {
    return "hopeful";
  }

  return "steady";
}

function sentenceChunks(text = "") {
  return String(text)
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
}

function planTierLabel(planTier = "free") {
  return planTier === "premium" ? "Premium" : "Free";
}

function personalityInstruction(personality = "friendly") {
  const map = {
    friendly: "Warm, collaborative, and reassuring. Feel human and easy to talk to.",
    mentor: "Direct, structured, and challenging in a respectful way. Push for clarity and follow-through.",
    coach: "Energetic, motivational, and future-focused. Encourage momentum without sounding fake.",
  };

  return map[personality] || map.friendly;
}

function modeInstruction(mode = "general") {
  const map = {
    general: "Balance useful thinking, empathy, and practical next steps.",
    study: "Explain clearly, simplify concepts, and help the user retain information.",
    coding: "Be concrete, technical, and step-by-step when debugging or building.",
    career: "Focus on direction, tradeoffs, and practical career movement.",
    support: "Be especially calm, emotionally aware, and supportive.",
    productivity: "Prioritize execution, focus, and making the next task manageable.",
  };

  return map[mode] || map.general;
}

function chooseModel(planTier = "free") {
  return planTier === "premium" ? OPENAI_PREMIUM_MODEL : OPENAI_FREE_MODEL;
}

function buildFallbackChat({ message = "", mode = "general", preferences = {}, history = [] }) {
  const tone = preferences.assistantTone || "supportive";
  const focusArea = preferences.focusArea || "coding";
  const personality = preferences.personality || "friendly";
  const recent = history.slice(-2).map((entry) => entry.content).join(" ");
  const normalized = message.toLowerCase();

  if (mode === "productivity") {
    return "Build the day around one high-leverage coding block, one smaller maintenance task, and one real recovery break. Protect the hardest task first, keep your to-do list short, and stop before your focus collapses instead of after.";
  }

  if (mode === "study") {
    return "Break the topic into what it is, why it matters, and one example. Then rewrite it in simpler language, test yourself once, and stop before your attention drops too far.";
  }

  if (mode === "career") {
    return `Turn the decision into one experiment instead of a life verdict. Based on your focus on ${focusArea}, test one direction in a concrete way this week and use the result as evidence.`;
  }

  if (mode === "support") {
    return "You do not need to solve everything at once. Start by naming the loudest pressure, take one stabilizing action, and let the rest wait for a calmer version of you.";
  }

  if (/(bug|error|debug|react|node|code|function|api)/i.test(normalized)) {
    return `PathForge in ${personality} mode says: start by isolating the failing part, compare expected versus actual behavior, and check the latest error message before changing code. If you share the snippet or stack trace, I can debug it with you step by step in a ${tone} voice.`;
  }

  if (/(career|job|roadmap|future|choose)/i.test(normalized)) {
    return `You do not need to solve your whole future in one leap. Based on your current focus on ${focusArea}, start with what energizes you, what skills show up naturally, and what kind of life you want around the work. ${recent ? `You also recently talked about ${recent.slice(0, 120)}.` : ""}`.trim();
  }

  if (/(sad|stress|anxious|overwhelmed|alone|help)/i.test(normalized)) {
    return "I am here with you. Let's make this smaller: name the hardest part, choose one action under ten minutes, and keep the bar low enough to begin.";
  }

  if (/(notes|study|learn|explain|summary)/i.test(normalized)) {
    return "Paste the material and I will turn it into a short summary, a simple explanation, and the key points worth remembering.";
  }

  return `PathForge AI is ready. Ask me to write code, explain a concept, plan your learning, think through a career decision, or help you handle a hard day in a ${tone}, ${personality} way.`;
}

function buildFallbackNotes(notes = "") {
  const sentences = sentenceChunks(notes);
  const summary = sentences.slice(0, 2).join(" ") || "Paste notes and PathForge AI will simplify them here.";
  const keyPoints = sentences.slice(0, 5);
  const easyExplanation = summary
    ? `Imagine the notes are telling one main story: ${summary}`
    : "These notes explain a topic by breaking it into smaller ideas.";

  return {
    summary,
    easyExplanation,
    keyPoints: keyPoints.length ? keyPoints : ["No key points yet."],
    nextSteps: keyPoints.length
      ? keyPoints.slice(0, 3).map((point) => `Review this idea: ${point.replace(/[.!?]+$/, "")}`)
      : ["Highlight the most important lines and try again."],
  };
}

function buildFallbackSupport(message = "", crashout = false) {
  const tone = crashout ? "anxious" : detectTone(message);

  const base = {
    tone,
    supportiveMessage:
      "You are allowed to be a work in progress. We can deal with this one piece at a time.",
    practicalAdvice: [
      "Name the biggest pressure in one sentence.",
      "Choose one small action you can finish in the next 10 minutes.",
      "Give yourself permission to pause before solving everything else.",
    ],
    motivation: "Progress counts even when it looks small from the outside.",
    nextStep: "Take one slow breath, then do the smallest useful thing.",
    safetyNote: "",
  };

  if (crashout) {
    return {
      ...base,
      supportiveMessage:
        "You do not need to untangle everything right now. We are just going to get you steady enough for the next few minutes.",
      practicalAdvice: [
        "Put both feet on the floor and unclench your jaw.",
        "Say out loud what feels most urgent in one short sentence.",
        "Choose the smallest stabilizing action you can do right now.",
      ],
      motivation: "Getting steady is a valid win. You do not need a perfect plan first.",
    };
  }

  if (tone === "anxious") {
    return {
      ...base,
      supportiveMessage:
        "It makes sense that your mind is running fast right now. Let's create a little space around the pressure.",
      practicalAdvice: [
        "Put both feet on the floor and loosen your shoulders.",
        "Write down the exact thing you are afraid will happen.",
        "Answer it with the next practical step, not the whole future.",
      ],
    };
  }

  if (tone === "low") {
    return {
      ...base,
      supportiveMessage:
        "That sounds heavy, and I am glad you said it out loud. You do not have to carry the whole weight alone tonight.",
      practicalAdvice: [
        "Text or call one trusted person instead of staying with it by yourself.",
        "Drink some water and move to a different room if you can.",
        "Set one tiny goal for the next hour, not the whole day.",
      ],
    };
  }

  if (tone === "frustrated") {
    return {
      ...base,
      supportiveMessage:
        "Frustration usually means something important matters to you. Let's turn that energy into clarity instead of self-attack.",
      practicalAdvice: [
        "Write what is under your control and what is not.",
        "Fix one concrete problem before revisiting the bigger story.",
        "Take a short reset so the next move is cleaner.",
      ],
    };
  }

  if (tone === "hopeful") {
    return {
      ...base,
      supportiveMessage:
        "There is good energy here. Let's protect it by turning motivation into a simple plan.",
      practicalAdvice: [
        "Capture what is going well while it is clear.",
        "Choose one meaningful action before the momentum fades.",
        "Keep the plan realistic so confidence has room to grow.",
      ],
    };
  }

  if (tone === "crisis") {
    return {
      tone,
      supportiveMessage:
        "I am really glad you reached out. You deserve immediate human support right now, not just an AI reply.",
      practicalAdvice: [
        "Call or text a trusted person right now and tell them you need support.",
        "If you might act on these thoughts, contact emergency services or go to the nearest emergency room.",
        "If available in your region, contact a crisis hotline immediately.",
      ],
      motivation: "Staying safe is the priority. You do not have to solve the rest tonight.",
      nextStep: "Move toward a real person right now.",
      safetyNote:
        "This message suggests immediate risk. Please reach out to a trusted person, emergency services, or a local crisis line right now.",
    };
  }

  return base;
}

function buildFallbackCareer({ answers = [], preferences = {} }) {
  const signals = aggregateCareerSignals(answers);
  const topInterest = signals.interests[0]?.key || "tech";
  const topSkill = signals.skills[0]?.label || "technical";
  const topPersonality = signals.personality[0]?.label || "systems builder";
  const suggestions = (careerPlaybooks[topInterest] || careerPlaybooks.tech).map((item, index) => ({
    title: item.title,
    match: 92 - index * 4,
    reason: `This path fits your ${topPersonality} energy, your ${topSkill} strengths, and your interest in ${interestLabels[topInterest] || topInterest}.`,
    skillsToLearn: item.focusSkills,
    firstStep: item.path,
  }));

  const skillsToLearn = Array.from(
    new Set(suggestions.flatMap((item) => item.skillsToLearn).slice(0, 8))
  );

  return {
    profileTitle: `${topPersonality} with a pull toward ${interestLabels[topInterest] || topInterest}`,
    personalitySummary: `You show signs of being a ${topPersonality} who does best when work feels meaningful and momentum is visible.`,
    skillSummary: `Your strongest current skill signal is ${topSkill}, which gives you a useful foundation for focused growth.`,
    interestSummary: `Your interests lean most toward ${interestLabels[topInterest] || topInterest}, so your roadmap should include real-world projects in that space.`,
    topSignals: signals,
    careerSuggestions: suggestions,
    roadmap: {
      foundation: [
        `Pick one ${topInterest} path to test for the next 30 days.`,
        "Build one tiny project, case study, or practice artifact every week.",
        "Track which work feels energizing versus merely impressive.",
      ],
      momentum: [
        "Turn your best practice work into a visible portfolio.",
        "Find one mentor, peer group, or feedback loop to stay honest and improving.",
        "Deepen the top two skills that appear across your strongest-fit roles.",
      ],
      launch: [
        "Apply for internships, freelance work, clubs, or collaborations tied to your best-fit path.",
        "Refine your story so you can explain what you are building toward.",
        "Review your direction every 90 days and adjust with evidence, not panic.",
      ],
    },
    skillsToLearn,
    stepPlan: [
      "Week 1: choose a direction to test and define success clearly.",
      "Weeks 2-4: ship small proof-of-work pieces.",
      "Weeks 5-8: ask for feedback and strengthen the weak spots.",
      "Weeks 9-12: publish, apply, or present your best work.",
    ],
    encouragement: `You do not need perfect certainty to make strong progress. Use your ${preferences.assistantTone || "supportive"} style, keep the bar realistic, and let action teach you what thinking alone cannot.`,
  };
}

function buildFallbackDashboard({ preferences = {}, progress = {}, dailyDashboard = {} }) {
  const dashboard = mergeDailyDashboard(dailyDashboard);
  const focusArea = preferences.focusArea || "coding";
  const planTier = planTierLabel(preferences.planTier);
  const completedTasks = dashboard.tasks.filter((task) => task.done).length;
  const progressScore = clamp(
    18 + completedTasks * 22 + (progress.skillSessions || 0) + (progress.chatSessions || 0),
    12,
    100
  );
  const missionMap = {
    coding: "Ship one focused build or debugging sprint before checking anything else.",
    learning: "Learn one concept deeply enough to explain it in plain language.",
    career: "Move one career decision forward with evidence instead of overthinking.",
    support: "Protect your energy and choose one stabilizing action before chasing output.",
    productivity: "Finish the task that creates the most momentum for the rest of the day.",
  };

  return {
    ...dashboard,
    progressScore,
    aiMission: missionMap[focusArea] || missionMap.productivity,
    coachNote: `${planTier} mode active. Stay focused on one meaningful win instead of ten shallow ones.`,
  };
}

function buildFallbackSkillPlan({ topic = "", level = "Beginner", preferences = {} }) {
  const subject = topic.trim() || DEFAULT_SKILL_BUILDER.topic;
  const focusArea = preferences.focusArea || "learning";
  const cleanLevel = level || "Beginner";

  return {
    topic: subject,
    level: cleanLevel,
    summary: `This ${cleanLevel.toLowerCase()} path turns ${subject} into a repeatable daily practice instead of a vague goal.`,
    learningPath: [
      `Understand the core ideas behind ${subject} without rushing into complexity.`,
      `Build one small practical output that proves you can use ${subject}.`,
      `Collect feedback, spot weak points, and strengthen them deliberately.`,
      `Turn your best work into a visible artifact or portfolio piece.`,
    ],
    practiceExercises: [
      `Write a short explanation of ${subject} in plain language.`,
      `Complete one hands-on exercise or mini-project related to ${subject}.`,
      `Review one mistake or confusion point and rewrite the correct version.`,
    ],
    dailyChallenges: [
      `Spend 25 focused minutes practicing ${subject}.`,
      `Create one tiny output that uses ${subject} in context.`,
      `Teach one idea from ${subject} as if you were helping a beginner.`,
    ],
    trackingTip: `Because your main focus is ${focusArea}, track improvement by completed outputs, not just time spent.`,
    nextMilestone: `Within 7 days, aim to produce one concrete proof of progress in ${subject}.`,
  };
}

async function createStructuredJson({ model, schemaName, schema, systemPrompt, userPrompt }) {
  if (!client) {
    return null;
  }

  const response = await client.responses.create({
    model,
    reasoning: { effort: "medium" },
    input: [
      {
        role: "system",
        content: [{ type: "input_text", text: systemPrompt }],
      },
      {
        role: "user",
        content: [{ type: "input_text", text: userPrompt }],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: schemaName,
        schema,
      },
    },
  });

  return safeJsonParse(response.output_text);
}

export function getAiMode() {
  return client ? "live" : "demo";
}

export async function generateChatReply({ message, mode, preferences, history }) {
  if (!client) {
    return buildFallbackChat({ message, mode, preferences, history });
  }

  const mood = detectTone(message);
  const systemPrompt = `
You are PathForge AI, a futuristic personal life operating system.
You help with coding, learning, notes, career guidance, productivity, and emotional support.
Always sound human, calm, practical, and emotionally intelligent.

User preferences:
- Assistant tone: ${preferences.assistantTone || "supportive"}
- Personality: ${preferences.personality || "friendly"}
- Preferred mode: ${preferences.preferredMode || "study"}
- Main focus area: ${preferences.focusArea || "coding"}
- Weekly goal: ${preferences.weeklyGoal || "not provided"}
- Life direction note: ${preferences.lifeNorthStar || "not provided"}
- Plan: ${planTierLabel(preferences.planTier)}

Conversation context:
- Active mode: ${mode || "general"}
- Detected user mood: ${mood}

Personality guidance:
${personalityInstruction(preferences.personality)}

Mode guidance:
${modeInstruction(mode)}

Rules:
- Be genuinely useful, not robotic.
- Adapt warmth and directness to the user's mood.
- If the user asks coding questions, debug step by step and be concrete.
- If the user sounds emotionally strained, be kind, grounded, and practical.
- Keep answers concise unless the question clearly needs depth.
`.trim();

  const compactHistory = history.slice(-10).map((entry) => `${entry.role}: ${entry.content}`).join("\n");

  const response = await client.responses.create({
    model: chooseModel(preferences.planTier),
    reasoning: { effort: preferences.planTier === "premium" ? "medium" : "low" },
    input: [
      {
        role: "system",
        content: [{ type: "input_text", text: systemPrompt }],
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: `Recent conversation:\n${compactHistory || "No previous messages."}\n\nUser message:\n${message}`,
          },
        ],
      },
    ],
  });

  return response.output_text || buildFallbackChat({ message, mode, preferences, history });
}

export async function simplifyNotes({ notes, preferences }) {
  const fallback = buildFallbackNotes(notes);

  if (!client) {
    return fallback;
  }

  const schema = {
    type: "object",
    additionalProperties: false,
    properties: {
      summary: { type: "string" },
      easyExplanation: { type: "string" },
      keyPoints: {
        type: "array",
        items: { type: "string" },
      },
      nextSteps: {
        type: "array",
        items: { type: "string" },
      },
    },
    required: ["summary", "easyExplanation", "keyPoints", "nextSteps"],
  };

  const parsed = await createStructuredJson({
    model: chooseModel(preferences.planTier),
    schemaName: "pathforge_notes_summary",
    schema,
    systemPrompt: `
You are PathForge AI.
Turn messy or long notes into clear study support.
Write clearly, warmly, and simply.
The user prefers a ${preferences.assistantTone || "supportive"} tone.
Return only valid JSON.
`.trim(),
    userPrompt: `
Simplify these notes into:
- a short summary
- an easy explanation suitable for a 10-year-old
- key bullet points
- next steps for revision

Notes:
${notes}
`.trim(),
  });

  return parsed || fallback;
}

export async function generateSupport({ message, preferences, crashout = false }) {
  const fallback = buildFallbackSupport(message, crashout);

  if (!client) {
    return fallback;
  }

  const schema = {
    type: "object",
    additionalProperties: false,
    properties: {
      tone: { type: "string" },
      supportiveMessage: { type: "string" },
      practicalAdvice: {
        type: "array",
        items: { type: "string" },
      },
      motivation: { type: "string" },
      nextStep: { type: "string" },
      safetyNote: { type: "string" },
    },
    required: ["tone", "supportiveMessage", "practicalAdvice", "motivation", "nextStep", "safetyNote"],
  };

  const parsed = await createStructuredJson({
    model: chooseModel(preferences.planTier),
    schemaName: "pathforge_support_response",
    schema,
    systemPrompt: `
You are PathForge AI in emotional support mode.
Be warm, non-judgmental, practical, and calm.
Never shame the user.
Never claim to be a therapist.
The user prefers a ${preferences.assistantTone || "supportive"} tone and a ${preferences.personality || "friendly"} personality.
If crashout mode is active, help the user stabilize first and keep the steps extremely simple.
If there are signs of imminent self-harm or danger, set tone to "crisis", keep the answer supportive, and strongly encourage immediate human help.
Return only valid JSON.
`.trim(),
    userPrompt: `Crashout mode: ${crashout ? "on" : "off"}\nUser message: ${message}`,
  });

  return parsed || fallback;
}

export async function generateCareerReport({ answers, preferences }) {
  const fallback = buildFallbackCareer({ answers, preferences });

  if (!client) {
    return fallback;
  }

  const signals = aggregateCareerSignals(answers);
  const schema = {
    type: "object",
    additionalProperties: false,
    properties: {
      profileTitle: { type: "string" },
      personalitySummary: { type: "string" },
      skillSummary: { type: "string" },
      interestSummary: { type: "string" },
      topSignals: {
        type: "object",
        additionalProperties: false,
        properties: {
          personality: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                key: { type: "string" },
                label: { type: "string" },
                value: { type: "number" },
              },
              required: ["key", "label", "value"],
            },
          },
          skills: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                key: { type: "string" },
                label: { type: "string" },
                value: { type: "number" },
              },
              required: ["key", "label", "value"],
            },
          },
          interests: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                key: { type: "string" },
                label: { type: "string" },
                value: { type: "number" },
              },
              required: ["key", "label", "value"],
            },
          },
        },
        required: ["personality", "skills", "interests"],
      },
      careerSuggestions: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            title: { type: "string" },
            match: { type: "number" },
            reason: { type: "string" },
            skillsToLearn: {
              type: "array",
              items: { type: "string" },
            },
            firstStep: { type: "string" },
          },
          required: ["title", "match", "reason", "skillsToLearn", "firstStep"],
        },
      },
      roadmap: {
        type: "object",
        additionalProperties: false,
        properties: {
          foundation: {
            type: "array",
            items: { type: "string" },
          },
          momentum: {
            type: "array",
            items: { type: "string" },
          },
          launch: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["foundation", "momentum", "launch"],
      },
      skillsToLearn: {
        type: "array",
        items: { type: "string" },
      },
      stepPlan: {
        type: "array",
        items: { type: "string" },
      },
      encouragement: { type: "string" },
    },
    required: [
      "profileTitle",
      "personalitySummary",
      "skillSummary",
      "interestSummary",
      "topSignals",
      "careerSuggestions",
      "roadmap",
      "skillsToLearn",
      "stepPlan",
      "encouragement",
    ],
  };

  const parsed = await createStructuredJson({
    model: chooseModel(preferences.planTier),
    schemaName: "pathforge_career_report",
    schema,
    systemPrompt: `
You are PathForge AI, a modern career counselor who gives clear and grounded advice.
Use the test signals to suggest careers, a roadmap, practical skills to learn, and a step-by-step plan.
The user prefers a ${preferences.assistantTone || "supportive"} tone and ${preferences.personality || "friendly"} personality style.
Plan tier: ${planTierLabel(preferences.planTier)}.
If the plan is Premium, make the analysis deeper and more personalized.
Return only valid JSON.
`.trim(),
    userPrompt: `
Career test signals:
${JSON.stringify(signals, null, 2)}

Selected answers:
${JSON.stringify(answers, null, 2)}

Produce exactly 3 career suggestions, a personalized roadmap, skills to learn, and a practical step-by-step plan.
`.trim(),
  });

  return parsed || fallback;
}

export async function generateDashboardPlan({ preferences, progress, dailyDashboard }) {
  const fallback = buildFallbackDashboard({ preferences, progress, dailyDashboard });

  if (!client) {
    return fallback;
  }

  const schema = {
    type: "object",
    additionalProperties: false,
    properties: {
      dailyGoals: {
        type: "array",
        items: { type: "string" },
      },
      tasks: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            category: { type: "string" },
            done: { type: "boolean" },
          },
          required: ["id", "title", "category", "done"],
        },
      },
      reminders: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            id: { type: "string" },
            time: { type: "string" },
            text: { type: "string" },
          },
          required: ["id", "time", "text"],
        },
      },
      aiMission: { type: "string" },
      progressScore: { type: "number" },
      coachNote: { type: "string" },
    },
    required: ["dailyGoals", "tasks", "reminders", "aiMission", "progressScore", "coachNote"],
  };

  const parsed = await createStructuredJson({
    model: chooseModel(preferences.planTier),
    schemaName: "pathforge_dashboard_plan",
    schema,
    systemPrompt: `
You are PathForge AI planning a user's daily dashboard.
Create a focused, emotionally intelligent daily system that balances productivity, learning, career growth, and wellbeing.
The user prefers ${preferences.assistantTone || "supportive"} guidance with a ${preferences.personality || "friendly"} personality.
Return only valid JSON.
`.trim(),
    userPrompt: `
User preferences:
${JSON.stringify(preferences, null, 2)}

Current progress:
${JSON.stringify(progress || {}, null, 2)}

Existing dashboard state:
${JSON.stringify(dailyDashboard || DEFAULT_DAILY_DASHBOARD, null, 2)}

Generate 3 daily goals, 3 tasks, 3 reminders, one AI mission, a progress score from 0-100, and one short coach note.
`.trim(),
  });

  return parsed || fallback;
}

export async function generateSkillPlan({ topic, level, preferences }) {
  const fallback = buildFallbackSkillPlan({ topic, level, preferences });

  if (!client) {
    return fallback;
  }

  const schema = {
    type: "object",
    additionalProperties: false,
    properties: {
      topic: { type: "string" },
      level: { type: "string" },
      summary: { type: "string" },
      learningPath: {
        type: "array",
        items: { type: "string" },
      },
      practiceExercises: {
        type: "array",
        items: { type: "string" },
      },
      dailyChallenges: {
        type: "array",
        items: { type: "string" },
      },
      trackingTip: { type: "string" },
      nextMilestone: { type: "string" },
    },
    required: [
      "topic",
      "level",
      "summary",
      "learningPath",
      "practiceExercises",
      "dailyChallenges",
      "trackingTip",
      "nextMilestone",
    ],
  };

  const parsed = await createStructuredJson({
    model: chooseModel(preferences.planTier),
    schemaName: "pathforge_skill_plan",
    schema,
    systemPrompt: `
You are PathForge AI in Skill Builder Mode.
Create practical learning paths, exercises, and daily challenges that a user can actually follow.
The user prefers ${preferences.assistantTone || "supportive"} guidance with a ${preferences.personality || "friendly"} personality.
Return only valid JSON.
`.trim(),
    userPrompt: `
Topic: ${topic}
Level: ${level}
User preferences:
${JSON.stringify(preferences, null, 2)}

Create a learning path, practice exercises, daily challenges, a tracking tip, and a next milestone.
`.trim(),
  });

  return parsed || fallback;
}
