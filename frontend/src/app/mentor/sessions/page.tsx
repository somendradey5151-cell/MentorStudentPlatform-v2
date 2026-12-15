"use client";

import { API } from "@/lib/config";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

interface Session {
  id: number;
  mentor_id: number;
  student_id: number;
  title: string;
  description?: string;
  scheduled_at: string;
  status: string;
}

export default function MentorSessionsPage() {
  const router = useRouter();

  const [sessions, setSessions] = useState<Session[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const loadSessions = useCallback(async (accessToken: string) => {
    try {
      const response = await fetch(`${API}/auth/mentor/sessions`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        setMessage("Unable to load session requests.");
        return;
      }

      const data = await response.json();
      setSessions(data);
    } catch {
      setMessage("Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initializePage() {
      await Promise.resolve();

      if (!active) return;

      const storedToken = localStorage.getItem("access_token");
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      if (!storedToken) {
        router.push("/login");
        return;
      }

      if (user.role !== "mentor") {
        router.push("/dashboard");
        return;
      }

      setToken(storedToken);
      await loadSessions(storedToken);
    }

    void initializePage();

    return () => {
      active = false;
    };
  }, [router, loadSessions]);

  async function updateStatus(
    sessionId: number,
    newStatus: "accepted" | "rejected"
  ) {
    if (!token) {
      router.push("/login");
      return;
    }

    setUpdating(sessionId);
    setMessage("");

    try {
      const response = await fetch(
        `${API}/auth/mentor/sessions/${sessionId}/status?new_status=${newStatus}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Could not update session.");
        return;
      }

      setMessage(`Session ${newStatus} successfully!`);
      await loadSessions(token);
    } catch {
      setMessage("Could not connect to the backend.");
    } finally {
      setUpdating(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-white p-8 text-black">
        Loading session requests...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white p-6 text-black">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Mentor Dashboard</h1>

          <Link
            href="/dashboard"
            className="rounded bg-blue-600 px-4 py-2 text-white"
          >
            Dashboard
          </Link>
        </div>

        <h2 className="mb-5 text-xl font-semibold">
          Incoming Session Requests
        </h2>

        {message && (
          <p className="mb-5 rounded bg-blue-50 p-3 text-blue-700">
            {message}
          </p>
        )}

        {sessions.length === 0 ? (
          <p className="text-gray-600">
            No session requests found.
          </p>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="rounded-lg border border-gray-300 p-5"
              >
                <h3 className="text-lg font-semibold">
                  {session.title}
                </h3>

                <p className="mt-2 text-gray-600">
                  {session.description || "No description provided."}
                </p>

                <p className="mt-3">
                  Student ID: {session.student_id}
                </p>

                <p>
                  Date:{" "}
                  {new Date(session.scheduled_at).toLocaleString()}
                </p>

                <p className="mt-2">
                  Status:{" "}
                  <span className="font-semibold text-blue-700">
                    {session.status}
                  </span>
                </p>

                {session.status === "accepted" && (
                  <Link
                    href={`/session/${session.id}`}
                    className="text-blue-700 underline"
                  >
                    Join session
                  </Link>
                )}

                {session.status === "pending" && (
                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() =>
                        updateStatus(session.id, "accepted")
                      }
                      disabled={updating === session.id}
                      className="rounded bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      Accept
                    </button>

                    <button
                      onClick={() =>
                        updateStatus(session.id, "rejected")
                      }
                      disabled={updating === session.id}
                      className="rounded border border-black px-5 py-2 text-black hover:bg-gray-100 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}