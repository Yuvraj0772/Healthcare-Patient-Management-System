
import { useState } from "react";
import API_URL from "../services/api";
import "./Auth.css";

function Login({ onLogin, onRegister }) {
  const [loginType, setLoginType] = useState("staff");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        loginType === "patient"
          ? "/auth/patient-login"
          : "/auth/login";

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      if (!data.token || !data.user) {
        throw new Error("Token or user information not received");
      }

      onLogin(data.token, data.user);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginTypeChange = (type) => {
    setLoginType(type);
    setError("");
    setEmail("");
    setPassword("");
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">

        <section className="auth-visual">
          <div className="auth-brand">
            <div className="auth-brand-icon">+</div>
            <span>HealthCare</span>
          </div>

          <div className="auth-visual-content">
            <span className="auth-eyebrow">HEALTHCARE MANAGEMENT SYSTEM</span>
            <h1>Better care.<br />Better health.</h1>
            <p>
              A smarter way to manage patient information,
              medical records and healthcare services.
            </p>

            <div className="auth-feature-list">
              <div className="auth-feature">
                <span className="auth-feature-icon">✓</span>
                <span>Secure patient information</span>
              </div>
              <div className="auth-feature">
                <span className="auth-feature-icon">✓</span>
                <span>Organized medical records</span>
              </div>
              <div className="auth-feature">
                <span className="auth-feature-icon">✓</span>
                <span>Simple healthcare management</span>
              </div>
            </div>
          </div>

          <div className="auth-visual-footer">
            Your health, our priority.
          </div>

          <div className="auth-decoration auth-decoration-one"></div>
          <div className="auth-decoration auth-decoration-two"></div>
        </section>

        <section className="auth-form-section">
          <div className="auth-form-container">
            <div className="auth-mobile-brand">
              <div className="auth-brand-icon">+</div>
              <span>HealthCare</span>
            </div>

            <div className="auth-heading">
              <span className="auth-small-label">WELCOME BACK</span>
              <h2>Sign in to your account</h2>
              <p>Enter your credentials to continue.</p>
            </div>

            <div className="auth-tabs">
              <button
                type="button"
                className={loginType === "staff" ? "active" : ""}
                onClick={() => handleLoginTypeChange("staff")}
              >
                <span>♙</span> Staff Login
              </button>

              <button
                type="button"
                className={loginType === "patient" ? "active" : ""}
                onClick={() => handleLoginTypeChange("patient")}
              >
                <span>♡</span> Patient Login
              </button>
            </div>

            <div className="auth-role-note">
              {loginType === "staff"
                ? "Access your staff or administrator dashboard."
                : "Access your personal medical information."}
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && (
                <div className="auth-message auth-error">
                  {error}
                </div>
              )}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
                <span>→</span>
              </button>
            </form>

            {loginType === "patient" && (
              <div className="auth-switch">
                Don't have an account?
                <button type="button" onClick={onRegister}>
                  Create patient account
                </button>
              </div>
            )}

            <div className="auth-bottom-note">
              <span>✦</span> Healthcare made simpler
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;


