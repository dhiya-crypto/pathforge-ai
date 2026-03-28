const planCatalog = {
  free: {
    name: "Free",
    price: "₹0",
    benefits: ["Career paths", "AI counselor", "3 guided tests", "Career options preview"],
  },
  go: {
    name: "Go",
    price: "₹1,000",
    benefits: ["Basic support", "Action plan", "Full journey report"],
  },
  pro: {
    name: "Pro",
    price: "₹2,999",
    benefits: ["Ultimate support", "AI-powered sessions", "Action plans", "Full journey report"],
  },
  platinum: {
    name: "Platinum",
    price: "₹3,999",
    benefits: [
      "Unlimited support",
      "AI-powered sessions",
      "Action plans",
      "Reality checks",
      "Virtual internship",
      "Clear roadmap",
      "Full journey report",
    ],
  },
};

export function createLocalCounselReport({ profile = {}, assessment = {}, plan = "free" }) {
  const studentName = profile.name || "Student";
  const supportStyle = profile.supportStyle || "warm coaching with questions";
  const pressureResponse = profile.pressureResponse || "clear steps";
  const dislikedAdvice = profile.dislikedAdvice || "pressure";
  const activePlan = planCatalog[plan] || planCatalog.free;
  const hasFullReport = plan !== "free";
  const pathMap = {
    tech: {
      title: "AI Product Builder",
      subjects: ["Computer Science", "Mathematics", "Design Thinking"],
      alt: ["Full Stack Developer", "AI Strategy Analyst"],
    },
    creative: {
      title: "Brand and Experience Designer",
      subjects: ["Design", "Psychology", "Communication"],
      alt: ["Creative Strategist", "UX Researcher"],
    },
    people: {
      title: "Business and Leadership Path",
      subjects: ["Business Studies", "Economics", "Communication"],
      alt: ["Law and Policy Path", "Program Manager"],
    },
    research: {
      title: "Strategy and Research Path",
      subjects: ["Economics", "Statistics", "Communication"],
      alt: ["Policy Analyst", "Business Intelligence Analyst"],
    },
  };

  const selected = pathMap[assessment.aptitude] || pathMap.people;
  const workstyleBase = { fast: 82, balanced: 84, deep: 90, team: 87, field: 81 };
  const clarityScore = Math.min(
    97,
    (workstyleBase[assessment.workstyle] || 84) +
      (profile.dreamPath ? 4 : 0) +
      (profile.sampleAnswer ? 3 : 0)
  );

  return {
    headline: `${selected.title} looks like a strong path for ${studentName}`,
    clarity_score: clarityScore,
    summary: `${studentName} seems drawn toward independence, long-term meaning, and a future with fewer regrets. Pathforge will keep the tone ${supportStyle}, use ${pressureResponse} when things feel messy, and avoid ${dislikedAdvice} while helping separate wants from needs.`,
    career_options: [
      {
        title: selected.title,
        why_fit: `This path matches the current mix of aptitude, ambition, and the desire to grow into someone independent and respected.`,
        subjects: selected.subjects,
      },
      {
        title: selected.alt[0],
        why_fit: `This option fits if ${studentName} wants stronger identity, influence, and ownership over the work.`,
        subjects: selected.subjects.slice(0, 2),
      },
      {
        title: selected.alt[1],
        why_fit: `This is a smart stretch path if ${studentName} wants both purpose and leadership without locking in too early.`,
        subjects: selected.subjects.slice(1),
      },
    ],
    recommended_subjects: selected.subjects,
    action_plan: [
      "Week 1-2: compare your top 2 paths honestly and write down what feels exciting versus what just feels impressive.",
      "Week 3-6: complete 2 small real-world projects or research tasks related to your best-fit path.",
      "Week 7-12: build a simple portfolio, collect feedback, and refine the path with follow-up questioning.",
    ],
    next_questions: [
      "If nobody judged you, would law or business still attract you in the same way?",
      "Do you want freedom more, or do you want certainty more?",
      "Which path would make future you feel proud, not just successful on paper?",
    ],
    reality_check: `${selected.title} is promising, but the real answer will come from testing the path in small ways, not just thinking about it forever. No pressure, but overthinking is a sneaky full-time job.`,
    full_report: hasFullReport
      ? `${studentName}'s journey report: top path is ${selected.title}. Recommended subjects are ${selected.subjects.join(
          ", "
        )}. Selected plan: ${activePlan.name} (${activePlan.price}). This plan includes ${activePlan.benefits.join(
          ", "
        )}, so the student gets the full Pathforge report and follow-through support.`
      : `${studentName}'s starter report: top path is ${selected.title}. Recommended subjects are ${selected.subjects.join(
          ", "
        )}. Selected plan: ${activePlan.name} (${activePlan.price}). Free currently includes ${activePlan.benefits.join(
          ", "
        )}. Upgrade to Go, Pro, or Platinum for the full journey report, deeper support, and stronger action planning.`,
  };
}

export function createLocalNotesSummary(notes = "") {
  const clean = notes.replace(/\s+/g, " ").trim();
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const keyPoints = sentences.slice(0, 4);
  const actionItems = sentences
    .filter((sentence) => /should|need|must|focus|build|learn|practice|compare/i.test(sentence))
    .slice(0, 3);

  return {
    summary: keyPoints.slice(0, 2).join(" ") || "Add notes and Pathforge will simplify them here.",
    key_points: keyPoints.length ? keyPoints : ["No key points available yet."],
    action_items: actionItems.length ? actionItems : keyPoints.slice(0, 3),
    revision_questions: keyPoints.length
      ? keyPoints.map((point, index) => `Q${index + 1}. ${point.replace(/[.!?]+$/, "")}?`)
      : ["What are the main ideas here?"],
  };
}
