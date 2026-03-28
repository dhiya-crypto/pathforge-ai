export function CommunityView({
  canShare,
  compose,
  loading,
  posts,
  privateMode,
  onChangeCompose,
  onCreatePost,
  onShareLatestCareer,
  onShareLatestNote,
  onShareLatestSkill,
}) {
  return (
    <div className="view-stack">
      <section className="section-block community-layout">
        <div className="surface-card community-compose">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Community</p>
              <h1 className="page-title">Share notes, roadmaps, and momentum</h1>
            </div>
          </div>

          <p className="section-copy">
            The social layer is optional. Share what helps other users, collaborate on roadmaps,
            and keep the product useful without turning it into noisy social media.
          </p>

          <div className="profile-pills">
            <span>{privateMode ? "Private mode active" : "Community enabled"}</span>
            <span>{canShare ? "Sharing available" : "Sharing disabled"}</span>
          </div>

          <div className="hero-actions">
            <button className="secondary-button" disabled={!canShare} onClick={onShareLatestNote} type="button">
              Share latest note
            </button>
            <button className="secondary-button" disabled={!canShare} onClick={onShareLatestCareer} type="button">
              Share latest roadmap
            </button>
            <button className="secondary-button" disabled={!canShare} onClick={onShareLatestSkill} type="button">
              Share latest skill plan
            </button>
          </div>

          <div className="form-grid">
            <label className="field">
              <span>Type</span>
              <select onChange={(event) => onChangeCompose("type", event.target.value)} value={compose.type}>
                <option value="notes">Notes</option>
                <option value="roadmap">Roadmap</option>
                <option value="skill-plan">Skill Plan</option>
              </select>
            </label>

            <label className="field">
              <span>Collaboration</span>
              <select
                onChange={(event) => onChangeCompose("collabOpen", event.target.value === "true")}
                value={String(compose.collabOpen)}
              >
                <option value="false">Read only</option>
                <option value="true">Open to collaboration</option>
              </select>
            </label>

            <label className="field field-full">
              <span>Title</span>
              <input onChange={(event) => onChangeCompose("title", event.target.value)} type="text" value={compose.title} />
            </label>

            <label className="field field-full">
              <span>Summary</span>
              <input
                onChange={(event) => onChangeCompose("summary", event.target.value)}
                type="text"
                value={compose.summary}
              />
            </label>

            <label className="field field-full">
              <span>Content</span>
              <textarea
                onChange={(event) => onChangeCompose("content", event.target.value)}
                rows="6"
                value={compose.content}
              />
            </label>
          </div>

          <button className="primary-button" disabled={loading || !canShare} onClick={onCreatePost} type="button">
            {loading ? "Posting..." : "Share with community"}
          </button>
        </div>

        <div className="surface-card community-feed">
          <p className="eyebrow">Shared Feed</p>
          <h2>Community board</h2>
          <div className="post-list">
            {posts.map((post) => (
              <article className="post-card" key={post.id}>
                <div className="post-topline">
                  <span className="screen-label">{post.type}</span>
                  <span className="mode-pill">{post.collabOpen ? "Collab open" : "Read only"}</span>
                </div>
                <strong>{post.title}</strong>
                <p>{post.summary}</p>
                <small>
                  {post.authorName} · {post.sharedFrom}
                </small>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
