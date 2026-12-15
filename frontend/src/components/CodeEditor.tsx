"use client";

import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { MonacoBinding } from "y-monaco";

import { API, WS } from "@/lib/config";
import RunCode from "./RunCode";

interface CodeEditorProps {
  sessionId: string;
}

type EditorLanguage = "javascript" | "python";

export default function CodeEditor({ sessionId }: CodeEditorProps) {
  const [instance, setInstance] =
    useState<editor.IStandaloneCodeEditor | null>(null);

  const [language, setLanguage] =
    useState<EditorLanguage>("javascript");

  const [status, setStatus] = useState("connecting");
  const [saveStatus, setSaveStatus] = useState("Saved");

  const settingsRef = useRef<Y.Map<string> | null>(null);
  const saveInProgress = useRef(false);

  useEffect(() => {
    if (!instance) {
      return;
    }

    const model = instance.getModel();

    if (!model) {
      return;
    }

    let cancelled = false;
    let loaded = false;
    let loading = false;
    let lastSavedCode = "";

    const token = localStorage.getItem("access_token");

    if (!token) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setStatus("Authentication required");
        }
      });

      return;
    }

    const document = new Y.Doc();

    const provider = new WebsocketProvider(
      `${WS}/ws/editor`,
      `session-${sessionId}`,
      document,
      {
        params: {
          token,
        },
      }
    );

    const sharedText = document.getText("monaco");
    const sharedSettings = document.getMap<string>("settings");

    const codeUrl = `${API}/auth/sessions/${sessionId}/code`;

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    // WEBSOCKET CONNECTION STATUS

    const handleStatus = (event: { status: string }) => {
      if (!cancelled) {
        setStatus(event.status);
      }
    };

    provider.on("status", handleStatus);

    // SHARED LANGUAGE SETTINGS

    const updateLanguage = () => {
      const selected = sharedSettings.get("language");

      if (selected === "javascript" || selected === "python") {
        setLanguage(selected);
      } else {
        setLanguage("javascript");
      }
    };

    sharedSettings.observe(updateLanguage);

    if (!sharedSettings.has("language")) {
      sharedSettings.set("language", "javascript");
    }

    updateLanguage();

    settingsRef.current = sharedSettings;

    // LOAD SAVED CODE AFTER WEBSOCKET SYNCHRONIZATION

    const handleSync = async (isSynced: boolean) => {
      if (!isSynced || loaded || loading || cancelled) {
        return;
      }

      loading = true;

      try {
        setSaveStatus("Loading...");

        const response = await fetch(codeUrl, {
          method: "GET",
          headers,
        });

        if (!response.ok) {
          throw new Error(
            `Unable to load saved code (${response.status})`
          );
        }

        const data: { code?: string } = await response.json();

        if (cancelled) {
          return;
        }

        const savedCode = data.code ?? "";

        // Restore saved code only when the shared editor is empty.

        if (sharedText.length === 0 && savedCode.length > 0) {
          const snapshot = new Y.Doc();

          snapshot.clientID = getSnapshotClientId(sessionId);

          snapshot.getText("monaco").insert(0, savedCode);

          Y.applyUpdate(
            document,
            Y.encodeStateAsUpdate(snapshot)
          );

          snapshot.destroy();
        }

        lastSavedCode = savedCode;
        loaded = true;

        setSaveStatus("Saved");
      } catch (error) {
        console.error("Code loading error:", error);
        setSaveStatus("Load failed");
      } finally {
        loading = false;
      }
    };

    provider.on("sync", handleSync);

    // MONACO + YJS BINDING

    const binding = new MonacoBinding(
      sharedText,
      model,
      new Set([instance]),
      provider.awareness
    );

    // SAVE CODE TO BACKEND

    const saveCode = async () => {
      if (
        !loaded ||
        cancelled ||
        saveInProgress.current
      ) {
        return;
      }

      const currentCode = sharedText.toString();

      if (currentCode === lastSavedCode) {
        return;
      }

      saveInProgress.current = true;

      try {
        setSaveStatus("Saving...");

        const response = await fetch(codeUrl, {
          method: "PUT",
          headers,
          body: JSON.stringify({
            code: currentCode,
          }),
        });

        if (!response.ok) {
          throw new Error(
            `Code saving failed (${response.status})`
          );
        }

        lastSavedCode = currentCode;
        setSaveStatus("Saved");
      } catch (error) {
        console.error("Code saving error:", error);
        setSaveStatus("Save failed");
      } finally {
        saveInProgress.current = false;
      }
    };

    const saveTimer = setInterval(() => {
      void saveCode();
    }, 5000);

    // CLEANUP

    return () => {
      cancelled = true;

      clearInterval(saveTimer);

      provider.off("status", handleStatus);
      provider.off("sync", handleSync);

      sharedSettings.unobserve(updateLanguage);

      binding.destroy();
      provider.destroy();
      document.destroy();

      settingsRef.current = null;
    };
  }, [instance, sessionId]);

  // LANGUAGE CHANGE

  function changeLanguage(selectedLanguage: EditorLanguage) {
    const settings = settingsRef.current;

    if (!settings) {
      return;
    }

    settings.set("language", selectedLanguage);
  }

  // USER INTERFACE

  return (
    <div className="overflow-hidden rounded-lg border border-gray-300 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 p-3">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-black">
            Collaborative Code Editor
          </h2>

          <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-700">
            {status}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-600">
            {saveStatus}
          </span>

          <select
            value={language}
            onChange={(event) =>
              changeLanguage(
                event.target.value as EditorLanguage
              )
            }
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-black outline-none focus:border-blue-600"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
          </select>
        </div>
      </div>

      <Editor
        height="60vh"
        language={language}
        theme="vs-dark"
        onMount={(editorInstance) => {
          setInstance(editorInstance);
        }}
        options={{
          minimap: {
            enabled: false,
          },
          automaticLayout: true,
          fontSize: 14,
          tabSize: 4,
          scrollBeyondLastLine: false,
          wordWrap: "on",
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
          readOnly: false,
        }}
      />

      <RunCode
        language={language}
        getCode={() => instance?.getValue() ?? ""}
      />
    </div>
  );
}

// GENERATE A STABLE CLIENT ID FOR CODE RESTORATION

function getSnapshotClientId(sessionId: string): number {
  let hash = 2166136261;

  for (let i = 0; i < sessionId.length; i++) {
    hash ^= sessionId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0 || 1;
}