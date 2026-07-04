/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Lock, Mail, Users, RefreshCw } from "lucide-react";
import { User } from "../types";

interface AuthScreenProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const presets = [
    { name: "Principal Admin", email: "admin@smartgrocery.com", role: "Admin", desc: "Access to all modules & database control" },
    { name: "Inventory Manager", email: "manager@smartgrocery.com", role: "Manager", desc: "Manage stocks, purchases, and catalogs" },
    { name: "Billing Staff", email: "staff@smartgrocery.com", role: "Staff", desc: "Access POS register & create customer sales" },
  ];

  const handleLogin = async (targetEmail: string) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Authentication failed.");
      }
      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans transition-all selection:bg-emerald-500 selection:text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <span className="text-4xl">🛒</span>
        <h2 className="mt-4 text-center text-3xl font-bold tracking-tight text-white">
          Smart Grocery ERP
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Wholesale Inventory, Sales POS & AI Intelligence Engine
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-800 py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-700/50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email) handleLogin(email);
            }}
            className="space-y-6"
          >
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300">
                Email Address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  type="email"
                  name="email"
                  id="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm transition-colors"
                  placeholder="name@smartgrocery.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300">Password</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  type="password"
                  disabled
                  value="123456"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-900/50 border border-slate-750 rounded-lg text-slate-500 text-sm cursor-not-allowed cursor:not-allowed"
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">Auto-filled preset password is ready.</p>
            </div>

            {error && (
              <div className="rounded-lg bg-rose-950/40 p-3 border border-rose-800/40 text-xs text-rose-300">
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading || !email}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? <RefreshCw className="h-5 w-5 animate-spin" /> : "Sign In to Dashboard"}
              </button>
            </div>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-y-0 flex items-center pr-3">
                <div className="w-full border-t border-slate-700" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Quick Role Auto-Fill
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {presets.map((preset) => (
                <button
                  key={preset.role}
                  type="button"
                  onClick={() => {
                    setEmail(preset.email);
                    handleLogin(preset.email);
                  }}
                  className="w-full flex flex-col items-start p-3 bg-slate-900 hover:bg-slate-750 border border-slate-700/60 rounded-xl transition-all hover:scale-[1.015]"
                >
                  <div className="flex items-center w-full justify-between">
                    <span className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-emerald-400" /> {preset.name}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-900/40 text-emerald-300 border border-emerald-800/20">
                      {preset.role}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 text-left mt-1">
                    {preset.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
