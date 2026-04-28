"use client";

import { useState, useEffect } from "react";
import { Users, Briefcase, DollarSign, TrendingUp, Activity } from "lucide-react";
import DataTable from "@/components/DataTable";
import { cn, formatCurrency } from "@/lib/utils";

interface StatCard {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
}

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  company: string | null;
  updatedAt: string;
  deals: { id: string; name: string; value: number; stage: string }[];
}

interface Deal {
  id: string;
  name: string;
  value: number;
  stage: string;
  probability: number;
  expectedClose: string | null;
  contact: {
    id: string;
    firstName: string;
    lastName: string;
    company: string | null;
  } | null;
  createdAt: string;
}

export default function DashboardPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [contactsRes, dealsRes] = await Promise.all([
          fetch("/api/contacts"),
          fetch("/api/deals"),
        ]);

        if (!contactsRes.ok || !dealsRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const contactsData = await contactsRes.json();
        const dealsData = await dealsRes.json();

        setContacts(contactsData);
        setDeals(dealsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  // Calculate stats
  const activeDeals = deals.filter(
    (d) => d.stage !== "closed_won" && d.stage !== "closed_lost"
  );
  const pipelineValue = activeDeals.reduce((sum, d) => sum + (d.value || 0), 0);
  const wonThisMonth = deals.filter((d) => {
    if (d.stage !== "closed_won") return false;
    const date = new Date(d.createdAt);
    const now = new Date();
    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  });
  const wonValue = wonThisMonth.reduce((sum, d) => sum + (d.value || 0), 0);

  const stats: StatCard[] = [
    {
      label: "Total Contacts",
      value: String(contacts.length),
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Active Deals",
      value: String(activeDeals.length),
      icon: Briefcase,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Pipeline Value",
      value: formatCurrency(pipelineValue),
      icon: DollarSign,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Won This Month",
      value: formatCurrency(wonValue),
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  const contactColumns = [
    {
      key: "firstName",
      label: "Name",
      render: (_: unknown, row: Contact) => (
        <span className="font-medium text-gray-900">
          {row.firstName} {row.lastName}
        </span>
      ),
    },
    {
      key: "email",
      label: "Email",
    },
    {
      key: "company",
      label: "Company",
      render: (value: unknown) => (
        <span>{String(value || "—")}</span>
      ),
    },
    {
      key: "deals",
      label: "Deals",
      render: (_: unknown, row: Contact) => (
        <span>{row.deals?.length || 0}</span>
      ),
    },
  ];

  const dealColumns = [
    {
      key: "name",
      label: "Deal",
      render: (_: unknown, row: Deal) => (
        <span className="font-medium text-gray-900">{row.name}</span>
      ),
    },
    {
      key: "contact",
      label: "Contact",
      render: (_: unknown, row: Deal) => (
        <span>
          {row.contact
            ? `${row.contact.firstName} ${row.contact.lastName}`
            : "—"}
        </span>
      ),
    },
    {
      key: "value",
      label: "Value",
      render: (value: unknown) => (
        <span className="font-medium">{formatCurrency(value as number)}</span>
      ),
    },
    {
      key: "stage",
      label: "Stage",
      render: (value: unknown) => {
        const stage = value as string;
        const colors: Record<string, string> = {
          lead: "bg-gray-100 text-gray-700",
          qualified: "bg-blue-100 text-blue-700",
          proposal: "bg-yellow-100 text-yellow-700",
          negotiation: "bg-orange-100 text-orange-700",
          closed_won: "bg-green-100 text-green-700",
          closed_lost: "bg-red-100 text-red-700",
        };
        const labels: Record<string, string> = {
          lead: "Lead",
          qualified: "Qualified",
          proposal: "Proposal",
          negotiation: "Negotiation",
          closed_won: "Won",
          closed_lost: "Lost",
        };
        return (
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
              colors[stage] || "bg-gray-100 text-gray-700"
            )}
          >
            {labels[stage] || stage}
          </span>
        );
      },
    },
  ];

  // Loading skeleton
  if (loading) {
    return (
      <div className="space-y-6">
        {/* Stat cards skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-3 w-20 rounded bg-gray-200" />
                  <div className="h-7 w-16 rounded bg-gray-200" />
                </div>
                <div className="h-10 w-10 rounded-lg bg-gray-200" />
              </div>
            </div>
          ))}
        </div>

        {/* Tables skeleton */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="mb-4 h-5 w-32 rounded bg-gray-200" />
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((j) => (
                  <div key={j} className="h-4 w-full rounded bg-gray-100" />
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
        <Activity className="h-12 w-12 text-red-400" />
        <h3 className="mt-4 text-lg font-semibold text-gray-900">
          Something went wrong
        </h3>
        <p className="mt-2 text-sm text-gray-500">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="btn-primary mt-6"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your sales pipeline and contacts.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {stat.value}
                </p>
              </div>
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", stat.color)}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent contacts & active deals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent contacts */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <h2 className="text-sm font-semibold text-gray-900">
              Recent Contacts
            </h2>
            <a
              href="/dashboard/contacts"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
            >
              View all
            </a>
          </div>
          {contacts.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-gray-500">
              No contacts yet. Add your first contact to get started.
            </div>
          ) : (
            <DataTable
              columns={contactColumns as any}
              data={contacts.slice(0, 5) as any}
            />
          )}
        </div>

        {/* Active deals */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <h2 className="text-sm font-semibold text-gray-900">
              Active Deals
            </h2>
            <a
              href="/dashboard/deals"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
            >
              View all
            </a>
          </div>
          {activeDeals.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-gray-500">
              No active deals. Create your first deal to start tracking.
            </div>
          ) : (
            <DataTable
              columns={dealColumns as any}
              data={activeDeals.slice(0, 5) as any}
            />
          )}
        </div>
      </div>
    </div>
  );
}
