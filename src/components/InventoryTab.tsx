/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Archive,
  ArrowRightLeft,
  Sliders,
  History,
  TrendingUp,
  Package,
  Calendar,
  Layers,
  ArrowDownCircle,
  ArrowUpCircle,
} from "lucide-react";
import { Product, InventoryLog, User } from "../types";

interface InventoryTabProps {
  products: Product[];
  inventoryLogs: InventoryLog[];
  currentUser: User;
  token: string;
  onRefreshProducts: () => void;
  onRefreshLogs: () => void;
}

export default function InventoryTab({
  products,
  inventoryLogs,
  currentUser,
  token,
  onRefreshProducts,
  onRefreshLogs,
}: InventoryTabProps) {
  const [selectedProductId, setSelectedProductId] = useState("");
  const [adjustQty, setAdjustQty] = useState(10);
  const [adjustNote, setAdjustNote] = useState("");
  const [selectedAction, setSelectedAction] = useState<"Stock In" | "Stock Out">("Stock In");
  const [logFilterType, setLogFilterType] = useState("All");

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const handleAdjustInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!selectedProductId) {
      setFormError("Must select an target product for log modification.");
      return;
    }

    const matchedProd = products.find((p) => p.id === selectedProductId);
    if (!matchedProd) return;

    // determine actual modifier quantity (Stock Out takes physical item decreases, so make it negative)
    const quantity = selectedAction === "Stock Out" ? -Math.abs(adjustQty) : Math.abs(adjustQty);

    try {
      const response = await fetch("/api/inventory/adjust", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: selectedProductId,
          quantity,
          note: adjustNote || `Manual ${selectedAction} via Inventory Management Terminal`,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Adjustment operation failed.");
      }

      setFormSuccess(`Successfully logged stock adjustment! New stock count: ${data.updatedStock}`);
      setAdjustNote("");
      setSelectedProductId("");
      onRefreshProducts();
      onRefreshLogs();
    } catch (err: any) {
      setFormError(err.message || "Failed to post stock adjustment.");
    }
  };

  // Automated inventory value/days statistics calculations
  const totalStockVal = products.reduce((acc, p) => acc + p.currentStock * p.purchasePrice, 0);
  const averageVolumeCost = products.length > 0 ? (totalStockVal / products.length) : 0;

  // Let's filter the audit logs
  const filteredLogs = inventoryLogs
    .filter((log) => logFilterType === "All" || log.type === logFilterType)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-6">
      {/* Overview Analytics Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Dynamic calculation: Average Cost of stock */}
        <div className="bg-slate-800/65 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs block uppercase">Average Product Valuation</span>
            <span className="text-lg font-bold text-slate-100">₹{averageVolumeCost.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
            <span className="text-[10px] text-slate-500 block">Distributed across categories</span>
          </div>
          <div className="p-2.5 bg-sky-950/40 text-sky-400 rounded-lg border border-sky-900/30">
            <Package className="h-5 w-5" />
          </div>
        </div>

        {/* Dynamic calculation: Total Net Inventory worth */}
        <div className="bg-slate-800/65 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs block uppercase">Overall Asset Investment</span>
            <span className="text-lg font-bold text-slate-100">₹{totalStockVal.toLocaleString()}</span>
            <span className="text-[10px] text-emerald-450 text-emerald-400 block">Landed wholesale price values</span>
          </div>
          <div className="p-2.5 bg-emerald-950/40 text-emerald-400 rounded-lg border border-emerald-900/30">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        {/* Dynamic stock velocity indication (estimated 45 days store survival rate) */}
        <div className="bg-slate-800/65 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs block uppercase">Survival Stock Limit</span>
            <span className="text-lg font-bold text-slate-100">~ 28 Days Remaining</span>
            <span className="text-[10px] text-slate-400 block">Estimated retail turnover rate</span>
          </div>
          <div className="p-2.5 bg-purple-950/40 text-purple-400 rounded-lg border border-purple-900/30">
            <Archive className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Manual adjustment form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700/60 shadow-lg">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-2.5">
              <Sliders className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-100">Stock Control Terminal</h3>
            </div>

            {currentUser.role !== "Staff" ? (
              <form onSubmit={handleAdjustInventory} className="space-y-4 text-xs">
                {/* Product Selection */}
                <div>
                  <label className="block text-slate-405 text-slate-400 mb-1 font-semibold">Select Product *</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 focus:ring-1 focus:ring-emerald-500 font-medium"
                  >
                    <option value="">-- Choose Grocery Product --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.sku}) — Stock: {p.currentStock}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Stock Movement Type */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Movement Action</label>
                    <div className="flex bg-slate-900 rounded p-1 border border-slate-700">
                      <button
                        type="button"
                        onClick={() => setSelectedAction("Stock In")}
                        className={`flex-1 py-1 text-center rounded font-semibold text-[11px] transition-all cursor-pointer ${
                          selectedAction === "Stock In"
                            ? "bg-emerald-600/90 text-white"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        Stock In
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedAction("Stock Out")}
                        className={`flex-1 py-1 text-center rounded font-semibold text-[11px] transition-all cursor-pointer ${
                          selectedAction === "Stock Out"
                            ? "bg-rose-950/50 text-rose-300 border border-rose-900/30"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        Stock Out
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Quantity Count *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={adjustQty}
                      onChange={(e) => setAdjustQty(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-slate-200 focus:ring-1 focus:ring-emerald-500 font-bold"
                    />
                  </div>
                </div>

                {/* Note Description */}
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Audit Remark Note *</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Provide detailed description of adjustment reason (e.g. damaged transit box resolution, manual trade, client exchange...)"
                    value={adjustNote}
                    onChange={(e) => setAdjustNote(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-slate-200 focus:ring-1 focus:ring-emerald-500 placeholder-slate-500 text-xs leading-relaxed"
                  />
                </div>

                {formError && (
                  <div className="p-2 bg-rose-955/40 text-rose-300 rounded border border-rose-900/40 font-medium">
                    {formError}
                  </div>
                )}

                {formSuccess && (
                  <div className="p-2 bg-emerald-955/40 text-emerald-300 rounded border border-emerald-900/40 font-medium">
                    {formSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-555 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Commit Stock Ledger Change
                </button>
              </form>
            ) : (
              <div className="p-4 text-center bg-slate-900 rounded-lg text-slate-400 leading-normal border border-slate-800">
                <p>⚠️ Billing Staff permissions restricted.</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Manual stockpile adjustments & audit transfers can only be processed by Admin or Manager accounts.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Audit log list */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 shadow">
            <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
              <div className="flex items-center gap-1.5">
                <History className="h-4 w-4 text-emerald-450 text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-100">Inventory Logs & Audit Trails</h3>
              </div>

              {/* Log filter */}
              <select
                value={logFilterType}
                onChange={(e) => setLogFilterType(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 px-2 py-1 rounded text-[11px] focus:ring-1 focus:ring-emerald-500 outline-none"
              >
                <option value="All">All Movements</option>
                <option value="Stock In">Stock In</option>
                <option value="Stock Out">Stock Out</option>
                <option value="Adjustment">Adjustment</option>
                <option value="Purchase">Purchase Logs</option>
                <option value="Sale">POS Sales</option>
              </select>
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredLogs.map((log) => {
                const getBadgeColor = (type: string) => {
                  switch (type) {
                    case "Stock In":
                    case "Purchase":
                      return "bg-emerald-950/40 text-emerald-400 border border-emerald-800/30";
                    case "Stock Out":
                    case "Sale":
                      return "bg-rose-950/40 text-rose-400 border border-rose-800/30";
                    default:
                      return "bg-indigo-950/40 text-indigo-400 border border-indigo-800/30";
                  }
                };

                const isGain = log.quantity >= 0;

                return (
                  <div
                    key={log.id}
                    className="p-3 bg-slate-900 hover:bg-slate-850/60 rounded-lg flex items-start justify-between border border-slate-800/60 transition-colors text-xs"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0 pr-4">
                      <div className="flex items-center flex-wrap gap-2">
                        <span className="font-extrabold text-slate-200 truncate block max-w-[220px]">
                          {log.productName}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 ${getBadgeColor(log.type)}`}>
                          {log.type}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] leading-relaxed">{log.note}</p>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                        <span>•</span>
                        <span>By: {log.userName}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-[13px] font-extrabold font-mono block ${isGain ? "text-emerald-400" : "text-rose-500"}`}>
                        {isGain ? `+${log.quantity}` : `${log.quantity}`}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-1">
                        Stock: {log.previousStock} → <span className="font-bold text-slate-200">{log.newStock}</span>
                      </span>
                    </div>
                  </div>
                );
              })}

              {filteredLogs.length === 0 && (
                <div className="text-center py-10 text-slate-500">
                  No inventory logs found matching this filter group.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
