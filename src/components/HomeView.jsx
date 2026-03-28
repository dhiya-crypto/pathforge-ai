import { motion } from "framer-motion";

const reveal = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export function HomeView({
  appMode,
  faqItems,
  featureHighlights,
  isLoggedIn,
  landingStats,
  modeCards,
  navigate,
  onOpenAuth,
  online,
  planOptions,
  workflowSteps,
}) {
  return (
    <div className="view-stack landing-shell">
      <section className="hero-grid landing-hero" id="overview">
        <motion.div animate="visible" className="hero-copy" initial="hidden" variants={reveal}>
          <div className="hero-badge">Forge Your Path with AI</div>
          <h1>A personal operating system for learning, coding, direction, and emotional recovery.</h1>
          <p className="hero-text">
            PathForge AI brings your daily dashboard, AI assistant, skill building, career planning,
            and support system into one premium workspace. It feels like ChatGPT, Notion,
            Duolingo, and a calm life coach were designed as one product instead of five tabs.
          </p>

          <div className="hero-actions">
            <button className="primary-button" onClick={() => navigate("dashboard")} type="button">
              Enter PathForge
            </button>
            <button
              className="secondary-button"
              onClick={isLoggedIn ? () => navigate("chat") : onOpenAuth}
              type="button"
            >
              {isLoggedIn ? "Open Main Brain" : "Create Account"}
            </button>
          </div>

          <div className="hero-subnav">
            <button className="chip-button" onClick={() => navigate("notes")} type="button">
              Notes Simplifier
            </button>
            <button className="chip-button" onClick={() => navigate("career")} type="button">
              Career Lab
            </button>
            <button className="chip-button" onClick={() => navigate("support")} type="button">
              Crashout Mode
            </button>
          </div>

          <div className="hero-metrics landing-stats">
            {landingStats.map((stat) => (
              <div className="metric-chip" key={stat.label}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div animate="visible" className="hero-visual" initial="hidden" variants={reveal}>
          <div className="hero-panel landing-ops-panel">
            <div className="panel-topline">
              <span className="status-dot" />
              <span>PathForge Main Brain</span>
            </div>

            <div className="screen-card screen-card-primary command-center-card">
              <span className="screen-label">Daily Command Center</span>
              <strong>One system that moves with your day instead of asking you to restart.</strong>
              <p>
                Wake up to an AI mission, organize your goals, shift into the right mode, save
                progress when you want memory, and go private when you do not.
              </p>
            </div>

            <div className="ops-stack">
              <div className="screen-card ops-row">
                <div>
                  <span className="screen-label">Live State</span>
                  <strong>{online ? `${appMode} intelligence active` : "Offline fallback ready"}</strong>
                </div>
                <p>PathForge keeps working even when the full cloud layer is unavailable.</p>
              </div>

              <div className="screen-card ops-row">
                <div>
                  <span className="screen-label">Memory Layer</span>
                  <strong>Goals, tone, preferences, and saved progress</strong>
                </div>
                <p>Normal mode personalizes the journey. Private mode keeps sensitive sessions off the record.</p>
              </div>
            </div>

            <div className="screen-grid mode-preview-grid">
              {modeCards.map((mode) => (
                <div className="screen-card mode-preview-card" key={mode.id}>
                  <span className="screen-label">{mode.title}</span>
                  <p>{mode.description}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      <section className="section-block" id="systems">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Core Systems</p>
            <h2>Designed to become a tool people return to every day.</h2>
          </div>
          <p className="section-lead">
            Every PathForge surface is built around one idea: help the user move forward with less
            friction and more clarity, whether they need output, direction, or emotional steadiness.
          </p>
        </div>

        <div className="feature-grid">
          {featureHighlights.map((feature, index) => (
            <motion.article
              className="surface-card feature-card landing-feature-card"
              initial={{ opacity: 0, y: 20 }}
              key={feature.title}
              transition={{ delay: index * 0.06, duration: 0.35 }}
              viewport={{ once: true, amount: 0.2 }}
              whileInView={{ opacity: 1, y: 0 }}
            >
              <p className="mini-eyebrow">{String(index + 1).padStart(2, "0")}</p>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="section-block split-section" id="modes">
        <div className="surface-card large-story-card">
          <p className="eyebrow">Adaptive Modes</p>
          <h2>PathForge changes behavior with the context, not just the prompt.</h2>
          <p className="section-copy">
            Instead of treating every request the same way, PathForge shifts tone and structure
            depending on whether the user is studying, coding, thinking about career direction, or
            trying to calm down enough to function again.
          </p>

          <div className="mode-showcase-grid">
            {modeCards.map((mode) => (
              <div className="surface-card mode-showcase-card" key={mode.id}>
                <p className="mini-eyebrow">{mode.title}</p>
                <p>{mode.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="stack-column">
          <div className="surface-card compact-story-card">
            <p className="eyebrow">Why It Feels Different</p>
            <h3>One operating system across execution, reflection, and recovery.</h3>
            <div className="pillar-list">
              <div className="pillar-row">
                <strong>Main Brain AI</strong>
                <span>Handles code, questions, simplification, planning, and personal support in one thread.</span>
              </div>
              <div className="pillar-row">
                <strong>Voice and Personality</strong>
                <span>Switch between friendly, strict mentor, and coach-like energy as needed.</span>
              </div>
              <div className="pillar-row">
                <strong>Crashout Mode</strong>
                <span>Offers calm structure when everything feels noisy, heavy, or too fast.</span>
              </div>
            </div>
          </div>

          <div className="surface-card compact-story-card">
            <p className="eyebrow">Launch Promise</p>
            <h3>Built to be useful on day one, not impressive for five minutes.</h3>
            <p>
              The dashboard, memory, privacy mode, and offline fallbacks give the product a real
              daily-use shape instead of making it feel like a feature demo.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block" id="daily-loop">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Daily Loop</p>
            <h2>The product flow is simple enough to repeat and strong enough to matter.</h2>
          </div>
        </div>

        <div className="launch-grid">
          {workflowSteps.map((step) => (
            <div className="surface-card launch-step" key={step.id}>
              <span>{step.id}</span>
              <strong>{step.title}</strong>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-block split-section" id="pricing">
        <div className="surface-card large-story-card">
          <p className="eyebrow">Plans</p>
          <h2>Free for the core loop. Premium for deeper personalization and mentoring.</h2>
          <div className="pricing-grid">
            {planOptions.map((plan) => (
              <div className="surface-card pricing-card" key={plan.id}>
                <p className="mini-eyebrow">{plan.label}</p>
                <strong>{plan.price}</strong>
                <p>{plan.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="stack-column" id="faq">
          <div className="surface-card compact-story-card">
            <p className="eyebrow">FAQ</p>
            <h3>Questions people ask before making PathForge part of their routine.</h3>
            <div className="faq-list">
              {faqItems.map((item) => (
                <div className="faq-row" key={item.question}>
                  <strong>{item.question}</strong>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card cta-band">
            <p className="eyebrow">Ready To Enter</p>
            <h3>Open the dashboard and start using PathForge like a real daily system.</h3>
            <div className="hero-actions">
              <button className="primary-button" onClick={() => navigate("dashboard")} type="button">
                Launch Dashboard
              </button>
              <button className="secondary-button" onClick={() => navigate("chat")} type="button">
                Meet The Assistant
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
