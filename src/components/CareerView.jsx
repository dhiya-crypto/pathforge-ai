export function CareerView({
  tests,
  answers,
  answeredCount,
  totalQuestions,
  latestEntry,
  loading,
  planTier,
  onAnswer,
  onAnalyze,
  onShareLatest,
}) {
  const progress = Math.round((answeredCount / totalQuestions) * 100);

  return (
    <div className="view-stack">
      <section className="section-block">
        <div className="section-heading">
          <p className="eyebrow">Career Lab</p>
          <h1 className="page-title">Run the 3-test engine</h1>
          <p className="section-copy">
            Personality, skills, and interests combine into career suggestions, a roadmap, and a
            practical step-by-step path. Premium mode deepens the personalization even more.
          </p>
        </div>

        <div className="surface-card progress-card">
          <div>
            <span className="result-label">Assessment progress</span>
            <strong>
              {answeredCount} / {totalQuestions} answered
            </strong>
          </div>
          <div className="progress-bar">
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="hero-actions">
            <button
              className="primary-button"
              disabled={loading || answeredCount !== totalQuestions}
              onClick={onAnalyze}
              type="button"
            >
              {loading ? "Analyzing..." : "Generate roadmap"}
            </button>
            <span className="mode-pill">{planTier === "premium" ? "Premium analysis" : "Free starter analysis"}</span>
          </div>
        </div>
      </section>

      <section className="career-grid">
        <div className="stack-column">
          {tests.map((test) => (
            <div className="surface-card question-card" key={test.id}>
              <p className="eyebrow">{test.title}</p>
              <h2>{test.subtitle}</h2>

              <div className="question-list">
                {test.questions.map((question) => (
                  <div className="question-block" key={question.id}>
                    <strong>{question.prompt}</strong>
                    <div className="option-grid">
                      {question.options.map((option) => (
                        <button
                          className={`option-card ${answers[question.id]?.id === option.id ? "active" : ""}`}
                          key={option.id}
                          onClick={() => onAnswer(test.id, question, option)}
                          type="button"
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="stack-column">
          <div className="surface-card output-card">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Result</p>
                <h2>Your career operating map</h2>
              </div>

              <button
                className="secondary-button compact-button"
                disabled={!latestEntry}
                onClick={onShareLatest}
                type="button"
              >
                Share roadmap
              </button>
            </div>

            {latestEntry ? (
              <div className="result-stack">
                <div>
                  <span className="result-label">Profile</span>
                  <p>{latestEntry.result.profileTitle}</p>
                </div>
                <div>
                  <span className="result-label">Top career suggestions</span>
                  <div className="career-suggestion-list">
                    {latestEntry.result.careerSuggestions.map((item) => (
                      <div className="career-suggestion" key={item.title}>
                        <strong>{item.title}</strong>
                        <span>{item.match}% match</span>
                        <p>{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="result-label">Skills to learn</span>
                  <ul className="clean-list">
                    {latestEntry.result.skillsToLearn.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="empty-copy">Complete the tests to generate your roadmap.</p>
            )}
          </div>

          <div className="surface-card roadmap-card">
            <p className="eyebrow">Roadmap</p>
            <h2>Step-by-step plan</h2>
            {latestEntry ? (
              <div className="roadmap-columns">
                <div>
                  <span className="result-label">Now</span>
                  <ul className="clean-list">
                    {latestEntry.result.roadmap.foundation.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="result-label">Build momentum</span>
                  <ul className="clean-list">
                    {latestEntry.result.roadmap.momentum.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="result-label">Launch</span>
                  <ul className="clean-list">
                    {latestEntry.result.roadmap.launch.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="empty-copy">Your personalized roadmap appears after the analysis.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
