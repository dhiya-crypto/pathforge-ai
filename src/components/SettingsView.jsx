import { AI_PERSONALITIES, PLAN_OPTIONS } from "../lib/pathforge-data";

export function SettingsView({
  preferences,
  saving,
  onPreferenceChange,
  onSave,
}) {
  return (
    <div className="view-stack">
      <section className="section-block settings-layout">
        <div className="surface-card preferences-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Settings</p>
              <h1 className="page-title">Tune how PathForge behaves</h1>
            </div>
          </div>

          <div className="form-grid">
            <label className="field">
              <span>Theme</span>
              <select onChange={(event) => onPreferenceChange("theme", event.target.value)} value={preferences.theme}>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </label>

            <label className="field">
              <span>Assistant tone</span>
              <select
                onChange={(event) => onPreferenceChange("assistantTone", event.target.value)}
                value={preferences.assistantTone}
              >
                <option value="supportive">Supportive</option>
                <option value="direct">Direct</option>
                <option value="calm">Calm</option>
              </select>
            </label>

            <label className="field">
              <span>Primary focus</span>
              <select onChange={(event) => onPreferenceChange("focusArea", event.target.value)} value={preferences.focusArea}>
                <option value="coding">Coding</option>
                <option value="learning">Learning</option>
                <option value="career">Career</option>
                <option value="support">Support</option>
                <option value="productivity">Productivity</option>
              </select>
            </label>

            <label className="field">
              <span>Preferred mode</span>
              <select
                onChange={(event) => onPreferenceChange("preferredMode", event.target.value)}
                value={preferences.preferredMode}
              >
                <option value="study">Study</option>
                <option value="coding">Coding</option>
                <option value="career">Career</option>
                <option value="support">Support</option>
                <option value="productivity">Productivity</option>
              </select>
            </label>

            <label className="field field-full">
              <span>Weekly goal</span>
              <input
                onChange={(event) => onPreferenceChange("weeklyGoal", event.target.value)}
                type="text"
                value={preferences.weeklyGoal}
              />
            </label>

            <label className="field field-full">
              <span>North star</span>
              <textarea
                onChange={(event) => onPreferenceChange("lifeNorthStar", event.target.value)}
                rows="4"
                value={preferences.lifeNorthStar}
              />
            </label>
          </div>

          <button className="primary-button" disabled={saving} onClick={onSave} type="button">
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>

        <div className="stack-column">
          <div className="surface-card profile-card">
            <p className="eyebrow">AI Personality</p>
            <h2>How your assistant should feel</h2>
            <div className="card-select-grid">
              {AI_PERSONALITIES.map((personality) => (
                <button
                  className={`option-card ${preferences.personality === personality.id ? "active" : ""}`}
                  key={personality.id}
                  onClick={() => onPreferenceChange("personality", personality.id)}
                  type="button"
                >
                  <strong>{personality.label}</strong>
                  <small>{personality.description}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="surface-card profile-card">
            <p className="eyebrow">Privacy and Voice</p>
            <h2>Control memory, voice, and sharing</h2>
            <div className="toggle-list">
              <label className="toggle-row">
                <span>Private mode</span>
                <input
                  checked={preferences.privateMode}
                  onChange={(event) => onPreferenceChange("privateMode", event.target.checked)}
                  type="checkbox"
                />
              </label>
              <label className="toggle-row">
                <span>Voice interaction</span>
                <input
                  checked={preferences.voiceEnabled}
                  onChange={(event) => onPreferenceChange("voiceEnabled", event.target.checked)}
                  type="checkbox"
                />
              </label>
              <label className="toggle-row">
                <span>Reminders</span>
                <input
                  checked={preferences.remindersEnabled}
                  onChange={(event) => onPreferenceChange("remindersEnabled", event.target.checked)}
                  type="checkbox"
                />
              </label>
              <label className="toggle-row">
                <span>Community features</span>
                <input
                  checked={preferences.communityEnabled}
                  onChange={(event) => onPreferenceChange("communityEnabled", event.target.checked)}
                  type="checkbox"
                />
              </label>
            </div>
          </div>

          <div className="surface-card profile-card">
            <p className="eyebrow">Plans</p>
            <h2>Free and Premium modes</h2>
            <div className="card-select-grid">
              {PLAN_OPTIONS.map((plan) => (
                <button
                  className={`option-card ${preferences.planTier === plan.id ? "active" : ""}`}
                  key={plan.id}
                  onClick={() => onPreferenceChange("planTier", plan.id)}
                  type="button"
                >
                  <strong>
                    {plan.label} · {plan.price}
                  </strong>
                  <small>{plan.description}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
