/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  FileSpreadsheet,
  Users,
  UserCheck,
  FilePieChart,
  BrainCircuit,
  Bell,
  LogOut,
  Calendar,
  AlertCircle,
} from "lucide-react";

// Components
import AuthScreen from "./components/AuthScreen";
import DashboardTab from "./components/DashboardTab";
import ProductsTab from "./components/ProductsTab";
import InventoryTab from "./components/InventoryTab";
import BillingTab from "./components/BillingTab";
import PurchasesTab from "./components/PurchasesTab";
import SuppliersTab from "./components/SuppliersTab";
import CustomersTab from "./components/CustomersTab";
import AnalyticsTab from "./components/AnalyticsTab";
import InsightsTab from "./components/InsightsTab";
import NotificationCenter from "./components/NotificationCenter";

// Types
import { Product, Supplier, Customer, Sale, Purchase, InventoryLog, NotificationAlert, User } from "./types";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Layout Tab control
  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "products"
    | "inventory"
    | "billing"
    | "purchases"
    | "suppliers"
    | "customers"
    | "analytics"
    | "insights"
    | "notifications"
  >("dashboard");

  // Core Data catalogs
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationAlert[]>([]);

  // Time ticker
  const [currentTime, setCurrentTime] = useState(new Date());

  // Clock updating ticker
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Restore session from localStorage if present
  useEffect(() => {
    const savedUser = localStorage.getItem("erp_user");
    const savedToken = localStorage.getItem("erp_token");
    if (savedUser && savedToken) {
      setCurrentUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
  }, []);

  // Root data loading sequencers
  const loadCoreDatabase = async () => {
    if (!token) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // Make concurrent loads
      const [
        prodsRes,
        supsRes,
        custsRes,
        salesRes,
        purchsRes,
        logsRes,
        alertsRes,
      ] = await Promise.all([
        fetch("/api/products", { headers }),
        fetch("/api/suppliers", { headers }),
        fetch("/api/customers", { headers }),
        fetch("/api/sales", { headers }),
        fetch("/api/purchases", { headers }),
        fetch("/api/inventory/logs", { headers }),
        fetch("/api/alerts", { headers }),
      ]);

      if (prodsRes.ok) setProducts(await prodsRes.json());
      if (supsRes.ok) setSuppliers(await supsRes.json());
      if (custsRes.ok) setCustomers(await custsRes.json());
      if (salesRes.ok) setSales(await salesRes.json());
      if (purchsRes.ok) setPurchases(await purchsRes.json());
      if (logsRes.ok) setInventoryLogs(await logsRes.json());
      if (alertsRes.ok) setNotifications(await alertsRes.json());
    } catch (err) {
      console.error("Core database load error: ", err);
    }
  };

  useEffect(() => {
    if (token) {
      loadCoreDatabase();
    }
  }, [token]);

  const handleLoginSuccess = (userObj: User, jwtToken: string) => {
    setCurrentUser(userObj);
    setToken(jwtToken);
    localStorage.setItem("erp_user", JSON.stringify(userObj));
    localStorage.setItem("erp_token", jwtToken);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem("erp_user");
    localStorage.removeItem("erp_token");
    setActiveTab("dashboard");
  };

  // If no auth tokens, render the gatekeeper Screen
  if (!token || !currentUser) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // Count unreads for bell notification indicators
  const unreadCount = notifications.filter((x) => !x.isRead).length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      
      {/* Top Professional ERP Header Bar */}
      <header className="bg-slate-950 border-b border-indigo-950 px-5 py-4 flex flex-col sm:flex-row items-center justify-between shrink-0 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-emerald-555 from-emerald-500 to-indigo-950 text-white rounded-lg shadow shadow-emerald-950/20">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-white uppercase sm:text-lg">
              Smart Grocery ERP <span className="text-[10px] text-emerald-400 font-bold ml-1 px-1.5 py-0.5 rounded bg-slate-900/80 border border-slate-800">PRO</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-semibold block uppercase">Wholesale Store Stockpile Control hub</p>
          </div>
        </div>

        {/* UTC Live Time & Session metrics */}
        <div className="flex items-center gap-4 text-xs font-medium">
          
          {/* Clock */}
          <div className="bg-slate-900/60 border border-slate-800 px-3 py-1 text-slate-400 rounded-lg hidden md:flex items-center gap-2 font-mono text-[11px]">
            <Calendar className="h-3.5 w-3.5 text-emerald-450 text-emerald-400" />
            <span>{currentTime.toLocaleString()}</span>
          </div>

          {/* User badge */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-1.5 flex items-center gap-2.5 px-3">
            <div className="h-2 w-2 rounded-full bg-emerald-550 bg-emerald-500 animate-pulse" />
            <div className="text-left">
              <span className="font-extrabold text-slate-200 block text-[11px] leading-tight">{currentUser.name}</span>
              <span className="text-[9px] text-indigo-400 font-semibold uppercase">{currentUser.role} Account</span>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-rose-950 rounded-lg text-rose-455 text-rose-400 border border-slate-800 hover:border-rose-900 transition flex items-center gap-1 cursor-pointer"
            title="Secure logoff"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main split-view workspace */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Navigation Sidebar Drawer */}
        <nav className="bg-slate-950/80 w-full md:w-[220px] shrink-0 border-r border-indigo-950 flex flex-col p-3.5 justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-455 text-slate-500 block uppercase font-bold tracking-widest pl-2 mb-2">Primary Modules</span>
            
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "dashboard"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <LayoutDashboard className="h-4.5 w-4.5 shrink-0" />
              <span>Dashboard Core</span>
            </button>

            <button
              onClick={() => setActiveTab("products")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "products"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <Package className="h-4.5 w-4.5 shrink-0" />
              <span>Item Catalogue</span>
            </button>

            <button
              onClick={() => setActiveTab("inventory")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "inventory"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <Boxes className="h-4.5 w-4.5 shrink-0" />
              <span>Stock Control</span>
            </button>

            <button
              onClick={() => setActiveTab("billing")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "billing"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <ShoppingCart className="h-4.5 w-4.5 shrink-0" />
              <span>POS Billing Term</span>
            </button>

            <button
              onClick={() => setActiveTab("purchases")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "purchases"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <FileSpreadsheet className="h-4.5 w-4.5 shrink-0" />
              <span>Procurement PO</span>
            </button>

            <button
              onClick={() => setActiveTab("suppliers")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "suppliers"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <Users className="h-4.5 w-4.5 shrink-0" />
              <span>Supplier Ledger</span>
            </button>

            <button
              onClick={() => setActiveTab("customers")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "customers"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <UserCheck className="h-4.5 w-4.5 shrink-0" />
              <span>Buyer Supermarkets</span>
            </button>

            <span className="text-[10px] text-slate-455 text-slate-500 block uppercase font-bold tracking-widest pl-2 pt-4 mb-2">Diagnostics</span>

            <button
              onClick={() => setActiveTab("analytics")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "analytics"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <FilePieChart className="h-4.5 w-4.5 shrink-0" />
              <span>Tax & Analytics</span>
            </button>

            <button
              onClick={() => setActiveTab("insights")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "insights"
                  ? "bg-slate-800 text-emerald-450 text-emerald-400 font-extrabold"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <BrainCircuit className="h-4.5 w-4.5 shrink-0" />
              <span className="flex items-center gap-1.5">
                Gemini Intelligence
              </span>
            </button>

            <button
              onClick={() => setActiveTab("notifications")}
              className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer font-semibold ${
                activeTab === "notifications"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Bell className="h-4.5 w-4.5 shrink-0" />
                <span>Alert Panels</span>
              </div>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 bg-rose-600 text-white rounded font-mono text-[9px] font-bold">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* Footer trademark license */}
          <div className="hidden md:block pt-4 border-t border-slate-900 text-center">
            <span className="text-[9px] text-slate-600 block">Smart Grocery Ltd © 2026</span>
          </div>
        </nav>

        {/* Scrollable primary display window */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-900/30">
          {activeTab === "dashboard" && (
            <DashboardTab
              products={products}
              sales={sales}
              purchases={purchases}
              onNavigateToTab={(tab: any) => setActiveTab(tab)}
            />
          )}
          {activeTab === "products" && (
            <ProductsTab
              products={products}
              suppliers={suppliers}
              currentUser={currentUser}
              token={token}
              onRefreshProducts={loadCoreDatabase}
            />
          )}
          {activeTab === "inventory" && (
            <InventoryTab
              products={products}
              inventoryLogs={inventoryLogs}
              currentUser={currentUser}
              token={token}
              onRefreshProducts={loadCoreDatabase}
              onRefreshLogs={loadCoreDatabase}
            />
          )}
          {activeTab === "billing" && (
            <BillingTab
              products={products}
              customers={customers}
              sales={sales}
              currentUser={currentUser}
              token={token}
              onRefreshProducts={loadCoreDatabase}
              onRefreshSales={loadCoreDatabase}
              onRefreshCustomers={loadCoreDatabase}
            />
          )}
          {activeTab === "purchases" && (
            <PurchasesTab
              products={products}
              suppliers={suppliers}
              currentUser={currentUser}
              token={token}
              onRefreshProducts={loadCoreDatabase}
              onRefreshPurchases={loadCoreDatabase}
              onRefreshSuppliers={loadCoreDatabase}
            />
          )}
          {activeTab === "suppliers" && (
            <SuppliersTab
              suppliers={suppliers}
              currentUser={currentUser}
              token={token}
              onRefreshSuppliers={loadCoreDatabase}
            />
          )}
          {activeTab === "customers" && (
            <CustomersTab
              customers={customers}
              currentUser={currentUser}
              token={token}
              onRefreshCustomers={loadCoreDatabase}
            />
          )}
          {activeTab === "analytics" && <AnalyticsTab products={products} sales={sales} token={token} />}
          {activeTab === "insights" && <InsightsTab />}
          {activeTab === "notifications" && (
            <NotificationCenter
              notifications={notifications}
              token={token}
              onRefreshNotifications={loadCoreDatabase}
            />
          )}
        </main>
      </div>

    </div>
  );
}
