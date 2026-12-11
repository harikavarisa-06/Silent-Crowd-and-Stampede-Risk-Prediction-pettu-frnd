import { useState } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import AuthLayout from "../components/AuthLayout.jsx";

export default function RegisterPage({ navigate, onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    const result = await onRegister({ name, email, password });
    setIsSubmitting(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setSubmitted(true);
  }

  return (
    <AuthLayout mode="register" navigate={navigate}>
      {submitted ? (
        <div className="auth-success" role="status">
          <div className="auth-success-icon">
            <Check size={20} />
          </div>
          <div className="auth-form-kicker">DEMO PROFILE READY</div>
          <h2>Thanks, {name.trim()}.</h2>
          <p>
            This demo profile is available in this tab only. Sign in with the
            same email and password to open the command center.
          </p>
          <button className="auth-submit" onClick={() => navigate("/login")}>
            Go to sign in <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <>
          <div className="auth-form-heading">
            <div className="auth-form-kicker">NEW OPERATOR PROFILE</div>
            <h2>Create a profile</h2>
            <p>Set up a local demonstration profile.</p>
          </div>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span>Full name</span>
              <span className="auth-input-wrap">
                <UserRound size={16} />
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </span>
            </label>
            <label className="auth-field">
              <span>Email address</span>
              <span className="auth-input-wrap">
                <Mail size={16} />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="operator@venue.example"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </span>
            </label>
            <label className="auth-field">
              <span>
                Password <small>8 characters minimum</small>
              </span>
              <span className="auth-input-wrap">
                <LockKeyhole size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="Create a demo password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>
            <label className="auth-field">
              <span>Confirm password</span>
              <span className="auth-input-wrap">
                <LockKeyhole size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                />
              </span>
            </label>
            {error && (
              <p className="auth-form-error" role="alert">
                {error}
              </p>
            )}
            <button className="auth-submit" type="submit">
              {isSubmitting ? "Creating profile…" : "Create demo profile"}{" "}
              <ArrowRight size={16} />
            </button>
          </form>
          <div className="auth-demo-note">
            <strong>Tab-local demo account</strong>
            <span>
              No account service is connected. A salted password verifier and
              profile name are kept in memory only, never on disk or sent away.
            </span>
          </div>
          <p className="auth-switch-copy">
            Already have a profile?{" "}
            <button onClick={() => navigate("/login")}>Sign in</button>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
