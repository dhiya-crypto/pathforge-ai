import { AnimatePresence, motion } from "framer-motion";

export function AuthModal({
  open,
  mode,
  form,
  error,
  loading,
  onClose,
  onModeChange,
  onFormChange,
  onSubmit,
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          animate={{ opacity: 1 }}
          className="modal-backdrop"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
        >
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="modal-card"
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">PathForge Memory</p>
                <h2>{mode === "register" ? "Create your workspace" : "Welcome back"}</h2>
              </div>

              <button className="ghost-button" onClick={onClose} type="button">
                Close
              </button>
            </div>

            <form className="auth-form" onSubmit={onSubmit}>
              {mode === "register" ? (
                <label className="field">
                  <span>Name</span>
                  <input
                    onChange={(event) => onFormChange("name", event.target.value)}
                    placeholder="Aarav"
                    type="text"
                    value={form.name}
                  />
                </label>
              ) : null}

              <label className="field">
                <span>Email</span>
                <input
                  onChange={(event) => onFormChange("email", event.target.value)}
                  placeholder="you@example.com"
                  type="email"
                  value={form.email}
                />
              </label>

              <label className="field">
                <span>Password</span>
                <input
                  onChange={(event) => onFormChange("password", event.target.value)}
                  placeholder="At least 6 characters"
                  type="password"
                  value={form.password}
                />
              </label>

              {error ? <div className="error-banner">{error}</div> : null}

              <div className="modal-actions">
                <button className="primary-button" disabled={loading} type="submit">
                  {loading ? "Working..." : mode === "register" ? "Create account" : "Sign in"}
                </button>

                <button
                  className="text-button"
                  onClick={() => onModeChange(mode === "register" ? "login" : "register")}
                  type="button"
                >
                  {mode === "register" ? "Already have an account?" : "Need an account?"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
