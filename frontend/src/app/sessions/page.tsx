"use client";

import { API } from "@/lib/config";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

interface Mentor {
  id: number;
  email: string;
  full_name: string;
  bio?: string;
  education?: string;
  college?: string;
  skills?: string[];
}

interface Session {
  id: number;
  mentor_id: number;
  student_id: number;
  title: string;
  description?: string;
  scheduled_at: string;
  status: string;
}

export default function SessionsPage() {
  const router = useRouter();

  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [mentorId, setMentorId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  const loadData = useCallback(async (accessToken: string) => {
    try {
      const mentorResponse = await fetch(`${API}/auth/mentors`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const sessionResponse = await fetch(`${API}/auth/sessions`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!mentorResponse.ok || !sessionResponse.ok) {
        setMessage("Unable to load mentors or sessions.");
        return;
      }

      const mentorData = await mentorResponse.json();
      const sessionData = await sessionResponse.json();

      setMentors(mentorData);
      setSessions(sessionData);
    } catch {
      setMessage("Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initializePage() {
      // Defer initialization until after the effect begins.
      await Promise.resolve();

      if (!active) return;

      const storedToken = localStorage.getItem("access_token");

      if (!storedToken) {
        router.push("/login");
        return;
      }

      setToken(storedToken);
      await loadData(storedToken);
    }

    void initializePage();

    return () => {
      active = false;
    };
  }, [router, loadData]);

  async function bookSession(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!mentorId || !title || !scheduledAt) {
      setMessage("Please fill in all required fields.");
      return;
    }

    try {
      const response = await fetch(`${API}/auth/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mentor_id: Number(mentorId),
          title,
          description,
          scheduled_at: new Date(scheduledAt).toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Session booking failed.");
        return;
      }

      setMessage("Session booked successfully!");
      setTitle("");
      setDescription("");
      setScheduledAt("");
      setMentorId("");

      await loadData(token);
    } catch {
      setMessage("Could not connect to the backend.");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-white p-8 text-black">
        Loading sessions...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white p-6 text-black">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Mentorship Sessions</h1>

          <Link
            href="/dashboard"
            className="rounded bg-blue-600 px-4 py-2 text-white"
          >
            Dashboard
          </Link>
        </div>

        <section className="mb-10 rounded-lg border border-gray-300 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Book a Session
          </h2>

          <form onSubmit={bookSession} className="space-y-4">
            <div>
              <label className="mb-1 block font-medium">
                Select Mentor
              </label>

              <select
                value={mentorId}
                onChange={(e) => setMentorId(e.target.value)}
                className="w-full rounded border border-gray-400 p-3"
                required
              >
                <option value="">Choose a mentor</option>

                {mentors.map((mentor) => (
                  <option key={mentor.id} value={mentor.id}>
                    {mentor.full_name} (ID: {mentor.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium">
                Session Title
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded border border-gray-400 p-3"
                placeholder="Enter session title"
                required
              />
            </div>

            <div>
              <label className="mb-1 block font-medium">
                Description
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded border border-gray-400 p-3"
                placeholder="Describe what you want to discuss"
                rows={3}
              />
            </div>

            <div>
              <label className="mb-1 block font-medium">
                Date and Time
              </label>

              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded border border-gray-400 p-3"
                required
              />
            </div>

            <button
              type="submit"
              className="rounded bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              Book Session
            </button>
          </form>

          {message && (
            <p className="mt-4 font-medium text-blue-700">
              {message}
            </p>
          )}
        </section>

        <section>
          <h2 className="mb-5 text-xl font-semibold">
            My Booked Sessions
          </h2>

          {sessions.length === 0 ? (
            <p className="text-gray-600">
              You have not booked any sessions yet.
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

                  <p className="mt-1 text-gray-600">
                    {session.description || "No description"}
                  </p>

                  <p className="mt-2">
                    Mentor ID: {session.mentor_id}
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
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}