import { useState } from "react";
import API_BASE_URL from "../services/api";
import "./Auth.css";

function Login({ onLoginSuccess, onShowRegister, onForgotPassword }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      onLoginSuccess(data);
    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <span>✦</span>
        </div>

        <h2>Welcome Back!</h2>
        <p className="auth-subtitle">
          Sign in to continue to Smart Notes Organizer.
        </p>

        <form className="auth-form" onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="forgot-password">
            <button
              type="button"
              className="auth-link-button"
              onClick={onForgotPassword}
            >
              Forgot Password?
            </button>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-button" type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login to Account"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?
          <button
            className="auth-link-button"
            type="button"
            onClick={onShowRegister}
          >
            Register
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;
