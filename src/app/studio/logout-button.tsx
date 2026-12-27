
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { backend } from "@/lib/backend";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoading(true);
    setError("");

    try {
      const { error: signOutError } = await backend().auth.signOut();

      if (signOutError) {
        throw signOutError;
      }

      router.replace("/studio/login");
      router.refresh();
    } catch (err) {
      console.error("Studio logout failed:", err);
      setError("Unable to sign out. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="studio-logout-wrap">
      <button
        type="button"
        className="studio-logout-button"
        onClick={handleLogout}
        disabled={loading}
      >
        {loading ? "SIGNING OUT..." : "LOG OUT"}
        <span aria-hidden="true">↗</span>
      </button>

      {error && (
        <p className="studio-logout-error">{error}</p>
      )}
    </div>
  );
}
