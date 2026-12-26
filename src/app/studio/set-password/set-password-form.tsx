
"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { backend } from "@/lib/backend";

function PasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("This password setup link is invalid or incomplete.");
      return;
    }

    if (password.length < 12) {
      setError("Your password must contain at least 12 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await backend().auth.resetPassword({
        token,
        newPassword: password,
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      setMessage(
        "Your password has been set successfully. You can now sign in to Studio."
      );
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to set your password. Please request a new link."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="studio-login-page">
      <form className="studio-login-form" onSubmit={handleSubmit}>
        <p className="studio-eyebrow">FRAMEFORGE / STUDIO</p>
        <h1>Set your password<span>.</span></h1>
        <p>
          Create a secure password for your individual administrator account.
        </p>

        <label htmlFor="new-password">NEW PASSWORD</label>
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <label htmlFor="confirm-password">CONFIRM PASSWORD</label>
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
        />

        {error && <p className="studio-admin-error">{error}</p>}
        {message && <p className="studio-admin-success">{message}</p>}

        <button type="submit" disabled={loading || !token}>
          {loading ? "SETTING PASSWORD..." : "SET PASSWORD"}
        </button>

        <a href="/studio/login">RETURN TO STUDIO LOGIN ↗</a>
      </form>
    </main>
  );
}

export default function SetPasswordForm() {
  return (
    <Suspense fallback={<main className="studio-login-page">Loading...</main>}>
      <PasswordForm />
    </Suspense>
  );
}
