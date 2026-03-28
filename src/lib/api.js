const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

async function request(path, { method = "GET", body, token } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

export const api = {
  getHealth() {
    return request("/api/health");
  },
  register(payload) {
    return request("/api/auth/register", { method: "POST", body: payload });
  },
  login(payload) {
    return request("/api/auth/login", { method: "POST", body: payload });
  },
  me(token) {
    return request("/api/auth/me", { token });
  },
  savePreferences(payload, token) {
    return request("/api/preferences", { method: "POST", body: payload, token });
  },
  chat(payload, token) {
    return request("/api/chat", { method: "POST", body: payload, token });
  },
  simplifyNotes(payload, token) {
    return request("/api/notes", { method: "POST", body: payload, token });
  },
  analyzeCareer(payload, token) {
    return request("/api/career", { method: "POST", body: payload, token });
  },
  support(payload, token) {
    return request("/api/support", { method: "POST", body: payload, token });
  },
  getDashboardMission(payload, token) {
    return request("/api/dashboard/missions", { method: "POST", body: payload, token });
  },
  saveDashboardState(payload, token) {
    return request("/api/dashboard/state", { method: "POST", body: payload, token });
  },
  generateSkillPlan(payload, token) {
    return request("/api/skills/plan", { method: "POST", body: payload, token });
  },
  saveSkillState(payload, token) {
    return request("/api/skills/state", { method: "POST", body: payload, token });
  },
  getCommunityPosts() {
    return request("/api/community/posts");
  },
  createCommunityPost(payload, token) {
    return request("/api/community/posts", { method: "POST", body: payload, token });
  },
};
