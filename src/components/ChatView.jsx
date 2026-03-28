import { motion } from "framer-motion";

export function ChatView({
  history,
  input,
  loading,
  mode,
  modes,
  starters,
  personality,
  privateMode,
  voiceEnabled,
  isListening,
  onChangeInput,
  onComposerKeyDown,
  onModeChange,
  onSend,
  onStartListening,
  onSpeakLatest,
}) {
  return (
    <div className="view-stack">
      <section className="section-block chat-layout">
        <div className="surface-card chat-sidebar">
          <p className="eyebrow">Main Brain</p>
          <h1 className="page-title">Talk to PathForge AI</h1>
          <p className="section-copy">
            One AI that can switch between coding, study help, career thinking, productivity, and
            emotional support while adapting its tone to your mode and personality settings.
          </p>

          <div className="profile-pills">
            <span>{personality}</span>
            <span>{privateMode ? "Private mode" : "Memory on"}</span>
            <span>{voiceEnabled ? "Voice enabled" : "Voice off"}</span>
          </div>

          <div className="mode-switcher">
            {modes.map((item) => (
              <button
                className={`chip-button ${mode === item.id ? "active" : ""}`}
                key={item.id}
                onClick={() => onModeChange(item.id)}
                type="button"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="starter-list">
            {starters.map((starter) => (
              <button
                className="starter-chip"
                key={starter}
                onClick={() => onChangeInput(starter)}
                type="button"
              >
                {starter}
              </button>
            ))}
          </div>

          <div className="hero-actions">
            <button className="secondary-button compact-button" onClick={() => onStartListening("chat")} type="button">
              {isListening ? "Listening..." : "Speak to AI"}
            </button>
            <button className="secondary-button compact-button" onClick={onSpeakLatest} type="button">
              Read latest reply
            </button>
          </div>
        </div>

        <div className="surface-card chat-panel">
          <div className="chat-stream">
            {history.map((message) => (
              <motion.div
                className={`chat-bubble ${message.role}`}
                initial={{ opacity: 0, y: 12 }}
                key={message.id}
                transition={{ duration: 0.2 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <span className="bubble-role">{message.role === "assistant" ? "PathForge AI" : "You"}</span>
                <p>{message.content}</p>
              </motion.div>
            ))}
          </div>

          <form className="chat-composer" onSubmit={onSend}>
            <textarea
              onChange={(event) => onChangeInput(event.target.value)}
              onKeyDown={onComposerKeyDown}
              placeholder="Ask PathForge to debug code, simplify an idea, plan your day, or think something through with you."
              rows="4"
              value={input}
            />
            <div className="composer-actions">
              <span className="helper-copy">Press Enter to send. Shift + Enter adds a new line.</span>
              <button className="primary-button" disabled={loading} type="submit">
                {loading ? "Thinking..." : "Send message"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
