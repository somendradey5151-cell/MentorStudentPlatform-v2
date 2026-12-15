"use client";

import { useEffect, useRef, useState } from "react";

interface RunCodeProps {

  language: string;

  getCode: () => string;

}

export default function RunCode({

  language,

  getCode,

}: RunCodeProps) {

  const [output, setOutput] =
    useState("");

  const [running, setRunning] =
    useState(false);

  const workerRef =
    useRef<Worker | null>(null);

  const timeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null
    );

  const blobUrlRef =
    useRef<string | null>(null);

  // ------------------------------------------------
  // CLEANUP WORKER
  // ------------------------------------------------

  function stopWorker() {

    if (workerRef.current) {

      workerRef.current.terminate();

      workerRef.current = null;

    }

    if (timeoutRef.current) {

      clearTimeout(timeoutRef.current);

      timeoutRef.current = null;

    }

    if (blobUrlRef.current) {

      URL.revokeObjectURL(blobUrlRef.current);

      blobUrlRef.current = null;

    }

    setRunning(false);

  }

  // ------------------------------------------------
  // CLEANUP WHEN COMPONENT IS REMOVED
  // ------------------------------------------------

  useEffect(() => {

    return () => {

      workerRef.current?.terminate();

      if (timeoutRef.current) {

        clearTimeout(timeoutRef.current);

      }

      if (blobUrlRef.current) {

        URL.revokeObjectURL(blobUrlRef.current);

      }

    };

  }, []);

  // ------------------------------------------------
  // JAVASCRIPT WORKER
  // ------------------------------------------------

  const javascriptWorker = `

    function formatValue(value) {

      if (typeof value === "string") {
        return value;
      }

      try {
        return JSON.stringify(value);
      } catch {
        return String(value);
      }

    }

    const originalConsole = console;

    console.log = (...args) => {

      postMessage({

        type: "output",

        value: args.map(formatValue).join(" ")

      });

    };

    console.error = (...args) => {

      postMessage({

        type: "error",

        value: args.map(formatValue).join(" ")

      });

    };

    console.warn = (...args) => {

      postMessage({

        type: "output",

        value: args.map(formatValue).join(" ")

      });

    };

    self.onmessage = (event) => {

      try {

        const code = event.data;

        const execute = new Function(code);

        execute();

        postMessage({

          type: "complete"

        });

      } catch (error) {

        postMessage({

          type: "error",

          value: error instanceof Error
            ? error.message
            : String(error)

        });

      }

    };

  `;

  // ------------------------------------------------
  // PYTHON WORKER
  // ------------------------------------------------

  const pythonWorker = `

    importScripts(
      "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js"
    );

    let pyodideInstance = null;

    self.onmessage = async (event) => {

      try {

        if (!pyodideInstance) {

          postMessage({

            type: "status",

            value: "Loading Python environment..."

          });

          pyodideInstance = await loadPyodide();

        }

        pyodideInstance.setStdout({

          batched: (text) => {

            postMessage({

              type: "output",

              value: text

            });

          }

        });

        pyodideInstance.setStderr({

          batched: (text) => {

            postMessage({

              type: "error",

              value: text

            });

          }

        });

        await pyodideInstance.runPythonAsync(
          event.data
        );

        postMessage({

          type: "complete"

        });

      } catch (error) {

        postMessage({

          type: "error",

          value: String(error)

        });

      }

    };

  `;

  // ------------------------------------------------
  // RUN CODE
  // ------------------------------------------------

  function runCode() {

    stopWorker();

    const code = getCode();

    if (!code.trim()) {

      setOutput("Please write some code first.");

      return;

    }

    setOutput("");

    setRunning(true);

    try {

      const workerCode =
        language === "python"
          ? pythonWorker
          : javascriptWorker;

      const blob = new Blob(

        [workerCode],

        {
          type: "application/javascript",
        }

      );

      const blobUrl =
        URL.createObjectURL(blob);

      blobUrlRef.current = blobUrl;

      const worker = new Worker(blobUrl);

      workerRef.current = worker;

      // --------------------------------------------
      // WORKER MESSAGE HANDLER
      // --------------------------------------------

      worker.onmessage = (event) => {

        const message = event.data;

        if (message.type === "status") {

          setOutput((previous) =>
            previous + message.value + "\n"
          );

          return;

        }

        if (message.type === "output") {

          setOutput((previous) =>
            previous + message.value + "\n"
          );

          return;

        }

        if (message.type === "error") {

          setOutput((previous) =>
            previous +
            "Error: " +
            message.value +
            "\n"
          );

          return;

        }

        if (message.type === "complete") {

          stopWorker();

        }

      };

      // --------------------------------------------
      // WORKER ERROR HANDLER
      // --------------------------------------------

      worker.onerror = (event) => {

        setOutput((previous) =>
          previous +
          "Execution error: " +
          event.message +
          "\n"
        );

        stopWorker();

      };

      // --------------------------------------------
      // EXECUTION TIME LIMIT
      // --------------------------------------------

      timeoutRef.current = setTimeout(() => {

        setOutput((previous) =>
          previous +
          "\nExecution stopped: Time limit exceeded."
        );

        stopWorker();

      }, 20000);

      // --------------------------------------------
      // SEND CODE TO WORKER
      // --------------------------------------------

      worker.postMessage(code);

    } catch (error) {

      setOutput(
        "Unable to execute code: " +
        String(error)
      );

      stopWorker();

    }

  }

  // ------------------------------------------------
  // USER INTERFACE
  // ------------------------------------------------

  return (

    <div className="border-t border-gray-300 bg-white p-3">

      <div className="mb-3 flex items-center justify-between">

        <h3 className="font-semibold text-black">
          Code Output
        </h3>

        <div className="flex gap-2">

          <button

            onClick={() => setOutput("")}

            className="rounded border border-gray-300 px-3 py-2 text-sm text-black hover:bg-gray-100"

          >

            Clear

          </button>

          <button

            onClick={runCode}

            disabled={running}

            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"

          >

            {running ? "Running..." : "Run Code"}

          </button>

        </div>

      </div>

      <div className="min-h-24 max-h-48 overflow-auto rounded-md bg-black p-3">

        <pre className="whitespace-pre-wrap break-words text-sm text-white">

          {output || "Output will appear here..."}

        </pre>

      </div>

      <p className="mt-2 text-xs text-gray-500">

        Language: {language === "python" ? "Python" : "JavaScript"}

        {" | "}

        Maximum execution time: 20 seconds

      </p>

    </div>

  );

}