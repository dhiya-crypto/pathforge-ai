export function SkillBuilderView({
  skillBuilder,
  topic,
  level,
  loading,
  canShare,
  onChangeLevel,
  onChangeTopic,
  onGenerate,
  onShareLatest,
  onToggleChallenge,
}) {
  const plan = skillBuilder.currentPlan;

  return (
    <div className="view-stack">
      <section className="section-block skill-layout">
        <div className="surface-card editor-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Skill Builder Mode</p>
              <h1 className="page-title">Create a learning path that you can actually follow</h1>
            </div>
          </div>

          <div className="form-grid">
            <label className="field">
              <span>Skill or topic</span>
              <input onChange={(event) => onChangeTopic(event.target.value)} type="text" value={topic} />
            </label>

            <label className="field">
              <span>Current level</span>
              <select onChange={(event) => onChangeLevel(event.target.value)} value={level}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>
          </div>

          <div className="hero-actions">
            <button className="primary-button" disabled={loading} onClick={onGenerate} type="button">
              {loading ? "Generating..." : "Generate skill plan"}
            </button>
            <button
              className="secondary-button"
              disabled={!plan || !canShare}
              onClick={onShareLatest}
              type="button"
            >
              Share plan
            </button>
          </div>
        </div>

        <div className="stack-column">
          <div className="surface-card output-card">
            <p className="eyebrow">Current Plan</p>
            <h2>Daily growth system</h2>
            {plan ? (
              <div className="result-stack">
                <div>
                  <span className="result-label">Summary</span>
                  <p>{plan.summary}</p>
                </div>
                <div>
                  <span className="result-label">Learning path</span>
                  <ul className="clean-list">
                    {plan.learningPath.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="result-label">Practice exercises</span>
                  <ul className="clean-list">
                    {plan.practiceExercises.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="empty-copy">Generate a skill plan to start building daily practice.</p>
            )}
          </div>

          <div className="surface-card roadmap-card">
            <p className="eyebrow">Daily Challenges</p>
            <h2>Track improvement</h2>
            {plan ? (
              <div className="challenge-list">
                {plan.dailyChallenges.map((challenge) => {
                  const done = skillBuilder.completedChallenges.includes(challenge);

                  return (
                    <button
                      className={`task-row ${done ? "done" : ""}`}
                      key={challenge}
                      onClick={() => onToggleChallenge(challenge)}
                      type="button"
                    >
                      <span className="task-check">{done ? "Done" : "Open"}</span>
                      <div>
                        <strong>{challenge}</strong>
                        <small>{done ? "Completed" : "Tap to mark complete"}</small>
                      </div>
                    </button>
                  );
                })}
                <div className="activity-row">
                  <strong>Tracking tip</strong>
                  <span>{plan.trackingTip}</span>
                </div>
                <div className="activity-row">
                  <strong>Next milestone</strong>
                  <span>{plan.nextMilestone}</span>
                </div>
              </div>
            ) : (
              <p className="empty-copy">Your daily challenges will appear here once a plan is created.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
