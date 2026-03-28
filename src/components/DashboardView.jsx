import { motion } from "framer-motion";

export function DashboardView({
  appMode,
  isLoggedIn,
  navigate,
  online,
  profile,
  query,
  setQuery,
  taskDraft,
  setTaskDraft,
  toolCards,
  onAddTask,
  onCrashout,
  onGenerateMission,
  onToggleTask,
}) {
  const stats = [
    { label: "Chats", value: profile.progress.chatSessions || 0 },
    { label: "Tasks done", value: profile.progress.tasksCompleted || 0 },
    { label: "Skill sessions", value: profile.progress.skillSessions || 0 },
    { label: "Support check-ins", value: profile.progress.supportSessions || 0 },
  ];

  const recentItems = [
    profile.careerAssessment?.result?.profileTitle,
    profile.notesHistory[0]?.result?.summary,
    profile.supportHistory[0]?.result?.supportiveMessage,
  ].filter(Boolean);

  return (
    <div className="view-stack">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Mission Control</p>
          <h1 className="page-title">Your daily life dashboard</h1>
          <p className="section-copy">
            {isLoggedIn
              ? "Memory sync is on. PathForge can personalize daily missions, chat tone, and next steps using your saved goals and history."
              : "You are in guest mode. The system still works fully, and you can create an account anytime to keep your progress."}
          </p>
        </div>

        <div className="surface-card status-card">
          <span className={`mode-pill ${appMode}`}>{online ? `${appMode} mode` : "Offline mode"}</span>
          <strong>{profile.preferences.planTier === "premium" ? "Premium tier" : "Free tier"}</strong>
          <p>{profile.dailyDashboard.aiMission}</p>
          <button className="danger-button" onClick={onCrashout} type="button">
            I'm not okay
          </button>
        </div>
      </section>

      <section className="stat-grid">
        {stats.map((stat) => (
          <div className="surface-card stat-card" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </div>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="stack-column">
          <div className="surface-card mission-card">
            <div className="panel-header">
              <div>
                <p className="eyebrow">AI Mission</p>
                <h2>Today's direction</h2>
              </div>

              <button className="secondary-button compact-button" onClick={onGenerateMission} type="button">
                Refresh mission
              </button>
            </div>

            <strong className="lead-strong">{profile.dailyDashboard.aiMission}</strong>
            <p>{profile.dailyDashboard.coachNote}</p>

            <div className="goal-list">
              {profile.dailyDashboard.dailyGoals.map((goal) => (
                <div className="goal-pill" key={goal}>
                  {goal}
                </div>
              ))}
            </div>

            <div className="progress-meter">
              <div>
                <span className="result-label">Progress</span>
                <strong>{profile.dailyDashboard.progressScore}%</strong>
              </div>
              <div className="progress-bar">
                <span style={{ width: `${profile.dailyDashboard.progressScore}%` }} />
              </div>
            </div>
          </div>

          <div className="surface-card task-card">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Tasks</p>
                <h2>Daily execution board</h2>
              </div>
            </div>

            <div className="task-list">
              {profile.dailyDashboard.tasks.map((task) => (
                <button
                  className={`task-row ${task.done ? "done" : ""}`}
                  key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  type="button"
                >
                  <span className="task-check">{task.done ? "Done" : "Open"}</span>
                  <div>
                    <strong>{task.title}</strong>
                    <small>{task.category}</small>
                  </div>
                </button>
              ))}
            </div>

            <div className="inline-form">
              <input
                onChange={(event) => setTaskDraft(event.target.value)}
                placeholder="Add a task"
                type="text"
                value={taskDraft}
              />
              <button className="primary-button compact-button" onClick={onAddTask} type="button">
                Add
              </button>
            </div>
          </div>

          <div className="surface-card reminder-card">
            <p className="eyebrow">Reminders</p>
            <h2>Daily checkpoints</h2>
            <div className="activity-list">
              {profile.dailyDashboard.reminders.map((reminder) => (
                <div className="activity-row" key={reminder.id}>
                  <strong>{reminder.time}</strong>
                  <span>{reminder.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="stack-column">
          <div className="surface-card dashboard-tools">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Tool Access</p>
                <h2>Jump where you need help</h2>
              </div>

              <input
                className="search-input"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tools"
                type="search"
                value={query}
              />
            </div>

            <div className="tool-grid">
              {toolCards.map((tool, index) => (
                <motion.button
                  className="tool-card"
                  initial={{ opacity: 0, y: 14 }}
                  key={tool.id}
                  onClick={() => navigate(tool.id)}
                  transition={{ delay: index * 0.04, duration: 0.3 }}
                  type="button"
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  <span className="mini-eyebrow">{tool.eyebrow}</span>
                  <strong>{tool.title}</strong>
                  <p>{tool.description}</p>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="surface-card profile-card">
            <p className="eyebrow">Memory Profile</p>
            <h2>What PathForge knows</h2>
            <div className="profile-pills">
              <span>{profile.preferences.personality}</span>
              <span>{profile.preferences.preferredMode} mode</span>
              <span>{profile.preferences.privateMode ? "Private mode" : "Memory on"}</span>
              <span>{profile.preferences.voiceEnabled ? "Voice on" : "Voice off"}</span>
            </div>

            <div className="activity-list">
              {recentItems.length ? (
                recentItems.map((item) => (
                  <div className="activity-row" key={item}>
                    <strong>Recent context</strong>
                    <span>{item}</span>
                  </div>
                ))
              ) : (
                <div className="activity-row">
                  <strong>No saved context yet</strong>
                  <span>Use the tools and your recent memory will appear here.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
