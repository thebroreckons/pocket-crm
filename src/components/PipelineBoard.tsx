"use client";

import { type LucideIcon } from "lucide-react";

interface PipelineColumn {
  id: string;
  label: string;
  color: string;
  icon?: LucideIcon;
}

interface PipelineItem {
  id: string;
  columnId: string;
  name: string;
  value?: number;
  contactName?: string;
  probability?: number;
  [key: string]: unknown;
}

interface PipelineBoardProps {
  columns: PipelineColumn[];
  items: PipelineItem[];
  onItemClick?: (item: PipelineItem) => void;
  renderCard?: (item: PipelineItem) => React.ReactNode;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const colorMap: Record<string, string> = {
  blue: "border-blue-400 bg-blue-50",
  purple: "border-purple-400 bg-purple-50",
  yellow: "border-yellow-400 bg-yellow-50",
  orange: "border-orange-400 bg-orange-50",
  green: "border-green-400 bg-green-50",
  red: "border-red-400 bg-red-50",
  gray: "border-gray-400 bg-gray-50",
};

const headerColorMap: Record<string, string> = {
  blue: "bg-blue-100 text-blue-800",
  purple: "bg-purple-100 text-purple-800",
  yellow: "bg-yellow-100 text-yellow-800",
  orange: "bg-orange-100 text-orange-800",
  green: "bg-green-100 text-green-800",
  red: "bg-red-100 text-red-800",
  gray: "bg-gray-100 text-gray-800",
};

export default function PipelineBoard({
  columns,
  items,
  onItemClick,
  renderCard,
}: PipelineBoardProps) {
  const defaultRenderCard = (item: PipelineItem) => (
    <div
      className="cursor-pointer rounded-lg border border-gray-200 bg-white p-3 shadow-sm hover:shadow-md transition-shadow"
      onClick={() => onItemClick?.(item)}
    >
      <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
      {item.value !== undefined && (
        <p className="mt-1 text-lg font-semibold text-gray-700">{formatCurrency(item.value)}</p>
      )}
      {item.contactName && (
        <p className="mt-1 text-xs text-gray-500 truncate">{item.contactName}</p>
      )}
      {item.probability !== undefined && (
        <div className="mt-2 flex items-center gap-1.5">
          <div className="h-1.5 flex-1 rounded-full bg-gray-200">
            <div
              className="h-1.5 rounded-full bg-brand-500"
              style={{ width: `${item.probability}%` }}
            />
          </div>
          <span className="text-xs font-medium text-gray-500">{item.probability}%</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map((col) => {
        const colItems = items.filter((item) => item.columnId === col.id);
        const headerColor = headerColorMap[col.color] || "bg-gray-100 text-gray-800";
        const borderColor = colorMap[col.color] || "border-gray-200 bg-gray-50";

        return (
          <div key={col.id} className="flex-shrink-0 w-72 flex flex-col">
            {/* Column header */}
            <div className={`mb-3 flex items-center justify-between rounded-lg px-3 py-2 ${headerColor}`}>
              <span className="text-sm font-semibold">{col.label}</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-gray-600">
                {colItems.length}
              </span>
            </div>

            {/* Column cards */}
            <div className={`flex-1 space-y-2 rounded-lg p-2 min-h-[200px] ${borderColor}`}>
              {colItems.length === 0 ? (
                <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-gray-300">
                  <p className="text-xs text-gray-400">No deals</p>
                </div>
              ) : (
                colItems.map((item) => (
                  <div key={item.id}>{renderCard ? renderCard(item) : defaultRenderCard(item)}</div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
