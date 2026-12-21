"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import ResumeForm from "@/components/ResumeForm";
import ReportCard from "@/components/ReportCard";

const noopSubscribe = () => () => {};
const getSessionParam = () => new URLSearchParams(window.location.search).get("session");
// undefined on the server and during hydration, so the first client render matches the server
const getServerSessionParam = () => undefined;

export default function Home() {
  const [result, setResult] = useState<{
    sessionId: string;
    report: object;
    paid: boolean;
  } | null>(null);
  const sessionParam = useSyncExternalStore(noopSubscribe, getSessionParam, getServerSessionParam);
  const [recoveryDone, setRecoveryDone] = useState(false);
  const recovering = sessionParam === undefined || (sessionParam !== null && !recoveryDone);

  // After Dodo redirects back, URL will have ?session=<id>
  // Fetch the session to show the now-unlocked full report
  useEffect(() => {
    if (!sessionParam) return;

    fetch(`/api/session/${sessionParam}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.report) {
          setResult({ sessionId: data.sessionId, report: data.report, paid: data.paid });
          // Clean the URL without reloading
          window.history.replaceState({}, "", "/");
        }
      })
      .finally(() => setRecoveryDone(true));
  }, [sessionParam]);

  function handleResult(sessionId: string, report: object, paid: boolean) {
    setResult({ sessionId, report, paid });
  }

  if (recovering) return null;

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Resume Rater</h1>
          <p className="text-gray-500 mt-2">
            Paste your resume and a job description to see how well you match.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {!result ? (
            <ResumeForm onResult={handleResult} />
          ) : (
            <div className="space-y-4">
              <ReportCard
                sessionId={result.sessionId}
                report={result.report as never}
                paid={result.paid}
              />
              <button
                onClick={() => setResult(null)}
                className="w-full py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Analyse another resume
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
