import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // must exist
import "../App.css";

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("password");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      // login() from AuthContext should navigate to home; if not, fallback:
      navigate("/");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      if (err?.response?.status === 401) {
        setError("Invalid credentials. Check email and password.");
      } else if (err?.response?.status === 422) {
        const errs = err.response.data?.errors;
        if (errs) setError(Object.values(errs).flat().join(" "));
        else setError("Validation error. Please check input.");
      } else {
        setError("Login failed — check your network or server.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="card">
        <div className="login-title">Sign in to your account</div>
        <div className="muted small" style={{ marginBottom: 12 }}>
          Use the seeded admin account (example shown)
        </div>

        {error && <div className="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="small">Email</label>
            <input
              className="input"
              type="email"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
            />
          </div>

          <div className="form-row">
            <label className="small">Password</label>
            <input
              className="input"
              type="password"
              value={password}
              required
              onChange={(e) => setPassword(e.target.value)}
              placeholder="password"
            />
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign in"}
            </button>
            <Link to="/" className="btn secondary" style={{ textDecoration: "none", padding: "8px 12px" }}>
              Back
            </Link>
          </div>
        </form>

        <div className="muted small" style={{ marginTop: 12 }}>
          Test admin: <strong>admin@example.com</strong> / <strong>password</strong>
        </div>
      </div>
    </div>
  );
};

export default Login;
