/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Users,
  Phone,
  Mail,
  MapPin,
  Barcode,
  TrendingDown,
  PlusCircle,
  X,
  UserCheck,
} from "lucide-react";
import { Supplier, User } from "../types";

interface SuppliersTabProps {
  suppliers: Supplier[];
  currentUser: User;
  token: string;
  onRefreshSuppliers: () => void;
}

export default function SuppliersTab({
  suppliers,
  currentUser,
  token,
  onRefreshSuppliers,
}: SuppliersTabProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [gst, setGst] = useState("");
  const [address, setAddress] = useState("");

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!name || !mobile || !gst) {
      setFormError("Supplier Name, Mobile and GST codes are core fields.");
      return;
    }

    const payload = {
      name,
      mobile,
      email: email || "unknown@supplier.com",
      gstNumber: gst,
      address: address || "Wholesale Hub",
    };

    try {
      const response = await fetch("/api/suppliers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Supplier profile initialization failed.");
      }

      setFormSuccess("Supplier vendor account registered!");
      setName("");
      setMobile("");
      setEmail("");
      setGst("");
      setAddress("");
      onRefreshSuppliers();
      setTimeout(() => setIsOpen(false), 1000);
    } catch (err: any) {
      setFormError(err.message || "Failed registering supplier.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top action block */}
      <div className="bg-slate-800/95 p-4 rounded-xl border border-slate-700/60 flex items-center justify-between shadow">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <Users className="h-4 w-4 text-emerald-400" /> Supplier Vendor Directories
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Log wholesale accounts, outstanding cash balances, and tax receipts files.
          </p>
        </div>

        {currentUser.role !== "Staff" && (
          <button
            onClick={() => setIsOpen(true)}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-555 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1 cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" /> Register Vendor
          </button>
        )}
      </div>

      {/* Grid of registered suppliers cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map((s) => (
          <div
            key={s.id}
            className="bg-slate-800 p-5 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-all text-xs space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-700 pb-2">
              <div>
                <span className="font-extrabold text-sm text-slate-100 block">{s.name}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">ID: {s.id}</span>
              </div>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-900 border border-slate-700/50 text-slate-350">
                L-Wholesale
              </span>
            </div>

            <div className="space-y-2 text-slate-350 text-[11px]">
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{s.mobile}</span>
              </div>

              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate block max-w-[200px]">{s.email}</span>
              </div>

              <div className="flex items-center gap-2">
                <Barcode className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>GST: <b className="font-mono">{s.gstNumber}</b></span>
              </div>

              <div className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="leading-normal">{s.address}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-750 flex items-center justify-between text-[11px]">
              <span className="text-slate-450 text-slate-400">Wholesale Balance:</span>
              <span
                className={`font-mono text-sm font-black ${
                  s.outstandingPayment > 0 ? "text-amber-500" : "text-emerald-400"
                }`}
              >
                ₹{s.outstandingPayment.toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Register Vendor Dialog Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl max-w-sm w-full overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
              <h3 className="text-sm font-bold text-slate-200">Register Procurement Supplier</h3>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSupplier} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Company/Supplier Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Grains Suppliers"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Mobile Contact Phone *</label>
                <input
                  type="text"
                  required
                  placeholder="+91 99999 12345"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="contact@royalgrains.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">GST Registration identification *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 07CHIP90901A"
                  value={gst}
                  onChange={(e) => setGst(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Physical Address</label>
                <input
                  type="text"
                  placeholder="Bazar Market, Delhi"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                />
              </div>

              {formError && (
                <div className="p-2 bg-rose-955/40 text-rose-305 rounded border border-rose-900/40 text-[11px]">
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div className="p-2 bg-emerald-955/40 text-emerald-305 rounded border border-emerald-900/40 text-[11px]">
                  {formSuccess}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-700 pt-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-slate-700 text-slate-300 hover:bg-slate-650 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-500 rounded font-bold"
                >
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
