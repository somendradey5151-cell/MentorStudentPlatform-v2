"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface User {
  id: number;
  email: string;
  role: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // LOAD USER INFORMATION

  useEffect(() => {
    let active = true;

    const initializeDashboard = async () => {
      await Promise.resolve();

      if (!active) {
        return;
      }

      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        try {
          const parsedUser: User = JSON.parse(savedUser);

          if (
            typeof parsedUser.id === "number" &&
            typeof parsedUser.email === "string" &&
            typeof parsedUser.role === "string"
          ) {
            setUser(parsedUser);
          }
        } catch {
          localStorage.removeItem("user");
        }
      }

      setLoading(false);
    };

    void initializeDashboard();

    return () => {
      active = false;
    };
  }, []);

  // LOGOUT

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    router.push("/login");
  }

  // LOADING SCREEN

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-black">
        Loading dashboard...
      </div>
    );
  }

  // LOGIN REQUIRED

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white text-black">
        <h1 className="mb-4 text-xl font-bold">
          Please login first.
        </h1>

        <Link
          href="/login"
          className="rounded-lg bg-blue-600 px-6 py-3 text-white"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  // DASHBOARD

  return (
    <main className="min-h-screen bg-white p-6">
      {/* HEADER */}

      <div className="mx-auto flex max-w-6xl items-center justify-between border-b border-gray-300 pb-5">
        <h1 className="text-2xl font-bold text-black">
          MentorConnect
        </h1>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >
          Logout
        </button>
      </div>

      {/* WELCOME SECTION */}

      <div className="mx-auto mt-10 max-w-6xl">
        <h2 className="text-3xl font-bold text-black">
          Welcome, {user.role === "student" ? "Student" : "Mentor"}!
        </h2>

        <p className="mt-2 text-gray-600">
          Welcome to your mentorship workspace.
        </p>

        {/* USER INFORMATION */}

        <div className="mt-8 rounded-lg border border-gray-300 p-6">
          <h3 className="mb-4 text-xl font-semibold text-black">
            Your Account
          </h3>

          <p className="mb-2 text-gray-700">
            <strong>Email:</strong> {user.email}
          </p>

          <p className="text-gray-700">
            <strong>Role:</strong> {user.role}
          </p>

          <p className="mt-2 text-gray-700">
            <strong>User ID:</strong> {user.id}
          </p>
        </div>

        {/* DASHBOARD FEATURES */}

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-gray-300 p-6">
            <h3 className="text-xl font-semibold text-black">
              Mentorship Sessions
            </h3>

            <p className="mt-2 text-gray-600">
              Manage your mentorship sessions and connect with others.
            </p>
          </div>

          <div className="rounded-lg border border-gray-300 p-6">
            <h3 className="text-xl font-semibold text-black">
              Collaborative Code Editor
            </h3>

            <p className="mt-2 text-gray-600">
              Write and collaborate on code in real time.
            </p>

            <Link
              href={
                user.role === "mentor"
                  ? "/mentor/sessions"
                  : "/sessions"
              }
              className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Open My Sessions
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}