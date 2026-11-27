"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Circle, AlertTriangle, Lock } from "lucide-react";
import { WorkflowStage } from "@/packages/shared/types";

const STAGES: { key: WorkflowStage; label: string; path: string }[] = [
  { key: "IMPORTED", label: "Imported", path: "" },
  { key: "ANALYSED", label: "Analysed", path: "/intelligence" },
  { key: "TESTED", label: "Tested", path: "/tests" },
  { key: "REPAIRED", label: "Repaired", path: "/repairs" },
  { key: "VERIFIED", label: "Verified", path: "/overview" },
  { key: "EXPERIMENTED", label: "Experimented", path: "/experiments" },
  { key: "COMPLETED", label: "Completed", path: "/overview" },
];

export function ProjectProgressStepper({
  projectId,
  currentStage,
  blockedStage,
}: {
  projectId: string;
  currentStage: WorkflowStage;
  blockedStage?: WorkflowStage | null;
}) {
  const currentIdx = STAGES.findIndex((s) => s.key === currentStage);

  return (
    <div className="p-4 bg-surface rounded-xl border border-border shadow-card overflow-x-auto">
      <div className="flex items-center justify-between min-w-[680px] gap-2">
        {STAGES.map((stage, idx) => {
          const isCompleted = idx < currentIdx || (stage.key === "COMPLETED" && currentStage === "COMPLETED");
          const isCurrent = idx === currentIdx;
          const isBlocked = blockedStage === stage.key;

          return (
            <React.Fragment key={stage.key}>
              <Link
                href={`/app/projects/${projectId}${stage.path}`}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                  isBlocked
                    ? "bg-red-50 border-red-200 text-error"
                    : isCurrent
                    ? "bg-violet-50 border-primary text-primary"
                    : isCompleted
                    ? "bg-emerald-50/70 border-emerald-200 text-success"
                    : "bg-page-bg border-border text-secondary-text"
                }`}
              >
                {isBlocked ? (
                  <AlertTriangle size={14} className="text-error" />
                ) : isCompleted ? (
                  <CheckCircle2 size={14} className="text-success" />
                ) : isCurrent ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
                ) : (
                  <Circle size={14} className="text-secondary-text/60" />
                )}
                <span>{stage.label}</span>
              </Link>
              {idx < STAGES.length - 1 && (
                <div className={`flex-1 h-px ${idx < currentIdx ? "bg-success/50" : "bg-border"}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
