/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Users,
  Phone,
  MapPin,
  Award,
  CircleDollarSign,
  PlusCircle,
  X,
  CreditCard,
} from "lucide-react";
import { Customer, User } from "../types";

interface CustomersTabProps {
  customers: Customer[];
  currentUser: User;
  token: string;
  onRefreshCustomers: () => void;
}

export default function CustomersTab({
  customers,
  currentUser,
  token,
  onRefreshCustomers,
}: CustomersTabProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const handleRegisterCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!name || !mobile) {
      setFormError("Customer Name and Mobile are required fields.");
      return;
    }

    const payload = {
      name,
      mobile,
      address: address || "Retail partner",
    };

    try {
      const response = await fetch("/api/customers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed registering customer profile.");
      }

      setFormSuccess("Customer registered successfully!");
      setName("");
      setMobile("");
      setAddress("");
      onRefreshCustomers();
      setTimeout(() => setIsOpen(false), 1000);
    } catch (err: any) {
      setFormError(err.message || "Failed registering customer.");
    }
  };

  // Helper to tier custom loyalty rankings
  const getLoyaltyBadge = (points: number) => {
    if (points >= 1000) return { label: "Platinium Wholesale Core", style: "bg-teal-950 text-teal-300 border-teal-800" };
    if (points >= 500) return { label: "Gold Retail Club", style: "bg-amber-950 text-amber-300 border-amber-800" };
    return { label: "Silver Regular Tier", style: "bg-slate-900 text-slate-300 border-slate-700" };
  };

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="bg-slate-800/95 p-4 rounded-xl border border-slate-700/60 flex items-center justify-between shadow">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <Users className="h-4 w-4 text-emerald-400" /> Customer directory accounts
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Monitor frequent buyer supermarkets, outstanding credit limits, and accrued merchant loyalty ratings.
          </p>
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-555 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-sm shadow-emerald-900/10"
        >
          <PlusCircle className="h-4 w-4" /> Register Client
        </button>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {customers.map((c) => {
          const badge = getLoyaltyBadge(c.loyaltyPoints);
          return (
            <div
              key={c.id}
              className="bg-slate-800 p-5 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-all text-xs space-y-4 shadow-sm"
            >
              <div className="flex items-start justify-between border-b border-slate-705 pb-2.5 border-slate-700">
                <div>
                  <span className="font-extrabold text-sm text-slate-100 block">{c.name}</span>
                  <span className="text-[10px] text-slate-550 text-slate-400 block mt-0.5 font-mono">Invoice Ledger ID : {c.id}</span>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold border uppercase shrink-0 ${badge.style}`}>
                  {badge.label}
                </span>
              </div>

              <div className="space-y-2 text-slate-350 text-[11px]">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{c.mobile}</span>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="leading-normal">{c.address}</span>
                </div>

                <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400 bg-slate-900/40 p-1.5 rounded border border-slate-800">
                  <Award className="h-4 w-4 text-emerald-450 text-indigo-400" />
                  <span>Gross Orders Count: <b>{c.totalOrders || 0} times</b></span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-750 flex items-center justify-between text-[11px] font-semibold">
                <span className="text-slate-400 flex items-center gap-0.5">
                  <CreditCard className="h-3.5 w-3.5 text-rose-455 text-rose-450" /> Outstanding credit balance:
                </span>
                <span
                  className={`font-mono text-[13px] font-bold ${
                    c.creditBalance > 0 ? "text-rose-405 text-rose-500 font-extrabold" : "text-emerald-400"
                  }`}
                >
                  ₹{c.creditBalance.toLocaleString()}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inline Register Client dialog */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl max-w-sm w-full overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-1.5 flex-none font-bold">
              <h3 className="text-sm text-slate-200">Register Wholesale Supermarket</h3>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterCustomer} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Customer/Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Reliance Food Plaza Noida"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-205 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Mobile Contact Phone *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. +91 93122 34455"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-205 text-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Full Delivery Address</label>
                <input
                  type="text"
                  placeholder="Warehouse 10, sector 62 Noida"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-205 text-slate-200"
                />
              </div>

              {formError && (
                <div className="p-2 bg-rose-955/40 text-rose-350 rounded border border-rose-900/40">
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div className="p-2 bg-emerald-955/40 text-emerald-350 rounded border border-emerald-900/40">
                  {formSuccess}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-700 pt-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-slate-700 text-slate-350 hover:bg-slate-650 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-500 rounded font-bold"
                >
                  Save Customer Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
