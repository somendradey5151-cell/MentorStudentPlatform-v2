"use client";

import { API } from "@/lib/config";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import VideoCall from "@/components/VideoCall";

// Monaco needs the browser, so don't render it on the server
const CodeEditor = dynamic(() => import("@/components/CodeEditor"), {
  ssr: false,
});

// MAIN PAGE WITH SUSPENSE

export default function SessionRoom() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white p-4 text-black">
          <p className="mt-4 text-gray-500">
            Loading session...
          </p>
        </main>
      }
    >
      <SessionRoomContent />
    </Suspense>
  );
}

// SESSION CONTENT

function SessionRoomContent() {
  const { id } = useParams<{ id: string }>();

  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  // ASK THE BACKEND WHETHER WE MAY JOIN RIGHT NOW

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Please log in to join this session.");
        return;
      }

      try {
        const response = await fetch(
          `${API}/auth/sessions/${id}/join`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          const data = await response.json();

          if (active) {
            setError(data.detail ?? "Please log in again.");
          }

          return;
        }

        if (active) {
          setReady(true);
          setError("");
        }
      } catch {
        if (active) {
          setError("Could not connect to the backend.");
        }
      }
    };

    void checkSession();

    return () => {
      active = false;
    };
  }, [id]);

  // USER INTERFACE

  return (
    <main className="min-h-screen bg-white p-4 text-black">
      <a href="/dashboard" className="underline">
        Dashboard
      </a>

      {!ready ? (
        <p className="mt-4">
          {error || "Checking session..."}
        </p>
      ) : (
        <div className="mt-3 grid gap-4 lg:grid-cols-[2fr_1fr]">
          {/* COLLABORATIVE CODE EDITOR */}

          <CodeEditor sessionId={id} />

          <div className="space-y-3">
            {/* VIDEO CALLING */}

            <VideoCall sessionId={id} />

            {/* SESSION CHAT */}

            <iframe
              src={`/chat/${id}`}
              title="Chat"
              className="h-96 w-full rounded border"
            />
          </div>
        </div>
      )}
    </main>
  );
}