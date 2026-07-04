/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  FileText,
  User,
  Plus,
  Minus,
  Trash2,
  Calendar,
  Layers,
  Archive,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { Product, Supplier } from "../types";

interface PurchasesTabProps {
  products: Product[];
  suppliers: Supplier[];
  currentUser: any;
  token: string;
  onRefreshProducts: () => void;
  onRefreshPurchases: () => void;
  onRefreshSuppliers: () => void;
}

interface PurchaseCartItem {
  productId: string;
  quantity: number;
  rate: number;
}

export default function PurchasesTab({
  products,
  suppliers,
  currentUser,
  token,
  onRefreshProducts,
  onRefreshPurchases,
  onRefreshSuppliers,
}: PurchasesTabProps) {
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [purchaseCart, setPurchaseCart] = useState<PurchaseCartItem[]>([]);
  const [paymentStatus, setPaymentStatus] = useState<any>("Paid");

  // Inline product insertion
  const [insertProductId, setInsertProductId] = useState("");
  const [insertQty, setInsertQty] = useState(50);
  const [insertRate, setInsertRate] = useState(0);

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const handleAddProductToPO = () => {
    if (!insertProductId) return;
    const prod = products.find((p) => p.id === insertProductId);
    if (!prod) return;

    const rateToUse = insertRate > 0 ? insertRate : prod.purchasePrice;

    const existingIdx = purchaseCart.findIndex((x) => x.productId === insertProductId);
    if (existingIdx !== -1) {
      const updated = [...purchaseCart];
      updated[existingIdx].quantity += Math.max(1, insertQty);
      setPurchaseCart(updated);
    } else {
      setPurchaseCart([
        ...purchaseCart,
        { productId: insertProductId, quantity: Math.max(1, insertQty), rate: rateToUse },
      ]);
    }

    setInsertProductId("");
    setInsertRate(0);
  };

  const removeCartItem = (idx: number) => {
    const updated = [...purchaseCart];
    updated.splice(idx, 1);
    setPurchaseCart(updated);
  };

  // Submit PO
  const handlePurchaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!selectedSupplierId || !invoiceNumber) {
      setFormError("Supplier and invoice number represent critical fields.");
      return;
    }
    if (purchaseCart.length === 0) {
      setFormError("Supplier Purchase Order cart empty.");
      return;
    }

    const payload = {
      supplierId: selectedSupplierId,
      invoiceNumber,
      items: purchaseCart.map((x) => ({
        productId: x.productId,
        quantity: x.quantity,
        purchaseRate: x.rate,
        gstRate: 5, // default
      })),
      paymentStatus,
    };

    try {
      const response = await fetch("/api/purchases", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Filing purchase order failed.");
      }

      setFormSuccess(`Purchase Order PO filed! Invoice stockpiles increased.`);
      setPurchaseCart([]);
      setInvoiceNumber("");
      setSelectedSupplierId("");
      onRefreshProducts();
      onRefreshPurchases();
      onRefreshSuppliers();
    } catch (err: any) {
      setFormError(err.message || "Failed to process supply purchase.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Input panel formulation: Create Purchase order */}
      <div className="lg:col-span-8 bg-slate-800/80 p-5 rounded-xl border border-slate-700/60 shadow-lg">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-2">
          <FileText className="h-4 w-4 text-emerald-450 text-indigo-400" />
          <h3 className="text-sm font-bold text-slate-100">Establish Supplier Purchase Order</h3>
        </div>

        {currentUser.role !== "Staff" ? (
          <form onSubmit={handlePurchaseSubmit} className="space-y-4 text-xs">
            {/* Vendor Setup Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Select Supplier Vendor *</label>
                <select
                  required
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-slate-200 focus:ring-1 focus:ring-emerald-500 font-medium"
                >
                  <option value="">-- Choose Supplier --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Supplier Raw Invoice No *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GGD-11004"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-slate-200 focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            {/* Inner item insertions card */}
            <div className="border border-slate-700 p-3.5 rounded-lg bg-slate-900/40 space-y-3">
              <span className="text-[10px] text-slate-455 text-slate-400 block font-bold uppercase tracking-wider">
                Add Products to Purchase Invoice
              </span>

              <div className="grid grid-cols-12 gap-2.5 items-end">
                <div className="col-span-12 sm:col-span-6">
                  <label className="block text-slate-400 text-[10px] mb-1 font-semibold">Select Product</label>
                  <select
                    value={insertProductId}
                    onChange={(e) => {
                      setInsertProductId(e.target.value);
                      const prod = products.find((p) => p.id === e.target.value);
                      if (prod) setInsertRate(prod.purchasePrice);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 p-1.5 rounded text-slate-200"
                  >
                    <option value="">-- Choose Catalogue Item --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (SKU: {p.sku})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-6 sm:col-span-2">
                  <label className="block text-slate-400 text-[10px] mb-1 font-semibold">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={insertQty}
                    onChange={(e) => setInsertQty(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 p-1.5 rounded text-slate-200 text-center text-xs font-bold"
                  />
                </div>

                <div className="col-span-6 sm:col-span-2">
                  <label className="block text-slate-400 text-[10px] mb-1">Buy Price (₹)</label>
                  <input
                    type="number"
                    value={insertRate}
                    onChange={(e) => setInsertRate(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 p-1.5 rounded text-slate-200 text-right text-xs"
                    placeholder="Auto rate"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddProductToPO}
                  className="col-span-12 sm:col-span-2 py-1.5 bg-emerald-600 hover:bg-emerald-555 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-colors flex items-center justify-center gap-1 cursor-pointer w-full"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </div>

            {/* PO Purchase Cart lists */}
            <div className="space-y-2 border-t border-slate-700/60 pt-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Purchase Order Cart</span>
              
              <div className="bg-slate-900/80 rounded-lg p-2.5 max-h-[220px] overflow-y-auto space-y-2 divide-y divide-slate-800">
                {purchaseCart.map((item, id) => {
                  const matchP = products.find((p) => p.id === item.productId);
                  return (
                    <div key={id} className="pt-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-200 block truncate max-w-[200px] sm:max-w-md">
                          {matchP ? matchP.name : "Unknown Product"}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Qty: <b>{item.quantity}</b> • Rate: ₹{item.rate}
                        </span>
                      </div>

                      <div className="flex items-center gap-6">
                        <span className="font-mono font-bold text-slate-200">
                          ₹{(item.quantity * item.rate).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeCartItem(id)}
                          className="text-rose-455 text-rose-400 hover:text-rose-300 p-1 hover:bg-slate-800 rounded transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {purchaseCart.length === 0 && (
                  <div className="text-center py-8 text-slate-500">
                    No products added to Purchase Order yet.
                  </div>
                )}
              </div>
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

            {/* Payment Method / Post PO */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-slate-750 pt-4">
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <label className="text-slate-400 shrink-0 font-semibold">Payment Status:</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as any)}
                  className="bg-slate-900 border border-slate-750 rounded text-slate-300 p-1 px-3"
                >
                  <option value="Paid">Fully Paid invoice</option>
                  <option value="Unpaid">Unpaid / Deferred balance</option>
                  <option value="Pending">Pending / Deposit accounts</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={purchaseCart.length === 0}
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-lg transition-colors cursor-pointer text-xs uppercase"
              >
                Post Supplier Receipt
              </button>
            </div>
          </form>
        ) : (
          <div className="p-10 text-center bg-slate-900 rounded-lg text-slate-500 border border-slate-800 leading-normal">
            <p>Restrictive Role access.</p>
            <p className="text-[11px] text-slate-600 mt-1">
              Billing Staff members may not upload supplier logs, generate wholesale inventory acquisitions or modify vendor templates.
            </p>
          </div>
        )}
      </div>

      {/* Right Column details card */}
      <div className="lg:col-span-4 bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 shadow">
        <h4 className="text-[11px] text-slate-400 uppercase tracking-widest font-bold border-b border-slate-700 pb-2 mb-3 flex items-center gap-1">
          <TrendingUp className="h-4 w-4 text-emerald-400" /> Procurement Rules
        </h4>
        <p className="text-[11px] text-slate-350 leading-relaxed mb-3">
          Smart Grocery procurement log allows matching wholesale catalogues with Golden Grains and local refinery channels.
        </p>

        <div className="space-y-2 text-[10px] text-slate-450 text-slate-400">
          <div className="p-2.5 bg-slate-900 rounded border border-slate-750">
            <span className="font-bold text-slate-200 block">Automatic Multiplier</span>
            <span>Submitting procurement increments product current inventory states immediately. Average cost factors computed dynamically.</span>
          </div>

          <div className="p-2.5 bg-slate-900 rounded border border-slate-750">
            <span className="font-bold text-slate-200 block">GST calculations details</span>
            <span>Default 5% food grain GST value added internally in general summaries. Outstanding balances registered under respective suppliers.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
