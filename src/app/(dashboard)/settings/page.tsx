"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Settings, User, CreditCard, AlertTriangle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserData {
  name: string;
  email: string;
  plan?: string;
  subscriptionStatus?: string;
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/session");
        if (!res.ok) throw new Error("Failed to load user data");
        const data = await res.json();
        setUser({
          name: data.user?.name || "User",
          email: data.user?.email || "",
          plan: data.user?.plan || "free",
          subscriptionStatus: data.user?.subscriptionStatus || "active",
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    if (session?.user) {
      setUser({
        name: session.user.name || "User",
        email: session.user.email || "",
        plan: "free",
        subscriptionStatus: "active",
      });
      setLoading(false);
    } else {
      fetchUser();
    }
  }, [session]);

  const handleDeleteAccount = async () => {
    if (deleteInput !== "DELETE") return;
    setDeleting(true);
    setDeleteError(null);

    try {
      const res = await fetch("/api/user", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete account");
      }
      // Redirect to home after deletion
      window.location.href = "/";
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Failed to delete account"
      );
      setDeleting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="space-y-2">
          <div className="h-7 w-32 rounded bg-gray-200" />
          <div className="h-4 w-64 rounded bg-gray-200" />
        </div>
        <div className="card p-6 space-y-4">
          <div className="h-5 w-20 rounded bg-gray-200" />
          <div className="h-4 w-48 rounded bg-gray-100" />
          <div className="h-4 w-64 rounded bg-gray-100" />
        </div>
        <div className="card p-6 space-y-4">
          <div className="h-5 w-28 rounded bg-gray-200" />
          <div className="h-4 w-40 rounded bg-gray-100" />
        </div>
      </div>
    );
  }

  // Error state
  if (error && !user) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Settings className="h-12 w-12 text-red-400" />
        <h3 className="mt-4 text-lg font-semibold text-gray-900">
          Failed to load settings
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

  const plan = user?.plan || "free";
  const isPro = plan === "pro";

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account, subscription, and preferences.
        </p>
      </div>

      {/* Profile Section */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
            <User className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">Profile</h2>
            <p className="text-sm text-gray-500">
              Your personal information
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">
              Name
            </label>
            <p className="text-sm text-gray-900">{user?.name || "—"}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">
              Email
            </label>
            <p className="text-sm text-gray-900">{user?.email || "—"}</p>
          </div>
        </div>
      </div>

      {/* Subscription Section */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
            <CreditCard className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Subscription
            </h2>
            <p className="text-sm text-gray-500">
              Manage your plan and billing
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">
                Current Plan:{" "}
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold",
                    isPro
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-gray-200 text-gray-700"
                  )}
                >
                  {isPro ? "PRO" : "FREE"}
                </span>
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {isPro
                  ? "You have full access to all features."
                  : "Upgrade to Pro for unlimited deals, AI insights, and more."}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex gap-3">
          {isPro ? (
            <>
              <a
                href="/api/stripe/portal"
                className="btn-outline text-sm"
              >
                Manage Billing
              </a>
              <a
                href="/api/stripe/checkout?plan=free"
                className="btn-outline text-sm text-red-600 hover:text-red-700"
              >
                Downgrade to Free
              </a>
            </>
          ) : (
            <a
              href="/api/stripe/checkout?plan=pro"
              className="btn-primary text-sm"
            >
              Upgrade to Pro — $29/month
            </a>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card border-red-200 bg-red-50/50 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Danger Zone
            </h2>
            <p className="text-sm text-gray-500">
              Irreversible and destructive actions
            </p>
          </div>
        </div>

        {!deleteConfirm ? (
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Permanently delete your account and all associated data. This
              action cannot be undone.
            </p>
            <button
              onClick={() => setDeleteConfirm(true)}
              className="btn-danger text-sm"
            >
              Delete Account
            </button>
          </div>
        ) : (
          <div>
            {deleteError && (
              <div className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-sm text-red-700">
                {deleteError}
              </div>
            )}
            <p className="text-sm text-gray-700 mb-4 font-medium">
              Type <span className="font-mono bg-red-100 px-1 rounded">DELETE</span> to confirm:
            </p>
            <input
              type="text"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              className="input-field mb-4"
              placeholder="DELETE"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setDeleteConfirm(false);
                  setDeleteInput("");
                  setDeleteError(null);
                }}
                className="btn-outline text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteInput !== "DELETE" || deleting}
                className="btn-danger text-sm"
              >
                {deleting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {deleting ? "Deleting..." : "Yes, Delete My Account"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
