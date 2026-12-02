
import { useState } from "react";
import API_URL from "../services/api";
import "./Auth.css";

function PatientRegister({ onBackToLogin }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setSuccess("Account created successfully! You can now sign in.");

      setFormData({
        email: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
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
            <span className="auth-eyebrow">YOUR PERSONAL HEALTH PORTAL</span>
            <h1>Your health<br />in your hands.</h1>
            <p>
              Create your account to access your medical
              information and stay connected with your care.
            </p>

            <div className="auth-feature-list">
              <div className="auth-feature">
                <span className="auth-feature-icon">✓</span>
                <span>View your patient information</span>
              </div>
              <div className="auth-feature">
                <span className="auth-feature-icon">✓</span>
                <span>Access your medical history</span>
              </div>
              <div className="auth-feature">
                <span className="auth-feature-icon">✓</span>
                <span>Stay informed about your care</span>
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
              <span className="auth-small-label">PATIENT PORTAL</span>
              <h2>Create your account</h2>
              <p>
                Use the email registered by your healthcare provider.
              </p>
            </div>

            <form className="auth-form auth-register-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="register-email">Registered Email Address</label>
                <input
                  id="register-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your registered email"
                  autoComplete="email"
                  required
                />
                <small>Use the email provided when your patient record was created.</small>
              </div>

              <div className="auth-field">
                <label htmlFor="register-password">Create Password</label>
                <input
                  id="register-password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Enter password again"
                  autoComplete="new-password"
                  required
                />
              </div>

              {error && (
                <div className="auth-message auth-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="auth-message auth-success">
                  {success}
                </div>
              )}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
                <span>→</span>
              </button>
            </form>

            <div className="auth-switch">
              Already have an account?
              <button type="button" onClick={onBackToLogin}>
                Back to Login
              </button>
            </div>

            <div className="auth-bottom-note">
              <span>✦</span> Healthcare made simpler
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default PatientRegister;
