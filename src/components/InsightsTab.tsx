/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  TrendingUp,
  BrainCircuit,
  Lightbulb,
  AlertOctagon,
  RefreshCw,
  Clock,
  ArrowRightCircle,
  HelpCircle,
} from "lucide-react";
import { AIInsight } from "../types";

export default function InsightsTab() {
  const [activeInsight, setActiveInsight] = useState<AIInsight | null>(null);
  const [insightsHistory, setInsightsHistory] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFetchInsights = async (forceQuery = false) => {
    setLoading(true);
    setError("");
    try {
      // Trigger new smart analyzer calculation
      const res = await fetch("/api/ai/insights", {
        method: "GET",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed loading AI Analysis.");

      setActiveInsight(data);
      
      // Also pull complete history
      const histRes = await fetch("/api/ai/insights/list");
      const histData = await histRes.json();
      setInsightsHistory(histData);
    } catch (err: any) {
      setError(err.message || "Failed to trigger Gemini BI analysis.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchInsights();
  }, []);

  return (
    <div className="space-y-6">
      {/* Dynamic visual billboard */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-800 to-indigo-950 p-6 rounded-2xl border border-emerald-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-xl md:text-2xl font-black text-slate-100 flex items-center gap-2">
            AI Business Intelligence (BI) Insights Engine <Sparkles className="h-5 w-5 text-yellow-450 text-emerald-400 text-yellow-400" />
          </h2>
          <p className="text-slate-350 text-xs md:text-sm leading-relaxed">
            Trigger live neural forecasts using server-operated <b>Gemini 3.5 Flash</b>. This diagnostic tool auto evaluates wholesale inventories velocity trajectories, and advises next weekly reorder metrics.
          </p>
        </div>

        <button
          onClick={() => handleFetchInsights(true)}
          disabled={loading}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-colors shrink-0 shadow-md shadow-emerald-950/20"
        >
          {loading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <BrainCircuit className="h-4 w-4" /> Trigger New Audits
            </>
          )}
        </button>
      </div>

      {loading && !activeInsight ? (
        <div className="bg-slate-800/80 p-10 rounded-xl text-center text-xs text-slate-400 border border-slate-700/50 space-y-3">
          <RefreshCw className="h-6 w-6 animate-spin mx-auto text-emerald-450 text-emerald-400" />
          <p className="font-semibold text-slate-300">Evaluating stock turnover velocities & pipeline constraints...</p>
          <p className="text-[10px] text-slate-500">Querying server-side model weights cleanly via safe SSL proxy channel...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active AI Diagnostic reports */}
          <div className="lg:col-span-8 space-y-6">
            {activeInsight && (
              <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700/60 shadow-lg space-y-6">
                
                {/* Header overview specs */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-700 pb-3 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wide block">Active Neural Forecast</span>
                    <span className="text-[10px] text-slate-450 text-slate-400">Generated: {new Date(activeInsight.timestamp).toLocaleString()}</span>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase ${
                      activeInsight.urgency === "High"
                        ? "bg-rose-950/40 text-rose-455 text-rose-400 border-rose-800/25"
                        : "bg-amber-950/40 text-amber-500 border-amber-800/20"
                    }`}
                  >
                    Action Urgency Index: {activeInsight.urgency}
                  </span>
                </div>

                {/* Dynamic Configuration Banner */}
                {activeInsight.isSimulated && (
                  <div className="p-3.5 bg-amber-950/20 border border-amber-900/40 rounded-xl space-y-2.5 text-xs">
                    <div className="flex items-center gap-2 text-amber-400 font-bold">
                      <BrainCircuit className="h-4.5 w-4.5" />
                      <span>Intelligent Local Heuristics Engaged</span>
                    </div>
                    <p className="text-slate-350 text-[11px] leading-relaxed">
                      We've set up your app's live analysis using dynamic local business logistics heuristics. To activate full-scale neural forecasts with a server-operated <b>Gemini 3.5 Flash</b>, your safe API key can be configured in the **Settings &gt; Secrets** panel in the bottom-left of your project editor.
                    </p>
                    {activeInsight.configError && (
                      <div className="text-[9.5px] p-2 bg-slate-900/65 rounded font-mono text-slate-400 border border-slate-800/80 leading-normal break-words">
                        {activeInsight.configError}
                      </div>
                    )}
                  </div>
                )}

                {/* Summary narrative */}
                <div className="p-4 bg-slate-900 rounded-xl border border-slate-750/30 text-xs">
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <Lightbulb className="h-4.5 w-4.5 text-yellow-450 text-yellow-400" />
                    <span className="font-extrabold text-slate-205 text-slate-200 uppercase tracking-wide text-[10px]">Diagnostics Summary Note</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[13px] font-medium">{activeInsight.summary}</p>
                </div>

                {/* Recommendations */}
                <div className="space-y-3">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black block">Weekly Logistics Recommendations</span>
                  
                  <div className="space-y-2">
                    {activeInsight.recommendations.map((recommendationText, id) => (
                      <div
                        key={id}
                        className="p-3 bg-slate-900 rounded-lg border border-slate-800/60 text-xs flex items-start gap-2.5"
                      >
                        <ArrowRightCircle className="h-4.5 w-4.5 text-emerald-450 text-emerald-455 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="text-slate-250 text-slate-200 leading-relaxed">{recommendationText}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Product depletion curves predictions */}
                <div className="space-y-3">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black block">Product Turnover Depletion Estimations</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeInsight.productPredictions.map((pred, i) => (
                      <div
                        key={i}
                        className="p-3 bg-slate-900 rounded-xl border border-slate-750/40 text-xs flex flex-col justify-between hover:border-slate-700 transition"
                      >
                        <div className="space-y-1">
                          <span className="font-black text-slate-100 block">{pred.productName}</span>
                          <span className="text-[11px] text-slate-400 block leading-normal">{pred.prediction}</span>
                        </div>

                        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] mt-3">
                          <span className="text-slate-500">Days of stockpile remaining:</span>
                          <span
                            className={`font-black font-mono px-2 py-0.5 rounded text-[10px] border ${
                              pred.daysRemainingStock <= 5
                                ? "bg-rose-950/40 text-rose-455 text-rose-400 border-rose-800/25"
                                : "bg-emerald-950/45 text-emerald-400 border-emerald-900"
                            }`}
                          >
                            {pred.daysRemainingStock} days
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* Right history rail */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 shadow">
              <h4 className="text-[10px] text-slate-400 font-bold uppercase tracking-wider pb-2 border-b border-slate-700 mb-3 flex items-center gap-1">
                <Clock className="h-4 w-4 text-emerald-400" /> Historical Diagnostic Runs
              </h4>

              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                {insightsHistory.slice(1).map((hist) => (
                  <div
                    key={hist.id}
                    onClick={() => setActiveInsight(hist)}
                    className="p-2.5 bg-slate-900 hover:bg-slate-850/60 rounded-lg text-[11px] cursor-pointer border border-slate-800 hover:border-slate-700 transition space-y-1"
                  >
                    <span className="text-[10px] text-slate-500 block">
                      {new Date(hist.timestamp).toLocaleDateString()} at {new Date(hist.timestamp).toLocaleTimeString()}
                    </span>
                    <p className="text-slate-300 truncate max-w-[200px] font-medium">{hist.summary}</p>
                    <span className="inline-block text-[9px] font-bold text-slate-450 text-slate-400 uppercase">
                      Urgency: {hist.urgency}
                    </span>
                  </div>
                ))}

                {insightsHistory.length <= 1 && (
                  <p className="text-slate-600 text-center py-4 text-xs">No older diagnostic runs recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
