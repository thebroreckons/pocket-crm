"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Trash2,
  DollarSign,
  Calendar,
  Briefcase,
  X,
  Loader2,
  Tag,
} from "lucide-react";
import DataTable from "@/components/DataTable";
import EmptyState from "@/components/EmptyState";
import { cn, formatCurrency } from "@/lib/utils";

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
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

interface DealFormData {
  name: string;
  value: string;
  stage: string;
  contactId: string;
  expectedClose: string;
}

const emptyForm: DealFormData = {
  name: "",
  value: "",
  stage: "lead",
  contactId: "",
  expectedClose: "",
};

const stageLabels: Record<string, string> = {
  lead: "Lead",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  closed_won: "Closed Won",
  closed_lost: "Closed Lost",
};

const stageColors: Record<string, string> = {
  lead: "bg-gray-100 text-gray-700",
  qualified: "bg-blue-100 text-blue-700",
  proposal: "bg-yellow-100 text-yellow-700",
  negotiation: "bg-orange-100 text-orange-700",
  closed_won: "bg-green-100 text-green-700",
  closed_lost: "bg-red-100 text-red-700",
};

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<DealFormData>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const fetchContacts = useCallback(async () => {
    try {
      const res = await fetch("/api/contacts");
      if (res.ok) {
        const data = await res.json();
        setContacts(data);
      }
    } catch {
      // Contacts are optional for the form
    }
  }, []);

  useEffect(() => {
    fetchDeals();
    fetchContacts();
  }, [fetchDeals, fetchContacts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const body: Record<string, unknown> = {
        name: formData.name,
        stage: formData.stage,
        contactId: formData.contactId,
      };

      if (formData.value) {
        body.value = parseFloat(formData.value);
      }

      if (formData.expectedClose) {
        body.expectedClose = new Date(formData.expectedClose).toISOString();
      }

      const res = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.[0]?.message || "Failed to create deal");
      }

      setShowModal(false);
      setFormData(emptyForm);
      await fetchDeals();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/deals/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete deal");
      setDeleteConfirm(null);
      await fetchDeals();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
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
        <span className="text-sm text-gray-600">
          {row.contact
            ? `${row.contact.firstName} ${row.contact.lastName}`
            : "—"}
        </span>
      ),
    },
    {
      key: "value",
      label: "Value",
      render: (_: unknown, row: Deal) => (
        <span className="font-medium text-gray-900">
          {formatCurrency(row.value || 0)}
        </span>
      ),
    },
    {
      key: "stage",
      label: "Stage",
      render: (_: unknown, row: Deal) => (
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
            stageColors[row.stage] || "bg-gray-100 text-gray-700"
          )}
        >
          {stageLabels[row.stage] || row.stage}
        </span>
      ),
    },
    {
      key: "probability",
      label: "Probability",
      render: (_: unknown, row: Deal) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-16 rounded-full bg-gray-200">
            <div
              className="h-1.5 rounded-full bg-indigo-500"
              style={{ width: `${row.probability || 0}%` }}
            />
          </div>
          <span className="text-xs text-gray-500">
            {row.probability || 0}%
          </span>
        </div>
      ),
    },
    {
      key: "expectedClose",
      label: "Expected Close",
      render: (_: unknown, row: Deal) => (
        <span className="text-sm text-gray-500">
          {row.expectedClose
            ? new Date(row.expectedClose).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "—"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      sortable: false,
      render: (_: unknown, row: Deal) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setDeleteConfirm(row.id);
          }}
          className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          title="Delete deal"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-2">
          <div className="h-7 w-32 rounded bg-gray-200" />
          <div className="h-4 w-64 rounded bg-gray-200" />
        </div>
        <div className="flex items-center gap-4">
          <div className="h-10 flex-1 rounded-lg bg-gray-200" />
          <div className="h-10 w-28 rounded-lg bg-gray-200" />
        </div>
        <div className="card">
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 rounded bg-gray-100" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && deals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Briefcase className="h-12 w-12 text-red-400" />
        <h3 className="mt-4 text-lg font-semibold text-gray-900">
          Failed to load deals
        </h3>
        <p className="mt-2 text-sm text-gray-500">{error}</p>
        <button onClick={fetchDeals} className="btn-primary mt-6">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Deals</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your sales pipeline and close more deals.
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="mr-2 h-4 w-4" />
          Add Deal
        </button>
      </div>

      {/* Deal list */}
      {deals.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No deals yet"
          description="Create your first deal to start tracking your pipeline."
          action={{ label: "Add Deal", onClick: () => setShowModal(true) }}
        />
      ) : (
        <DataTable
          columns={columns as any}
          data={deals as any}
        />
      )}

      {/* Add Deal Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowModal(false)}
          />
          <div className="relative z-10 w-full max-w-md card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Add Deal
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-md p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deal Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="input-field"
                  placeholder="Enterprise Software License"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact *
                </label>
                <select
                  required
                  value={formData.contactId}
                  onChange={(e) =>
                    setFormData({ ...formData, contactId: e.target.value })
                  }
                  className="input-field"
                >
                  <option value="">Select a contact...</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Value ($)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.value}
                    onChange={(e) =>
                      setFormData({ ...formData, value: e.target.value })
                    }
                    className="input-field pl-9"
                    placeholder="10000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stage
                </label>
                <select
                  value={formData.stage}
                  onChange={(e) =>
                    setFormData({ ...formData, stage: e.target.value })
                  }
                  className="input-field"
                >
                  {Object.entries(stageLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Close Date
                </label>
                <input
                  type="date"
                  value={formData.expectedClose}
                  onChange={(e) =>
                    setFormData({ ...formData, expectedClose: e.target.value })
                  }
                  className="input-field"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-outline flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex-1"
                >
                  {submitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  {submitting ? "Adding..." : "Add Deal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDeleteConfirm(null)}
          />
          <div className="relative z-10 w-full max-w-sm card p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Delete Deal
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Are you sure you want to delete this deal? This action cannot be
              undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleting}
                className="btn-danger flex-1"
              >
                {deleting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
