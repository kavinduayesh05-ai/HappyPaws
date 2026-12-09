"use client";

import { useEffect, useState } from "react";
import { PawPrint } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user, loading, login, logout } = useAuth();
  const [clinics, setClinics] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<unknown[]>("/api/clinics")
      .then((list) => setClinics(list.length))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-surface border border-border rounded-2xl p-8 w-full max-w-md space-y-5">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-primary-dark flex items-center justify-center">
            <PawPrint className="text-white" size={24} />
          </span>
          <h1 className="text-2xl font-bold">
            Happy <span className="text-primary">Paws</span>
          </h1>
        </div>

        <p className="text-muted">Frontend setup check</p>

        <div className="rounded-xl bg-aqua-light text-primary-dark p-4 text-sm font-semibold">
          {error ? `❌ ${error}` : clinics === null ? "Checking backend…" : `✅ Backend connected: ${clinics} approved clinic(s)`}
        </div>

        <div className="rounded-xl bg-blue-light p-4 text-sm">
          {loading ? "Loading user…" : user ? `Logged in as ${user.fullName} (${user.role})` : "Not logged in"}
        </div>

        {user ? (
          <button onClick={logout} className="w-full min-h-12 rounded-xl border-2 border-primary text-primary-dark font-bold">
            Log out
          </button>
        ) : (
          <button
            onClick={() => login("admin@happypaws.lk", "Admin1234").catch((e) => setError(e.message))}
            className="w-full min-h-12 rounded-xl bg-primary-dark hover:bg-primary text-white font-bold"
          >
            Test login as admin
          </button>
        )}
      </div>
    </main>
  );
}
