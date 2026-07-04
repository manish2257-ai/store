/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import {
  FilePieChart,
  TrendingUp,
  AlertTriangle,
  Calendar,
  Percent,
  Download,
  DollarSign,
  Briefcase,
} from "lucide-react";
import { Product, Sale } from "../types";

interface AnalyticsTabProps {
  products: Product[];
  sales: Sale[];
  token: string;
}

export default function AnalyticsTab({ products, sales, token }: AnalyticsTabProps) {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAdvancedReports = async () => {
    try {
      const res = await fetch("/api/reports/advanced", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const parsed = await res.json();
      setData(parsed);
    } catch (err) {
      console.error("Failed fetching advanced analytics reports:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvancedReports();
  }, [products, sales]);

  // Export static CSV functions
  const downloadReport = (type: "Sales" | "Tax" | "Dead") => {
    let headers = "";
    let rows = "";
    let reportName = "";

    if (type === "Sales") {
      headers = "Date,InvoiceID,Customer,SubTotal,GST,Discount,GrandTotal\n";
      rows = sales
        .map(
          (s) =>
            `"${s.timestamp.substring(0, 10)}","${s.id}","${s.customerName}",${s.subTotal},${s.gstTotal},${s.discount},${s.grandTotal}`
        )
        .join("\n");
      reportName = "Sales_Revenue_Audit_Report";
    } else if (type === "Tax") {
      headers = "Date,InvoiceID,GSTIN_Simulation,Collected_Sales_GST_5_Percent(₹)\n";
      rows = sales
        .map((s) => `"${s.timestamp.substring(0, 10)}","${s.id}","07AASG5509K1Z4",${s.gstTotal}`)
        .join("\n");
      reportName = "GST_Tax_Ledger_Accumulations";
    } else {
      headers = "Product_Name,SKU,Current_Stock,Wholesale_Cost_Invested(₹)\n";
      rows = (data?.deadStock || [])
        .map((p: any) => `"${p.name}","${p.sku}",${p.currentStock || 0},${(p.currentStock || 0) * (p.purchasePrice || 0)}`)
        .join("\n");
      reportName = "Dead_Stock_Slow_Inventory_Decay";
    }

    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${reportName}_${new Date().toISOString().substring(0, 10)}.csv`;
    link.click();
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-20 text-xs text-slate-400">
        Composing business intelligence and tax ledger maps... please wait...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Exporter Block */}
      <div className="bg-slate-800/90 p-5 rounded-xl border border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <FilePieChart className="h-4 w-4 text-emerald-450 text-indigo-400" /> Advanced Retail & Tax Ledger Reports
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Compile GST indices, dead inventory decay metrics, and fast-moving sales registries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => downloadReport("Sales")}
            className="px-3 py-1.5 bg-slate-750 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export Sales CSV
          </button>
          
          <button
            onClick={() => downloadReport("Tax")}
            className="px-3 py-1.5 bg-slate-750 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export GST Reports
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left pane: Product Movement lists */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Fast Moving Products */}
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow text-xs">
            <h4 className="text-xs font-bold text-slate-100 mb-3 flex items-center gap-1 border-b border-slate-700 pb-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" /> Fast Moving Products (High Stock Turnover)
            </h4>
            <div className="space-y-2">
              {(data.fastMoving || []).slice(0, 5).map((p: any) => (
                <div key={p.sku} className="p-3 bg-slate-900 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-slate-200 block">{p.name}</span>
                    <span className="text-[10px] text-slate-450 text-slate-455 text-slate-400 font-mono mt-0.5">SKU: {p.sku}</span>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-900">
                      Sold {p.units} units
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-1 font-bold">₹{p.revenue.toLocaleString()} sales</span>
                  </div>
                </div>
              ))}
              {(data.fastMoving || []).length === 0 && (
                <p className="text-slate-500 text-center py-4">No high turnover products detected this week.</p>
              )}
            </div>
          </div>

          {/* Near Expiry Warnings */}
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow text-xs">
            <h4 className="text-xs font-bold text-slate-250 text-slate-200 mb-3 flex items-center gap-1 border-b border-slate-700 pb-2">
              <Calendar className="h-4 w-4 text-amber-500" /> Expiry Exposure Danger Levels (Next 30 Days)
            </h4>
            <div className="space-y-2">
              {(data.nearExpiry || []).map((p: any) => {
                const getAlertClass = (days: number) => {
                  if (days <= 5) return "bg-rose-950/40 text-rose-455 text-rose-400 border border-rose-800/30";
                  return "bg-amber-950/40 text-amber-500 border border-amber-800/20";
                };
                return (
                  <div key={p.sku} className="p-3 bg-slate-900 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-extrabold text-slate-200 block">{p.name}</span>
                      <span className="text-[10px] text-slate-400 font-medium">Expires: {p.expiryDate}</span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${getAlertClass(p.daysRemaining)}`}>
                      {p.daysRemaining} days remaining
                    </span>
                  </div>
                );
              })}
              {(data.nearExpiry || []).length === 0 && (
                <p className="text-emerald-450 text-center py-4">Perfect quality check! No products expiring in the short term.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right pane: Retail financial health metrics / GST ledger worth */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* financial health ledger */}
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow space-y-4 text-xs">
            <h4 className="text-xs font-bold text-slate-100 border-b border-slate-700 pb-2 flex items-center gap-1">
              <Briefcase className="h-4 w-4 text-indigo-400" /> Gross Trade Worth Values
            </h4>

            <div className="p-3 bg-slate-900 rounded border border-slate-750/30 space-y-1">
              <div className="flex justify-between text-slate-400 font-semibold text-[10px] uppercase">
                <span>Total GST Collected (5%):</span>
                <Percent className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <span className="text-lg font-black font-mono text-slate-250 text-slate-200 block">
                ₹{data.gstTaxPaidCollection.toLocaleString()}
              </span>
            </div>

            <div className="p-3 bg-slate-900 rounded border border-slate-755/30 space-y-1">
              <div className="flex justify-between text-slate-400 font-semibold text-[10px] uppercase">
                <span>Value of Good Purchases (Wholesale Cost):</span>
                <DollarSign className="h-3.5 w-3.5 text-emerald-450" />
              </div>
              <span className="text-lg font-bold font-mono text-slate-250 text-slate-200 block">
                ₹{data.totalCostOfGoodsWholesale.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Dead Stock lists */}
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow text-xs">
            <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1 border-b border-slate-700 pb-2 mb-3">
              <AlertTriangle className="h-4 w-4 text-rose-500 animate-pulse" /> Dead Stocks & Slow Decay Inventory
            </h4>
            <div className="space-y-2">
              {(data.deadStock || []).slice(0, 3).map((p: any) => (
                <div key={p.sku} className="p-2.5 bg-slate-900 rounded border border-slate-750">
                  <span className="font-extrabold text-slate-200 block">{p.name}</span>
                  <span className="text-[10px] text-slate-450 text-slate-455 text-slate-400 font-mono">SKU: {p.sku}</span>
                </div>
              ))}
              {(data.deadStock || []).length === 0 && (
                <p className="text-slate-500 text-center py-4">No dead inventory stockpile decay identified this turn.</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
