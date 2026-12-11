import { ArrowLeft, Command, ShieldCheck } from "lucide-react";

export default function AuthLayout({ mode, navigate, children }) {
  const isRegister = mode === "register";

  return (
    <main className="auth-page">
      <section className="auth-story">
        <header className="auth-brand-row">
          <button
            className="auth-brand"
            onClick={() => navigate("/")}
            aria-label="CrowdGuard home"
          >
            <span className="auth-brand-mark">
              <Command size={19} />
            </span>
            <span>
              <strong>
                CROWDGUARD
              </strong>
              <small>TURNING INTELLIGENCE INTO PROTECTION</small>
            </span>
          </button>
          <span className="auth-demo-badge">
            <i /> DEMO ENVIRONMENT
          </span>
        </header>
        <div className="auth-story-content">
          <div className="auth-eyebrow">
            <ShieldCheck size={14} /> HUMAN-LED OPERATIONS
          </div>
          <h1>
            {isRegister
              ? "A clearer view of crowd safety."
              : "Welcome back to the command center."}
          </h1>
          <p>
            Review simulated venue signals, understand the demo risk score, and
            keep people at the center of every response.
          </p>
          <div className="auth-signal-panel">
            <div className="auth-signal-heading">
              <span>DEMO SIGNALS</span>
              <span className="auth-signal-live">
                <i /> SIMULATED
              </span>
            </div>
            <div className="auth-signal-row">
              <span>Density</span>
              <b>3.2 ppl/m²</b>
              <i>
                <em style={{ width: "48%" }} />
              </i>
            </div>
            <div className="auth-signal-row">
              <span>Movement</span>
              <b>0.91 m/s</b>
              <i>
                <em style={{ width: "34%" }} />
              </i>
            </div>
            <div className="auth-signal-row">
              <span>Direction conflict</span>
              <b>40% demo input</b>
              <i>
                <em style={{ width: "40%" }} />
              </i>
            </div>
            <div className="auth-signal-foot">
              <span>4 scenario signals</span>
              <span>38 / 100 demo score</span>
            </div>
          </div>
        </div>
        <footer className="auth-story-footer">
          <span>NOT A LIVE SAFETY SYSTEM</span>
          <span>NO CREDENTIALS ARE TRANSMITTED</span>
        </footer>
      </section>
      <section className="auth-form-side">
        <button className="auth-back-link" onClick={() => navigate("/")}>
          <ArrowLeft size={14} /> Back to welcome
        </button>
        <div className="auth-form-wrap">{children}</div>
        <footer className="auth-form-footer">
          CROWDGUARD · HACKATHON DEMONSTRATION
        </footer>
      </section>
    </main>
  );
}
