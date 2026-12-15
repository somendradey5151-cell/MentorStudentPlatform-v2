"use client";

import { API } from "@/lib/config";

import {
  Suspense,
  useEffect,
  useState,
  useCallback,
  type FormEvent,
} from "react";

import { useParams, useRouter } from "next/navigation";

interface Message {
  id: number;
  session_id: number;
  sender_id: number;
  content: string;
  sent_at: string;
}

// MAIN PAGE WITH SUSPENSE

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white text-black">
          <p className="text-gray-500">Loading chat...</p>
        </main>
      }
    >
      <ChatPageContent />
    </Suspense>
  );
}

// CHAT CONTENT

function ChatPageContent() {
  const params = useParams<{ session_id: string }>();
  const router = useRouter();

  const sessionId = params.session_id;

  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // LOAD MESSAGES

  const loadMessages = useCallback(async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setLoading(false);
      router.push("/login");
      return;
    }

    try {
      const response = await fetch(
        `${API}/auth/sessions/${sessionId}/messages`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to load messages. Please log in again if your session has expired."
        );
      }

      const data: Message[] = await response.json();

      setMessages(data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [sessionId, router]);

  // SEND MESSAGE

  async function sendMessage(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!newMessage.trim()) {
      return;
    }

    const token = localStorage.getItem("access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/auth/sessions/${sessionId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            content: newMessage,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Message could not be sent.");
      }

      setNewMessage("");

      await loadMessages();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSending(false);
    }
  }

  // INITIALIZE CHAT AND REFRESH MESSAGES

  useEffect(() => {
    let active = true;

    const initializeChat = async () => {
      await Promise.resolve();

      if (!active) {
        return;
      }

      const userData = localStorage.getItem("user");

      if (userData) {
        try {
          const user: { id?: number } = JSON.parse(userData);

          if (typeof user.id === "number") {
            setCurrentUserId(user.id);
          } else {
            setError("Unable to read your account information.");
          }
        } catch {
          setError("Unable to read your account information.");
        }
      }

      if (active) {
        await loadMessages();
      }
    };

    void initializeChat();

    const interval = window.setInterval(() => {
      void loadMessages();
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [sessionId, loadMessages]);

  // USER INTERFACE

  return (
    <main className="min-h-screen bg-white p-4 text-black sm:p-8">
      <div className="mx-auto flex h-[85vh] max-w-4xl flex-col rounded-xl border border-gray-300">

        <div className="flex items-center justify-between border-b border-gray-300 bg-blue-600 p-5 text-white">
          <div>
            <h1 className="text-xl font-bold">
              Session Chat
            </h1>

            <p className="text-sm">
              Session ID: {sessionId}
            </p>
          </div>

          <button
            onClick={() => router.push("/dashboard")}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-600"
          >
            Dashboard
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-5">

          {loading && (
            <p className="text-center text-gray-500">
              Loading messages...
            </p>
          )}

          {!loading && messages.length === 0 && (
            <p className="mt-10 text-center text-gray-500">
              No messages yet. Start the conversation!
            </p>
          )}

          {messages.map((message) => {
            const isMine = message.sender_id === currentUserId;

            return (
              <div
                key={message.id}
                className={`flex ${
                  isMine ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[75%] rounded-xl p-3 ${
                    isMine
                      ? "bg-blue-600 text-white"
                      : "border border-gray-300 bg-white text-black"
                  }`}
                >
                  <p className="mb-1 text-xs font-semibold">
                    {isMine ? "You" : "Other participant"}
                  </p>

                  <p className="whitespace-pre-wrap break-words font-mono text-sm">
                    {message.content}
                  </p>

                  <p className="mt-2 text-right text-xs opacity-70">
                    {new Date(message.sent_at).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <p className="bg-red-50 p-3 text-center text-sm text-red-600">
            {error}
          </p>
        )}

        <form
          onSubmit={sendMessage}
          className="flex gap-3 border-t border-gray-300 bg-white p-4"
        >
          <textarea
            rows={2}
            placeholder="Message or code snippet"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
          />

          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </form>

      </div>
    </main>
  );
}