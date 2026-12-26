
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { backend } from "@/lib/backend";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: signInError } = await backend().auth.signIn.email({
        email: email.trim(),
        password,
      });

      if (signInError) {
        console.error(
          "FRAMEFORGE authentication error:",
          signInError
        );

        setError(
          "Sign-in failed. Open your browser console (F12) for details."
        );
        return;
      }

      router.replace("/studio");
      router.refresh();
    } catch (err) {
      console.error("FRAMEFORGE connection error:", err);
      setError("Unable to connect. Check the browser console for details.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="studio-login">
      <a className="studio-login-brand" href="/">
        FRAMEFORGE<span>®</span>
      </a>

      <div className="studio-login-content">
        <div className="studio-login-label">
          <span className="orange-dot" />
          PRIVATE WORKSPACE
        </div>

        <h1>
          THE WORK
          <br />
          <span>BEHIND THE FRAME.</span>
        </h1>

        <p className="studio-login-description">
          A private space for the people who make FRAMEFORGE happen.
          Sign in to access your Studio.
        </p>

        <form className="studio-login-form" onSubmit={handleSubmit}>
          <label htmlFor="studio-email">EMAIL ADDRESS</label>

          <input
            id="studio-email"
            type="email"
            autoComplete="username"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="studio-password">PASSWORD</label>

          <div className="studio-password-wrap">
            <input
              id="studio-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "HIDE" : "SHOW"}
            </button>
          </div>

          {error && (
            <p className="studio-login-error">
              {error}
            </p>
          )}

          <button
            className="studio-login-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "SIGNING IN..." : "ENTER STUDIO"}
            <span>↗</span>
          </button>
        </form>

        <p className="studio-login-footnote">
          ACCESS BY INVITATION ONLY · FRAMEFORGE COLLECTIVE
        </p>
      </div>

      <div className="studio-login-footer">
        <span>FRAMEFORGE® STUDIO</span>
        <a href="/">BACK TO WEBSITE ↗</a>
      </div>
    </main>
  );
}
