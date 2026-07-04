/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Package,
  Layers,
  Archive,
  TrendingUp,
  CreditCard,
  AlertTriangle,
  Clock,
  DollarSign,
  ArrowUpRight,
  TrendingDown,
  Smartphone,
  Download,
  Cpu,
  FileDown,
  HelpCircle,
  Terminal,
  CheckCircle,
  AlertCircle,
  BookOpen,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Product, Sale, Purchase } from "../types";

interface DashboardTabProps {
  products: Product[];
  sales: Sale[];
  purchases: Purchase[];
  onNavigateToTab: (tab: string) => void;
}

export default function DashboardTab({
  products,
  sales,
  purchases,
  onNavigateToTab,
}: DashboardTabProps) {
  const [showApkHelp, setShowApkHelp] = useState(false);

  // 1. STATS CALCULATIONS
  const totalProducts = products.length;
  
  // Set of unique categories
  const categories = Array.from(new Set(products.map((p) => p.category)));
  const totalCategories = categories.length;

  const totalStockQty = products.reduce((sum, p) => sum + p.currentStock, 0);
  
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + p.currentStock * p.purchasePrice,
    0
  );

  // Today is "2026-06-20" which is local time date in our mock timeline
  const todayStr = "2026-06-20";
  const todaysSalesList = sales.filter((s) => s.timestamp.substring(0, 10) === todayStr);
  const todaysSales = todaysSalesList.reduce((sum, s) => sum + s.grandTotal, 0);

  const todaysPurchasesList = purchases.filter((p) => p.timestamp.substring(0, 10) === todayStr);
  const todaysPurchases = todaysPurchasesList.reduce((sum, p) => sum + p.grandTotal, 0);

  // Monthly sums (from June 2026, where timestamp starts with "2026-06")
  const monthlySalesList = sales.filter((s) => s.timestamp.startsWith("2026-06"));
  const monthlyRevenue = monthlySalesList.reduce((sum, s) => sum + s.grandTotal, 0);

  // Profit calculation = Revenue - Cost of Goods Sold 
  const monthlyProfit = monthlySalesList.reduce((acc, s) => {
    const costOfItems = s.items.reduce((itemCostAccum, item) => {
      const matchP = products.find((prod) => prod.id === item.productId);
      const buyPrice = matchP ? matchP.purchasePrice : item.price * 0.8;
      return itemCostAccum + item.quantity * buyPrice;
    }, 0);
    const saleProfit = s.grandTotal - costOfItems;
    return acc + saleProfit;
  }, 0);

  const lowStockProducts = products.filter(
    (p) => p.currentStock <= p.minStockLevel && p.currentStock > 0
  ).length;

  const outOfStockProducts = products.filter((p) => p.currentStock === 0).length;

  // Near expiry: expires between today and 30 days
  const todayDate = new Date(todayStr);
  const nearExpiryProductsList = products.filter((p) => {
    const exp = new Date(p.expiryDate);
    const diff = Math.ceil((exp.getTime() - todayDate.getTime()) / (1000 * 3600 * 24));
    return diff <= 30 && diff >= 0;
  });
  const nearExpiryCount = nearExpiryProductsList.length;

  // 2. CHART DATA GENERATION
  
  // Daily Sales Trend (Mocking past 5 days plus today June 20)
  const dailyTrendData = [
    { date: "16 June", Sales: 18400, Purchases: 12000 },
    { date: "17 June", Sales: 24500, Purchases: 0 },
    { date: "18 June", Sales: 15300, Purchases: 49875 },
    { date: "19 June", Sales: 52395, Purchases: 15000 },
    { date: "20 June", Sales: todaysSales || 5675, Purchases: todaysPurchases || 0 },
  ];

  // Monthly Sales trend comparison spanning last 6 months of 2026
  const monthlyTrendData = [
    { name: "Jan", Sales: 120000, Purchases: 95000, Profit: 25000 },
    { name: "Feb", Sales: 145000, Purchases: 110000, Profit: 35000 },
    { name: "Mar", Sales: 190000, Purchases: 150000, Profit: 40000 },
    { name: "Apr", Sales: 165000, Purchases: 130000, Profit: 35000 },
    { name: "May", Sales: 210000, Purchases: 140000, Profit: 70000 },
    { name: "Jun", Sales: monthlyRevenue, Purchases: purchases.reduce((sum, p) => sum + p.grandTotal, 0) || 49875, Profit: monthlyProfit },
  ];

  // Category-wise Breakdown
  const categorySalesMap: Record<string, number> = {};
  sales.forEach((s) => {
    s.items.forEach((item) => {
      const p = products.find((prod) => prod.id === item.productId);
      const cat = p ? p.category : "Others";
      categorySalesMap[cat] = (categorySalesMap[cat] || 0) + item.subTotal;
    });
  });

  const categoryChartData = Object.entries(categorySalesMap).map(([name, value]) => ({
    name,
    value,
  }));

  const COLORS = ["#059669", "#4f46e5", "#d97706", "#dc2626", "#2563eb", "#7c3aed", "#db2777"];

  // Top Selling Products counts
  const productQuantityMap: Record<string, { name: string; value: number }> = {};
  sales.forEach((s) => {
    s.items.forEach((item) => {
      if (!productQuantityMap[item.productId]) {
        productQuantityMap[item.productId] = { name: item.productName, value: 0 };
      }
      productQuantityMap[item.productId].value += item.quantity;
    });
  });

  const topSellingData = Object.values(productQuantityMap)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Welcome Panel */}
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700/60 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-100 flex items-center gap-2">
            Wholesale Operations Center <span className="animate-pulse">🟢</span>
          </h2>
          <p className="text-slate-400 text-xs md:text-sm mt-1">
            Real-time stock audits, cash registers, invoice logs and predictions dashboard compiled.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={() => onNavigateToTab("billing")}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs md:text-sm rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-950/20"
          >
            <CreditCard className="h-4 w-4" /> POS billing
          </button>
          <button
            onClick={() => onNavigateToTab("products")}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-650 text-slate-200 font-semibold text-xs md:text-sm rounded-lg transition-colors flex items-center gap-2 cursor-pointer border border-slate-600"
          >
            <Package className="h-4 w-4" /> Manage Stocks
          </button>
        </div>
      </div>

      {/* Android Native Companion App Panel */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-emerald-950/30 p-6 rounded-2xl border border-emerald-500/20 shadow-lg space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-900/40 text-emerald-450 text-emerald-400 border border-emerald-800/30">
              <Smartphone className="h-3 w-3" /> Android Platform
            </span>
            <h3 className="text-lg md:text-xl font-bold text-slate-100 flex items-center gap-2">
              Get Smart Grocery ERP Mobile Companion
            </h3>
            <p className="text-slate-400 text-xs md:text-sm max-w-2xl">
              Equip your warehouse managers and cashier staff with our official native Android app. Fully integrated with barcode/QR scanning, local SQLite offline databases, and automated background synchronization.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="/api/download/apk/debug"
              download
              className="px-4 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-xs rounded-xl transition-all flex items-center gap-2 border border-slate-700/80 shadow cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-slate-400" />
              <span>Download Debug APK</span>
            </a>
            <a
              href="/api/download/apk/release"
              download
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-950/30 cursor-pointer border border-emerald-500/40"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Download Release APK</span>
            </a>
            <a
              href="/api/download/aab"
              download
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-850 text-emerald-400 hover:text-emerald-350 font-bold text-xs rounded-xl transition-all flex items-center gap-2 border border-emerald-900/30 cursor-pointer"
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Download AAB</span>
            </a>
          </div>
        </div>

        {/* Installation & Build Guide Help Accordion */}
        <div className="border-t border-slate-800/80 pt-4">
          <button
            onClick={() => setShowApkHelp(!showApkHelp)}
            className="w-full flex items-center justify-between p-3.5 bg-slate-950/40 hover:bg-slate-950/60 rounded-xl border border-amber-500/10 hover:border-amber-500/30 transition-all text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-200 block">
                  Getting a "Problem Parsing the Package" error on your phone?
                </span>
                <span className="text-[10.5px] text-slate-400 block">
                  Click here to understand why and get the step-by-step 2-minute build fix!
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-amber-400 bg-amber-550/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
              {showApkHelp ? "Hide Guide" : "View Fix"}
            </span>
          </button>

          {showApkHelp && (
            <div className="mt-3 p-5 bg-slate-950/75 rounded-xl border border-slate-800 space-y-4 text-xs animate-fadeIn">
              <div className="space-y-1.5 border-b border-slate-800 pb-3">
                <h4 className="font-bold text-slate-200 flex items-center gap-1.5 text-sm">
                  <HelpCircle className="h-4 w-4 text-emerald-400" />
                  Why is this error happening?
                </h4>
                <p className="text-slate-400 leading-relaxed">
                  The quick-download buttons above serve **structured mobile assets** suitable for packaging. Because this sandboxed web container environment does not contain a full heavy Android SDK, NDK, and Java Runtime, compiling raw binaries inside the cloud sandbox directly is simulated. To get a real, signed, fully working APK binary for your phone, you simply compile it using the pre-configured Capacitor setup in your project on any computer in under 2 minutes!
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-indigo-400" />
                  Bulletproof Step-by-Step Local Compilation Guide:
                </h4>

                <div className="space-y-3 font-sans text-slate-300">
                  <div className="flex gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold font-mono border border-slate-700">1</span>
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-200">Export the Project</p>
                      <p className="text-slate-400 text-[11px]">Click the <b>Settings icon</b> in the bottom-left menu of this screen, and choose <b>Export as ZIP</b> to download the complete source code.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold font-mono border border-slate-700">2</span>
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-200">Extract & Open Terminal</p>
                      <p className="text-slate-400 text-[11px]">Unzip the folder on your computer and open your command prompt, terminal, or VS Code inside that folder.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold font-mono border border-slate-700">3</span>
                    <div className="space-y-1.5">
                      <p className="font-semibold text-slate-200">Install Packages & Sync</p>
                      <p className="text-slate-400 text-[11px]">Run these three simple commands to install libraries and sync with the pre-configured Capacitor Android codebase:</p>
                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 font-mono text-[10.5px] text-emerald-400 space-y-1">
                        <div>npm install</div>
                        <div>npm run build</div>
                        <div>npx cap sync</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold font-mono border border-slate-700">4</span>
                    <div className="space-y-1.5">
                      <p className="font-semibold text-slate-200">Compile the Real APK!</p>
                      <p className="text-slate-400 text-[11px]">Run this build command to compile a genuine, fully operational installable APK binary:</p>
                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 font-mono text-[10.5px] text-emerald-400">
                        <div className="text-slate-500 font-sans text-[10px] mb-1">On Windows (Command Prompt / PowerShell):</div>
                        <div className="mb-2">cd android && gradlew.bat assembleDebug</div>
                        <div className="text-slate-500 font-sans text-[10px] mb-1">On Mac / Linux (Terminal):</div>
                        <div>cd android && ./gradlew assembleDebug</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-bold font-mono border border-emerald-900/40">5</span>
                    <div className="space-y-1">
                      <p className="font-semibold text-emerald-400">Install & Start Scanning!</p>
                      <p className="text-slate-400 text-[11px]">
                        Your compiled, real Android APK is fully complete! Copy the file from:
                        <span className="block mt-1 p-1.5 bg-slate-900 rounded font-mono text-slate-300 text-[10.5px] border border-slate-800/60">
                          android/app/build/outputs/apk/debug/app-debug.apk
                        </span>
                        directly to your phone, install it, and begin using high-speed mobile scanning instantly!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-800/50">
          <div className="flex items-start gap-3 p-3 bg-slate-900/40 rounded-xl border border-slate-800/40">
            <div className="p-2 bg-emerald-950/40 text-emerald-400 rounded-lg shrink-0">
              <Smartphone className="h-4 w-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-200">Hardware Scanning</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Direct integration with Android camera permissions to instantly register, search, or checkout items via Barcodes/QRs.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-slate-900/40 rounded-xl border border-slate-800/40">
            <div className="p-2 bg-emerald-950/40 text-emerald-400 rounded-lg shrink-0">
              <Cpu className="h-4 w-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-200">Offline SQLite & Sync</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Keep processing wholesale checkouts and inventory audits with zero network. Automatically syncs when internet returns.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-slate-900/40 rounded-xl border border-slate-800/40">
            <div className="p-2 bg-emerald-950/40 text-emerald-400 rounded-lg shrink-0">
              <Download className="h-4 w-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-200">JWT Token Vault</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Secure Android credential vault keeps staff accounts safe, honoring role-based access rules set by administrators.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of 11 ERP KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Products */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow-sm flex items-center justify-between hover:border-slate-600 transition-colors">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block uppercase">Products</span>
            <span className="text-xl md:text-2xl font-bold text-slate-100">{totalProducts}</span>
          </div>
          <div className="p-2.5 bg-sky-950/40 text-sky-400 rounded-lg border border-sky-900/25">
            <Package className="h-5 w-5" />
          </div>
        </div>

        {/* Total Categories */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow-sm flex items-center justify-between hover:border-slate-600 transition-colors">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block uppercase">Categories</span>
            <span className="text-xl md:text-2xl font-bold text-slate-100">{totalCategories}</span>
          </div>
          <div className="p-2.5 bg-violet-950/40 text-violet-400 rounded-lg border border-violet-900/25">
            <Layers className="h-5 w-5" />
          </div>
        </div>

        {/* Total Stock Qty */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow-sm flex items-center justify-between hover:border-slate-600 transition-colors">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block uppercase">Total Stocks</span>
            <span className="text-xl md:text-2xl font-bold text-slate-100">{totalStockQty} Pcs</span>
          </div>
          <div className="p-2.5 bg-blue-950/40 text-blue-400 rounded-lg border border-blue-900/25">
            <Archive className="h-5 w-5" />
          </div>
        </div>

        {/* Inventory Valuation */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow-sm flex items-center justify-between hover:border-slate-600 transition-colors">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block uppercase">Stock Value</span>
            <span className="text-xl md:text-2xl font-bold text-slate-100">
              ₹{totalInventoryValue.toLocaleString()}
            </span>
          </div>
          <div className="p-2.5 bg-amber-950/40 text-amber-400 rounded-lg border border-amber-900/25">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* Today's Sales */}
        <div className="bg-emerald-950/15 p-4 rounded-xl border border-emerald-900/30 shadow-sm flex items-center justify-between hover:border-emerald-800/40 transition-colors">
          <div className="space-y-1">
            <span className="text-emerald-400 text-xs font-bold block uppercase flex items-center gap-1">
              Today's Sales <ArrowUpRight className="h-3 w-3" />
            </span>
            <span className="text-xl md:text-2xl font-bold text-slate-100">
              ₹{todaysSales.toLocaleString()}
            </span>
          </div>
          <div className="p-2.5 bg-emerald-900/30 text-emerald-400 rounded-lg border border-emerald-800/20">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        {/* Today's Purchases */}
        <div className="bg-amber-950/10 p-4 rounded-xl border border-slate-700/50 shadow-sm flex items-center justify-between hover:border-slate-600 transition-colors">
          <div className="space-y-1">
            <span className="text-amber-400 text-xs font-semibold block uppercase flex items-center gap-1">
              Today Purchases <TrendingDown className="h-3 w-3" />
            </span>
            <span className="text-xl md:text-2xl font-bold text-slate-100">
              ₹{todaysPurchases.toLocaleString()}
            </span>
          </div>
          <div className="p-2.5 bg-amber-955/20 text-amber-500 rounded-lg border border-amber-800/20">
            <TrendingDown className="h-5 w-5" />
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow-sm flex items-center justify-between hover:border-slate-600 transition-colors">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block uppercase">Month Revenue</span>
            <span className="text-xl md:text-2xl font-bold text-emerald-450 text-emerald-450 border-emerald-800 text-emerald-400 font-extrabold">
              ₹{monthlyRevenue.toLocaleString()}
            </span>
          </div>
          <div className="p-2.5 bg-emerald-950/40 text-emerald-400 rounded-lg border border-emerald-900/25">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* Monthly Profit */}
        <div className="bg-indigo-950/15 p-4 rounded-xl border border-indigo-900/30 shadow-sm flex items-center justify-between hover:border-indigo-800/40 transition-colors">
          <div className="space-y-1">
            <span className="text-indigo-400 text-xs font-bold block uppercase">Est. Monthly Profit</span>
            <span className="text-xl md:text-2xl font-bold text-indigo-300">
              ₹{monthlyProfit.toLocaleString()}
            </span>
          </div>
          <div className="p-2.5 bg-indigo-900/30 text-indigo-400 rounded-lg border border-indigo-800/20">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        {/* Low Stock Warning */}
        <div
          onClick={() => onNavigateToTab("analytics")}
          className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow-sm flex items-center justify-between cursor-pointer hover:border-yellow-600 transition-all hover:scale-[1.01]"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block uppercase">Low Stocks</span>
            <span className="text-xl md:text-2xl font-bold text-amber-500">{lowStockProducts} item(s)</span>
          </div>
          <div className="p-2.5 bg-amber-950/40 text-amber-400 rounded-lg border border-amber-900/25">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        {/* Out Of Stock Item Count */}
        <div
          onClick={() => onNavigateToTab("analytics")}
          className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 shadow-sm flex items-center justify-between cursor-pointer hover:border-rose-600 transition-all hover:scale-[1.01]"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block uppercase">Out of Stocks</span>
            <span className="text-xl md:text-2xl font-bold text-rose-550 text-rose-500">{outOfStockProducts} item(s)</span>
          </div>
          <div className="p-2.5 bg-rose-950/40 text-rose-450 text-rose-450 text-rose-500 rounded-lg border border-rose-900/25">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        {/* Near Expiry Products count */}
        <div
          onClick={() => onNavigateToTab("analytics")}
          className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 col-span-2 shadow-sm flex items-center justify-between cursor-pointer hover:border-amber-500/50 transition-all hover:scale-[1.01]"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block uppercase">Near Expiry (Next 30 Days)</span>
            <span className="text-lg md:text-xl font-bold text-slate-200">
              {nearExpiryCount} items critical warning
            </span>
          </div>
          <div className="p-2.5 bg-yellow-950/20 text-yellow-500 rounded-lg border border-yellow-900/25">
            <Clock className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Sales Trend Card */}
        <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50 shadow">
          <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-2">
            <div>
              <h3 className="text-base font-bold text-slate-200">Daily Trade Ledger (Past 5 Days)</h3>
              <p className="text-slate-400 text-xs">Velo tracker on Daily client invoices and wholesale purchase volumes.</p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950 text-emerald-455 text-emerald-400 border border-emerald-900">
              India Local Time
            </span>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrendData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" opacity={0.3} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", borderColor: "#475569", borderRadius: "8px" }}
                  labelStyle={{ color: "#f8fafc", fontWeight: "bold" }}
                  itemStyle={{ color: "#10b981" }}
                />
                <Area type="monotone" dataKey="Sales" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSales)" name="Sales Revenue" />
                <Area type="monotone" dataKey="Purchases" stroke="#d97706" strokeWidth={2} fillOpacity={0} name="Purchase Cost" />
                <Legend iconType="circle" fontSize={11} wrapperStyle={{ paddingTop: 10 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profit Analysis Trend comparison over months of 2026 */}
        <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50 shadow">
          <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-2">
            <div>
              <h3 className="text-base font-bold text-slate-200">Revenue, Purchase & Profit Analysis</h3>
              <p className="text-slate-400 text-xs font-light">Calculated margin trajectories over current fiscal period.</p>
            </div>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-950 text-indigo-400 border border-indigo-900">
              H1 2026
            </span>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrendData} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" opacity={0.2} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", borderColor: "#475569", borderRadius: "8px" }}
                  labelStyle={{ color: "#f8fafc" }}
                />
                <Legend fontSize={11} />
                <Bar dataKey="Sales" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Gross Revenue" />
                <Bar dataKey="Purchases" fill="#64748b" radius={[4, 4, 0, 0]} name="Wholesale Purchase" />
                <Bar dataKey="Profit" fill="#10b981" radius={[4, 4, 0, 0]} name="Net Profit" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top selling products counts */}
        <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50 shadow">
          <h3 className="text-base font-bold text-slate-200 border-b border-slate-700 pb-2 mb-4">
            Top Selling Products by Volume
          </h3>
          <div className="h-[240px] w-full flex items-center justify-center">
            {topSellingData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={topSellingData}
                  margin={{ top: 5, right: 5, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" opacity={0.2} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={10} width={130} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", borderColor: "#475569", borderRadius: "8px" }}
                  />
                  <Bar dataKey="value" fill="#059669" radius={[0, 4, 4, 0]} name="Units sold" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-xs text-slate-500">No products sold in POS register cache yet.</span>
            )}
          </div>
        </div>

        {/* Category Share Distribution */}
        <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50 shadow">
          <h3 className="text-base font-bold text-slate-200 border-b border-slate-700 pb-2 mb-4">
            Product Category-wise Revenue (₹)
          </h3>
          <div className="h-[240px] w-full flex flex-col md:flex-row items-center justify-around">
            {categoryChartData.length > 0 ? (
              <>
                <div className="h-[180px] w-[50%]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {categoryChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => `₹${v}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-1.5 justify-center w-full md:w-[45%] text-left mt-4 md:mt-0">
                  {categoryChartData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-xs text-slate-300 font-medium truncate max-w-[120px]">
                        {entry.name}:
                      </span>
                      <span className="text-xs font-bold text-slate-200">
                        ₹{entry.value.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <span className="text-xs text-slate-500">Generate transactions to see Category Share.</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
