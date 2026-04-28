"use client";

import { useState, useEffect, useCallback } from "react";
import { KanbanSquare } from "lucide-react";
import PipelineBoard from "@/components/PipelineBoard";
import EmptyState from "@/components/EmptyState";
import { formatCurrency } from "@/lib/utils";

interface Deal {
  id: string;
  name: string;
  value: number;
  stage: string;
  probability: number;
  contact: {
    id: string;
    firstName: string;
    lastName: string;
    company: string | null;
  } | null;
}

const pipelineColumns = [
  { id: "lead", label: "Lead", color: "gray" as const },
  { id: "qualified", label: "Qualified", color: "blue" as const },
  { id: "proposal", label: "Proposal", color: "yellow" as const },
  { id: "negotiation", label: "Negotiation", color: "orange" as const },
  { id: "closed_won", label: "Closed Won", color: "green" as const },
  { id: "closed_lost", label: "Closed Lost", color: "red" as const },
];

const stageTotals: Record<string, string> = {
  lead: "text-gray-700",
  qualified: "text-blue-700",
  proposal: "text-yellow-700",
  negotiation: "text-orange-700",
  closed_won: "text-green-700",
  closed_lost: "text-red-700",
};

export default function PipelinePage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDeals = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/deals");
      if (!res.ok) throw new Error("Failed to fetch deals");
      const data = await res.json();
      setDeals(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  const pipelineItems = deals.map((deal) => ({
    id: deal.id,
    columnId: deal.stage,
    name: deal.name,
    value: deal.value,
    contactName: deal.contact
      ? `${deal.contact.firstName} ${deal.contact.lastName}`
      : undefined,
    probability: deal.probability,
  }));

  // Calculate stage totals
  const stageTotalsMap: Record<string, { count: number; value: number }> = {};
  pipelineColumns.forEach((col) => {
    const colItems = pipelineItems.filter((item) => item.columnId === col.id);
    stageTotalsMap[col.id] = {
      count: colItems.length,
      value: colItems.reduce((sum, item) => sum + (item.value || 0), 0),
    };
  });

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-2">
          <div className="h-7 w-32 rounded bg-gray-200" />
          <div className="h-4 w-64 rounded bg-gray-200" />
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex-shrink-0 w-72">
              <div className="mb-3 h-10 rounded-lg bg-gray-200" />
              <div className="space-y-2 rounded-lg bg-gray-100 p-2 min-h-[200px]">
                {[1, 2].map((j) => (
                  <div key={j} className="h-20 rounded-lg bg-gray-200" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <KanbanSquare className="h-12 w-12 text-red-400" />
        <h3 className="mt-4 text-lg font-semibold text-gray-900">
          Failed to load pipeline
        </h3>
        <p className="mt-2 text-sm text-gray-500">{error}</p>
        <button onClick={fetchDeals} className="btn-primary mt-6">
          Try Again
        </button>
      </div>
    );
  }

  // Empty state
  if (deals.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pipeline</h1>
          <p className="mt-1 text-sm text-gray-500">
            Visualize your sales pipeline and move deals through stages.
          </p>
        </div>
        <EmptyState
          icon={KanbanSquare}
          title="No deals in pipeline"
          description="Create deals to visualize your sales pipeline here."
          action={{
            label: "Add Deal",
            onClick: () => {
              window.location.href = "/dashboard/deals";
            },
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pipeline</h1>
        <p className="mt-1 text-sm text-gray-500">
          Visualize your sales pipeline and move deals through stages.
        </p>
      </div>

      {/* Stage summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {pipelineColumns.map((col) => {
          const stats = stageTotalsMap[col.id];
          return (
            <div key={col.id} className="card p-4">
              <span className="text-xs font-medium text-gray-500">
                {col.label}
              </span>
              <p className="mt-1 text-lg font-bold text-gray-900">
                {stats.count}
              </p>
              {stats.value > 0 && (
                <p className="text-xs font-medium text-gray-500">
                  {formatCurrency(stats.value)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Pipeline board */}
      <PipelineBoard
        columns={pipelineColumns}
        items={pipelineItems}
        renderCard={(item) => (
          <div className="cursor-pointer rounded-lg border border-gray-200 bg-white p-3 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-gray-900 truncate">
              {item.name}
            </p>
            {item.value !== undefined && item.value > 0 && (
              <p className="mt-1 text-lg font-semibold text-gray-700">
                {formatCurrency(item.value)}
              </p>
            )}
            {item.contactName && (
              <p className="mt-1 text-xs text-gray-500 truncate">
                {item.contactName}
              </p>
            )}
            {item.probability !== undefined && (
              <div className="mt-2 flex items-center gap-1.5">
                <div className="h-1.5 flex-1 rounded-full bg-gray-200">
                  <div
                    className="h-1.5 rounded-full bg-indigo-500"
                    style={{ width: `${item.probability}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-gray-500">
                  {item.probability}%
                </span>
              </div>
            )}
          </div>
        )}
      />
    </div>
  );
}
