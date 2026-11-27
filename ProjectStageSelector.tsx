"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FolderGit2, ArrowRight } from "lucide-react";

export function ProjectStageSelector({
  title,
  description,
  stageSubpath,
}: {
  title: string;
  description: string;
  stageSubpath: string;
}) {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/workspace/summary");
        if (res.ok) {
          const json = await res.json();
          setProjects(json.projects ?? []);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-border">
        <h1 className="text-2xl font-bold font-heading text-primary-text">{title}</h1>
        <p className="text-xs text-secondary-text mt-1">{description}</p>
      </div>

      {loading ? (
        <div className="p-8 bg-surface rounded-xl border border-border text-center text-xs text-secondary-text">
          Loading workspace projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="p-8 bg-surface rounded-xl border border-border text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-primary flex items-center justify-center mx-auto">
            <FolderGit2 size={20} />
          </div>
          <div className="text-sm font-bold text-primary-text">No repositories imported</div>
          <p className="text-xs text-secondary-text max-w-md mx-auto">
            Import an authorised GitHub repository first to run {title.toLowerCase()} on real commit data.
          </p>
          <Link
            href="/app/projects"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg"
          >
            Import Repository <ArrowRight size={13} />
          </Link>
        </div>
      ) : (
        <div className="bg-surface rounded-xl border border-border divide-y divide-border shadow-card">
          {projects.map((p) => (
            <div key={p.id} className="p-4 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-primary-text">{p.full_name}</div>
                <div className="text-[11px] text-secondary-text font-mono">
                  Stage: {p.workflow_stage}
                </div>
              </div>
              <Link
                href={`/app/projects/${p.id}${stageSubpath}`}
                className="px-4 py-2 bg-primary text-white font-semibold rounded-lg flex items-center gap-1.5"
              >
                Open {title} <ArrowRight size={13} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
