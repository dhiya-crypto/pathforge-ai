export function SupportView({
  input,
  latestEntry,
  history,
  loading,
  isListening,
  prompts,
  voiceEnabled,
  onChangeInput,
  onCrashout,
  onPrompt,
  onSpeakLatest,
  onStartListening,
  onSubmit,
}) {
  return (
    <div className="view-stack">
      <section className="section-block support-layout">
        <div className="surface-card support-composer">
          <p className="eyebrow">Calm Room</p>
          <h1 className="page-title">Emotional Support AI</h1>
          <p className="section-copy">
            Write what feels heavy. PathForge reads emotional tone, responds calmly, and breaks
            problems into smaller, actionable pieces.
          </p>

          <div className="profile-pills">
            <span>{voiceEnabled ? "Voice enabled" : "Voice off"}</span>
            <span>Crashout mode ready</span>
          </div>

          <div className="hero-actions">
            <button className="danger-button" onClick={onCrashout} type="button">
              I'm not okay
            </button>
            <button className="secondary-button" onClick={() => onStartListening("support")} type="button">
              {isListening ? "Listening..." : "Speak instead"}
            </button>
            <button className="secondary-button" onClick={onSpeakLatest} type="button">
              Read latest support
            </button>
          </div>

          <div className="starter-list">
            {prompts.map((prompt) => (
              <button className="starter-chip" key={prompt} onClick={() => onPrompt(prompt)} type="button">
                {prompt}
              </button>
            ))}
          </div>

          <textarea
            className="note-editor"
            onChange={(event) => onChangeInput(event.target.value)}
            placeholder="Tell PathForge what feels heavy, confusing, or emotionally loud right now."
            rows="10"
            value={input}
          />

          <button className="primary-button" disabled={loading} onClick={onSubmit} type="button">
            {loading ? "Responding..." : "Get support"}
          </button>
        </div>

        <div className="stack-column">
          <div className="surface-card support-output">
            <p className="eyebrow">Latest response</p>
            <h2>Tone-aware support</h2>
            {latestEntry ? (
              <div className="result-stack">
                <span className={`tone-pill ${latestEntry.result.tone}`}>{latestEntry.result.tone}</span>
                <p>{latestEntry.result.supportiveMessage}</p>
                <div>
                  <span className="result-label">Practical advice</span>
                  <ul className="clean-list">
                    {latestEntry.result.practicalAdvice.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="result-label">Motivation</span>
                  <p>{latestEntry.result.motivation}</p>
                </div>
                <div>
                  <span className="result-label">Next step</span>
                  <p>{latestEntry.result.nextStep}</p>
                </div>
                {latestEntry.result.safetyNote ? (
                  <div className="safety-banner">{latestEntry.result.safetyNote}</div>
                ) : null}
              </div>
            ) : (
              <p className="empty-copy">Your latest support response will appear here.</p>
            )}
          </div>

          <div className="surface-card history-card">
            <p className="eyebrow">Recent check-ins</p>
            <h2>Saved support sessions</h2>
            <div className="activity-list">
              {history.length ? (
                history.map((entry) => (
                  <div className="activity-row" key={entry.id}>
                    <strong>{entry.result.tone}</strong>
                    <span>{entry.result.supportiveMessage}</span>
                  </div>
                ))
              ) : (
                <div className="activity-row">
                  <strong>No check-ins yet</strong>
                  <span>Your tone-aware support history will appear here.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
