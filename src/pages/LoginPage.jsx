import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import AuthLayout from "../components/AuthLayout.jsx";

export default function LoginPage({ navigate, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    const result = await onLogin({ email, password });
    setIsSubmitting(false);
    if (result?.error) setError(result.error);
  }

  return (
    <AuthLayout mode="login" navigate={navigate}>
      <div className="auth-form-heading">
        <div className="auth-form-kicker">OPERATOR ACCESS</div>
        <h2>Sign in</h2>
        <p>Enter the local demonstration workspace.</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span>Email address</span>
          <span className="auth-input-wrap">
            <Mail size={16} />
            <input
              type="email"
              name="email"
              autoComplete="username"
              placeholder="operator@venue.example"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </span>
        </label>
        <label className="auth-field">
          <span>Password</span>
          <span className="auth-input-wrap">
            <LockKeyhole size={16} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              placeholder="Enter any demo password"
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
        {error && (
          <p className="auth-form-error" role="alert">
            {error}
          </p>
        )}
        <button className="auth-submit" type="submit">
          {isSubmitting ? "Verifying profile…" : "Sign in"}{" "}
          <ArrowRight size={16} />
        </button>
      </form>
      <div className="auth-demo-note">
        <strong>Demo access only</strong>
        <span>
          Demo profiles are held in memory for this tab only. If you haven’t
          registered here yet, create a profile first.
        </span>
      </div>
      <p className="auth-switch-copy">
        New to CrowdGuard?{" "}
        <button onClick={() => navigate("/register")}>
          Create a demo profile
        </button>
      </p>
    </AuthLayout>
  );
}
