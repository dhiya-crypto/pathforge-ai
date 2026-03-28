export function NotesView({
  notesInput,
  latestEntry,
  history,
  loading,
  canShare,
  onChangeInput,
  onLoadSample,
  onShareLatest,
  onSimplify,
}) {
  return (
    <div className="view-stack">
      <section className="section-block notes-layout">
        <div className="surface-card editor-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Notes Simplifier</p>
              <h1 className="page-title">Turn dense notes into clear learning</h1>
            </div>

            <button className="ghost-button" onClick={onLoadSample} type="button">
              Load sample
            </button>
          </div>

          <textarea
            className="note-editor"
            onChange={(event) => onChangeInput(event.target.value)}
            placeholder="Paste class notes, meeting notes, or textbook content here."
            rows="16"
            value={notesInput}
          />

          <div className="hero-actions">
            <button className="primary-button" disabled={loading} onClick={onSimplify} type="button">
              {loading ? "Simplifying..." : "Simplify notes"}
            </button>
            <button
              className="secondary-button"
              disabled={!latestEntry || !canShare}
              onClick={onShareLatest}
              type="button"
            >
              Share to community
            </button>
          </div>
        </div>

        <div className="stack-column">
          <div className="surface-card output-card">
            <p className="eyebrow">Latest Output</p>
            <h2>Study-ready breakdown</h2>
            {latestEntry ? (
              <div className="result-stack">
                <div>
                  <span className="result-label">Short summary</span>
                  <p>{latestEntry.result.summary}</p>
                </div>
                <div>
                  <span className="result-label">Explain like I'm 10</span>
                  <p>{latestEntry.result.easyExplanation}</p>
                </div>
                <div>
                  <span className="result-label">Key points</span>
                  <ul className="clean-list">
                    {latestEntry.result.keyPoints.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="empty-copy">Your latest summary will appear here.</p>
            )}
          </div>

          <div className="surface-card history-card">
            <p className="eyebrow">Saved Sessions</p>
            <h2>Recent notes history</h2>
            <div className="activity-list">
              {history.length ? (
                history.map((entry) => (
                  <div className="activity-row" key={entry.id}>
                    <strong>{entry.result.summary}</strong>
                    <span>{entry.result.easyExplanation}</span>
                  </div>
                ))
              ) : (
                <div className="activity-row">
                  <strong>No notes yet</strong>
                  <span>Simplify your first note set to start building your study memory.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
