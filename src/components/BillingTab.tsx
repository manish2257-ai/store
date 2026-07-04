/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  ShoppingCart,
  User,
  Plus,
  Minus,
  Trash2,
  Percent,
  Search,
  Barcode,
  Ticket,
  Printer,
  FileText,
  Share2,
  CheckCircle,
  X,
  PlusCircle,
  Camera,
  Calendar,
  Filter,
  Receipt,
  TrendingUp,
} from "lucide-react";
import { Product, Customer, Sale } from "../types";
import QRScannerModal from "./QRScannerModal";

interface BillingTabProps {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  currentUser: any;
  token: string;
  onRefreshProducts: () => void;
  onRefreshSales: () => void;
  onRefreshCustomers: () => void;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function BillingTab({
  products,
  customers,
  sales,
  currentUser,
  token,
  onRefreshProducts,
  onRefreshSales,
  onRefreshCustomers,
}: BillingTabProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  
  // Barcode quick insertion
  const [barcodeScanVal, setBarcodeScanVal] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");

  // Camera Barcode Scanner State
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleScanSuccess = (scannedText: string) => {
    if (!scannedText) return;
    const match = products.find((p) => p.barcode === scannedText);
    if (!match) {
      alert(`No product in catalogue matched scanned barcode: ${scannedText}`);
      return;
    }
    
    addToCart(match);
    setSuccessMsg(`Successfully scanned and added: ${match.name}`);
    setTimeout(() => setSuccessMsg(""), 3000);
  };
  
  // POS calculations
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<any>("UPI");
  const [paymentStatus, setPaymentStatus] = useState<any>("Paid");

  // Inline Customer Create
  const [isNewCustOpen, setIsNewCustOpen] = useState(false);
  const [newCustName, setNewCustName] = useState("");
  const [newCustMobile, setNewCustMobile] = useState("");
  const [newCustAddress, setNewCustAddress] = useState("");

  // Invoice output modals
  const [generatedInvoice, setGeneratedInvoice] = useState<any | null>(null);
  const [showInvoicePrint, setShowInvoicePrint] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Billing Database / History states
  const [historySearch, setHistorySearch] = useState("");
  const [historyStatusFilter, setHistoryStatusFilter] = useState("All");
  const [historyMethodFilter, setHistoryMethodFilter] = useState("All");
  const [historySortBy, setHistorySortBy] = useState("date-desc");

  // Barcode Auto Trigger Simulation: e.g. enter key on Barcode input
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeScanVal) return;
    const match = products.find((p) => p.barcode === barcodeScanVal);
    if (!match) {
      alert(`No product template matched barcode: ${barcodeScanVal}`);
      setBarcodeScanVal("");
      return;
    }
    
    addToCart(match);
    setBarcodeScanVal("");
  };

  // Add Product select box trigger
  const handleSelectProductTrigger = (productId: string) => {
    if (!productId) return;
    const match = products.find((p) => p.id === productId);
    if (match) addToCart(match);
    setSelectedProductId(""); // Reset
  };

  const addToCart = (product: Product) => {
    if (product.currentStock <= 0) {
      alert(`${product.name} is currently out of stock in the inventory! Restock requested.`);
      return;
    }

    const existingCartIdx = cart.findIndex((item) => item.product.id === product.id);
    if (existingCartIdx !== -1) {
      const currentQty = cart[existingCartIdx].quantity;
      if (currentQty >= product.currentStock) {
        alert(`Insufficient stock. Maximum available is ${product.currentStock}.`);
        return;
      }
      const updated = [...cart];
      updated[existingCartIdx].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQty = (idx: number, delta: number) => {
    const updated = [...cart];
    const item = updated[idx];
    const nextQty = item.quantity + delta;

    if (nextQty <= 0) {
      updated.splice(idx, 1);
    } else {
      if (nextQty > item.product.currentStock) {
        alert(`Insufficient stock! Cannot exceed available stockpile limit: ${item.product.currentStock}`);
        return;
      }
      item.quantity = nextQty;
    }
    setCart(updated);
  };

  const clearCart = () => setCart([]);

  // Calculations
  const subTotal = cart.reduce((sum, item) => sum + item.product.sellingPrice * item.quantity, 0);
  const gstRate = 0; // GST removed!
  const gstTotal = 0;
  const grandTotal = subTotal - discount;

  // Custom Inline Customer Creation
  const handleCreateCustomerInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName || !newCustMobile) {
      alert("Name and Mobile are core fields.");
      return;
    }
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newCustName,
          mobile: newCustMobile,
          address: newCustAddress || "POS Register",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Customer creation failed.");
      
      onRefreshCustomers();
      setSelectedCustomerId(data.id);
      setIsNewCustOpen(false);
      setNewCustName("");
      setNewCustMobile("");
      setNewCustAddress("");
    } catch (err: any) {
      alert(err.message || "Failed inline customer.");
    }
  };

  // Submit POS Billing Transaction
  const handleCheckoutSubmit = async () => {
    if (cart.length === 0) {
      alert("Billing cart is currently empty.");
      return;
    }

    const itemsPayload = cart.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
      price: item.product.sellingPrice,
    }));

    let customerName = "Walk-In Customer";
    let customerMobile = "";

    if (selectedCustomerId) {
      const matchC = customers.find((c) => c.id === selectedCustomerId);
      if (matchC) {
        customerName = matchC.name;
        customerMobile = matchC.mobile;
      }
    }

    const payload = {
      customerId: selectedCustomerId,
      customerName,
      customerMobile,
      items: itemsPayload,
      discount,
      paymentMethod,
      paymentStatus,
    };

    try {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Sale register checkout failed.");
      }

      setGeneratedInvoice(data);
      onRefreshProducts();
      onRefreshSales();
      onRefreshCustomers();
      setCart([]);
      setDiscount(0);
      setSuccessMsg("Invoice checked out successfully!");
      setShowInvoicePrint(true);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      alert(`Checkout failed: ${err.message}`);
    }
  };

  // Simulate WhatsApp invoice message templates in browser
  const handleWhatsAppSend = () => {
    if (!generatedInvoice) return;
    const textMsg = `*Smart Grocery ERP Sales Receipt*%0AInvoiced to: ${generatedInvoice.customerName}%0ATotal Amount: %e2%82%b9${generatedInvoice.grandTotal.toLocaleString()}%0AStatus: ${generatedInvoice.paymentStatus}%0AIndex Number: ${generatedInvoice.id}%0AThank you for shopping at Smart Wholesale Store!`;
    const shareUrl = `https://wa.me/${generatedInvoice.customerMobile.replace(/[^0-9]/g, "") || "919999999999"}?text=${textMsg}`;
    window.open(shareUrl, "_blank");
  };

  // Trigger default print modal of browser
  const handleBrowserPrint = () => {
    window.print();
  };

  const activeCustomer = customers.find((c) => c.id === selectedCustomerId);

  // Filter and sort for Past Bills History
  const filteredSales = (sales || []).filter((sale) => {
    const matchesSearch =
      sale.id.toLowerCase().includes(historySearch.toLowerCase()) ||
      sale.customerName.toLowerCase().includes(historySearch.toLowerCase()) ||
      (sale.customerMobile && sale.customerMobile.includes(historySearch));
    
    const matchesStatus =
      historyStatusFilter === "All" || sale.paymentStatus === historyStatusFilter;
      
    const matchesMethod =
      historyMethodFilter === "All" || sale.paymentMethod === historyMethodFilter;

    return matchesSearch && matchesStatus && matchesMethod;
  });

  const sortedSales = [...filteredSales].sort((a, b) => {
    if (historySortBy === "date-desc") {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    } else if (historySortBy === "date-asc") {
      return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    } else if (historySortBy === "total-desc") {
      return b.grandTotal - a.grandTotal;
    } else if (historySortBy === "total-asc") {
      return a.grandTotal - b.grandTotal;
    }
    return 0;
  });

  // KPI Calculations for the entire transaction registry
  const salesCount = (sales || []).length;
  const totalRevenue = (sales || []).reduce((acc, sale) => acc + sale.grandTotal, 0);
  const totalDiscounts = (sales || []).reduce((acc, sale) => acc + sale.discount, 0);
  const totalOutstanding = (sales || []).reduce((acc, sale) => {
    if (sale.paymentStatus === "Unpaid") return acc + sale.grandTotal;
    if (sale.paymentStatus === "Partial") return acc + (sale.grandTotal * 0.5); // assume 50% partial
    return acc;
  }, 0);

  return (
    <div className="space-y-8">
      {/* POS REGISTER WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT COLUMN: Cart Management workspace */}
      <div className="lg:col-span-8 space-y-4">
        {/* Dynamic product inputs select + Barcodes */}
        <div className="bg-slate-800/90 p-4 rounded-xl border border-slate-700/60 shadow flex flex-col sm:flex-row gap-4 items-center">
          
          {/* Barcode Form scanner */}
          <form onSubmit={handleBarcodeSubmit} className="relative w-full sm:w-[255px] shrink-0 flex items-center">
            <Barcode className="absolute left-3 top-2.5 h-4 w-4 text-emerald-400" />
            <input
              type="text"
              placeholder="Barcode Scan Trigger..."
              value={barcodeScanVal}
              onChange={(e) => setBarcodeScanVal(e.target.value)}
              className="pl-9 pr-8 py-1.5 w-full bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 font-mono text-xs"
            />
            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              className="absolute right-2.5 p-0.5 text-slate-400 hover:text-emerald-400 rounded transition cursor-pointer"
              title="Add item with camera scanner"
            >
              <Camera className="h-4 w-4" />
            </button>
            <button type="submit" className="hidden">Enter</button>
          </form>

          {/* Catalog select dropdown */}
          <div className="relative w-full">
            <select
              value={selectedProductId}
              onChange={(e) => handleSelectProductTrigger(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 pl-3 pr-8 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 appearance-none outline-none"
            >
              <option value="">-- Add item from Wholesale Catalogue list --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id} disabled={p.currentStock === 0}>
                  {p.name} {p.currentStock === 0 ? "(Empty)" : `(Stock: ${p.currentStock} ${p.unitType})`} — ₹{p.sellingPrice}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* POS Cart List */}
        <div className="bg-slate-800/80 rounded-xl border border-slate-700/60 shadow overflow-hidden flex flex-col min-h-[380px]">
          <div className="p-3 bg-slate-850/80 border-b border-slate-700 flex justify-between items-center shrink-0">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <ShoppingCart className="h-4 w-4 text-emerald-400" /> Register Cart ({cart.length} unique items)
            </span>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[10px] text-rose-455 text-rose-400 hover:text-rose-300 font-semibold cursor-pointer border border-rose-900/30 px-2 py-0.5 rounded bg-rose-950/20"
              >
                Clear All
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto max-h-[320px] p-2 divide-y divide-slate-700/40 divide-dashed">
            {cart.map((item, idx) => (
              <div key={item.product.id} className="py-2.5 flex items-center justify-between text-xs">
                <div className="min-w-0 pr-4">
                  <span className="font-extrabold text-slate-100 max-w-[200px] sm:max-w-md block truncate">
                    {item.product.name}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Unit: {item.product.unitType} • Price: ₹{item.product.sellingPrice} • Stock:{" "}
                    {item.product.currentStock}
                  </span>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {/* Quantity selectors */}
                  <div className="flex bg-slate-900 border border-slate-700 items-center rounded overflow-hidden">
                    <button
                      onClick={() => updateQty(idx, -1)}
                      className="p-1 px-2 hover:bg-slate-800 text-slate-300"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-2.5 font-bold font-mono text-slate-100">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQty(idx, 1)}
                      className="p-1 px-2 hover:bg-slate-800 text-slate-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Price */}
                  <span className="text-sm font-bold text-slate-205 text-slate-200 font-mono w-[60px] text-right">
                    ₹{(item.product.sellingPrice * item.quantity).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}

            {cart.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500 py-20 space-y-2">
                <span className="text-4xl">🛒</span>
                <p className="text-xs">Register Cart is currently empty.</p>
                <p className="text-[10px] text-slate-600 max-w-xs leading-normal">
                  Use the product catalogue dropdown or fire up scanner triggers above to insert grocery stockpile quantities.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Customer Details, Discounts, Tax calculations & Payments */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-slate-800/90 p-4 rounded-xl border border-slate-700/60 shadow space-y-4">
          
          {/* Customer Selection block */}
          <div className="space-y-1.5 border-b border-slate-700/60 pb-3">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-400 font-semibold uppercase flex items-center gap-1">
                <User className="h-3.5 w-3.5" /> Customer Details
              </label>
              <button
                onClick={() => setIsNewCustOpen(true)}
                className="text-[10px] text-emerald-450 text-emerald-455 text-emerald-400 font-bold flex items-center gap-0.5"
              >
                <PlusCircle className="h-3 w-3" /> Create New
              </button>
            </div>

            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded text-xs text-slate-200 p-2 focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">-- Generic Walk-in Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.mobile})
                </option>
              ))}
            </select>

            {activeCustomer && (
              <div className="flex gap-2 text-[10px] bg-slate-900/60 p-2 rounded border border-slate-800 text-slate-400 mt-1">
                <span>Loyalty Points: <b>{activeCustomer.loyaltyPoints}</b></span>
                <span className="text-slate-600">|</span>
                <span>Credit Balance: <b className={activeCustomer.creditBalance > 0 ? "text-rose-450 text-rose-400" : ""}>₹{activeCustomer.creditBalance}</b></span>
              </div>
            )}
          </div>

          {/* Pricing Calculations Sheet */}
          <div className="space-y-2 border-b border-slate-700/60 pb-3 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Retail Basket Total:</span>
              <span>₹{subTotal.toLocaleString()}</span>
            </div>
            
            {/* GST removed */}

            {/* Discount flat value */}
            <div className="flex items-center justify-between gap-4 text-slate-400">
              <span className="flex items-center gap-0.5">
                <Percent className="h-3.5 w-3.5" /> Discount (Flat ₹):
              </span>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="bg-slate-900 border border-slate-700 text-slate-200 font-bold text-right p-1 rounded w-[80px] text-xs focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-between text-base font-bold text-emerald-450 text-emerald-400 border-t border-slate-700/50 pt-2 mt-2">
              <span>Grand Net Total:</span>
              <span>₹{grandTotal.toLocaleString()}</span>
            </div>
          </div>

          {/* Payment Method controls */}
          <div className="space-y-2 text-xs">
            <h4 className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Payment Setup</h4>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 mb-1">Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 rounded text-slate-200 p-1.5 focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="UPI">UPI (QR / PhonePe / GPay)</option>
                  <option value="Cash">Hard Cash</option>
                  <option value="Card">Debit/Credit Card</option>
                  <option value="Credit">Customer Credit</option>
                  <option value="Bank Transfer">Bank RTGS/NEFT</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 rounded text-slate-200 p-1.5 focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Paid">Fully Paid</option>
                  <option value="Unpaid">Unpaid / Bill Credit</option>
                  <option value="Partial">Partial payment</option>
                </select>
              </div>
            </div>
          </div>

          {successMsg && (
            <div className="p-2.5 bg-emerald-950/40 text-emerald-300 rounded border border-emerald-800/30 text-xs">
              {successMsg}
            </div>
          )}

          <button
            onClick={handleCheckoutSubmit}
            disabled={cart.length === 0}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer border border-emerald-500/10 shadow shadow-emerald-950"
          >
            Check Out & Issue Invoice
          </button>
        </div>
      </div>

      {/* BILLING HISTORY & TRANSACTION INVOICES DATABASE */}
      <div className="bg-slate-800/90 rounded-xl border border-slate-700/60 shadow p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50 pb-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Receipt className="h-5 w-5 text-emerald-400" />
              <span>Billing History & Invoice Database</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Lookup and audit transactions, monitor cash drawer channels, and reprint bills for clients.
            </p>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-2 font-mono bg-slate-900/60 px-3 py-1 rounded-lg border border-slate-750">
            <span>Register: <b>{currentUser?.name || "Cashier"}</b></span>
            <span className="text-slate-600">|</span>
            <span>Role: <span className="text-emerald-400 font-bold">{currentUser?.role || "Staff"}</span></span>
          </div>
        </div>

        {/* Transaction Summary Dashboard widgets */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-755 border-slate-700 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">Total Bills Issued</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-slate-200">{salesCount}</span>
              <span className="text-[10px] text-emerald-400 font-medium font-mono">Invoices</span>
            </div>
          </div>

          <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-755 border-slate-700 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">Net Billing Revenue</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-emerald-400">₹{totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              <span className="text-[10px] text-slate-500 font-light">Gross Sales</span>
            </div>
          </div>

          <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-755 border-slate-700 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">Discounts Offered</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-indigo-400">₹{totalDiscounts.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              <span className="text-[10px] text-slate-500 font-light font-mono">Wholesale</span>
            </div>
          </div>

          <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-755 border-slate-700 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">Wholesale Credit Due</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-amber-400">₹{totalOutstanding.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              <span className="text-[10px] text-slate-500 font-light">Unpaid/Partial</span>
            </div>
          </div>
        </div>

        {/* Database searching filter criteria */}
        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-750/40 flex flex-col lg:flex-row gap-4 items-center justify-between text-xs">
          
          {/* Searching string inputs */}
          <div className="relative w-full lg:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ID, Customer name or Mobile..."
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              className="pl-9 pr-4 py-2 w-full bg-slate-800 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 text-xs"
            />
          </div>

          {/* Filtering dropdowns workspace */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="flex items-center gap-1.5">
              <span className="text-[10.5px] text-slate-400 uppercase tracking-wider font-medium flex items-center gap-1 whitespace-nowrap">
                <Filter className="h-3 w-3 text-slate-400" /> Status:
              </span>
              <select
                value={historyStatusFilter}
                onChange={(e) => setHistoryStatusFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg text-slate-300 py-1 px-2 text-xs focus:ring-1 focus:ring-emerald-500"
              >
                <option value="All">All Invoices</option>
                <option value="Paid">Fully Paid</option>
                <option value="Unpaid">Unpaid / Credit</option>
                <option value="Partial">Partial Payments</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10.5px] text-slate-400 uppercase tracking-wider font-medium flex items-center gap-1">
                Channel:
              </span>
              <select
                value={historyMethodFilter}
                onChange={(e) => setHistoryMethodFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg text-slate-300 py-1 px-2 text-xs focus:ring-1 focus:ring-emerald-500"
              >
                <option value="All">All Channels</option>
                <option value="UPI">UPI Payments</option>
                <option value="Cash">Cash Payments</option>
                <option value="Card">Card Transactions</option>
                <option value="Credit">Wholesale Credit</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10.5px] text-slate-400 uppercase tracking-wider font-medium flex items-center gap-1">
                Sort:
              </span>
              <select
                value={historySortBy}
                onChange={(e) => setHistorySortBy(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg text-slate-300 py-1 px-2 text-xs focus:ring-1 focus:ring-emerald-500 font-medium"
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="total-desc">Total: High to Low</option>
                <option value="total-asc">Total: Low to High</option>
              </select>
            </div>

            {(historySearch || historyStatusFilter !== "All" || historyMethodFilter !== "All" || historySortBy !== "date-desc") && (
              <button
                onClick={() => {
                  setHistorySearch("");
                  setHistoryStatusFilter("All");
                  setHistoryMethodFilter("All");
                  setHistorySortBy("date-desc");
                }}
                className="text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer border border-slate-700/60 px-2 py-1 rounded bg-slate-800"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Database record list view */}
        <div className="overflow-x-auto rounded-xl border border-slate-700/50">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-slate-900/80 text-[10px] text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-700">
              <tr>
                <th className="px-4 py-3">Invoice Id</th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Customer Details</th>
                <th className="px-2 py-3 text-center">Qty Bought</th>
                <th className="px-4 py-3">Payment Info</th>
                <th className="px-4 py-3 text-right">Invoice Total</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {sortedSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-450 text-slate-400">
                    <p className="font-semibold text-xs text-slate-300 mb-1">No transaction records found matching criteria</p>
                    <p className="text-[10px] text-slate-500">Add products to cart and complete checkout to submit a new bill.</p>
                  </td>
                </tr>
              ) : (
                sortedSales.map((sale) => {
                  const itemQuantityTotal = sale.items.reduce((sum, i) => sum + i.quantity, 0);
                  const isPaid = sale.paymentStatus === "Paid";
                  const isPartial = sale.paymentStatus === "Partial";

                  return (
                    <tr key={sale.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="px-4 py-3.5 font-mono text-emerald-400 font-bold whitespace-nowrap">
                        {sale.id}
                      </td>
                      <td className="px-4 py-3.5 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3 w-3 text-slate-550 text-slate-500" />
                          {new Date(sale.timestamp).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-200">{sale.customerName}</div>
                        {sale.customerMobile && (
                          <div className="text-[10px] text-slate-500 font-mono">{sale.customerMobile}</div>
                        )}
                      </td>
                      <td className="px-2 py-3.5 text-center font-mono text-[11px] text-slate-300 whitespace-nowrap">
                        {itemQuantityTotal} items
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1.5 items-center">
                          {/* Method pill */}
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold border font-mono uppercase tracking-wider text-slate-300 bg-slate-900/80 border-slate-700">
                            {sale.paymentMethod}
                          </span>
                          
                          {/* Status pill */}
                          <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold border font-mono uppercase tracking-wider ${
                            isPaid
                              ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/30"
                              : isPartial
                              ? "bg-amber-950/40 text-amber-400 border-amber-900/30"
                              : "bg-rose-950/40 text-rose-400 border-rose-900/30"
                          }`}>
                            {sale.paymentStatus}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-slate-100 whitespace-nowrap">
                        ₹{sale.grandTotal.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => {
                              setGeneratedInvoice(sale);
                              setShowInvoicePrint(true);
                            }}
                            className="p-1 px-2.5 bg-slate-700/85 hover:bg-emerald-600 text-[10px] text-slate-200 hover:text-white rounded border border-slate-650 hover:border-emerald-500 font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm whitespace-nowrap"
                            title="Re-open Invoice panel and Print standard copies"
                          >
                            <Printer className="h-3 w-3" />
                            <span>View / Reprint</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inline Customer creation dialog */}
      {isNewCustOpen && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl max-w-sm w-full overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
              <h3 className="text-sm font-bold text-slate-200">Create Wholesale Customer</h3>
              <button onClick={() => setIsNewCustOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomerInline} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Full Customer/Supermarket Name *</label>
                <input
                  type="text"
                  required
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                  placeholder="e.g. Metro Foodies Retail"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Mobile Number *</label>
                <input
                  type="text"
                  required
                  value={newCustMobile}
                  onChange={(e) => setNewCustMobile(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 font-mono"
                  placeholder="e.g. +91 94567 11223"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Full Address</label>
                <input
                  type="text"
                  value={newCustAddress}
                  onChange={(e) => setNewCustAddress(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                  placeholder="e.g. Sector 120, Noida"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-700 pt-3">
                <button
                  type="button"
                  onClick={() => setIsNewCustOpen(false)}
                  className="px-4 py-2 bg-slate-700 text-slate-300 hover:bg-slate-650 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-555 hover:bg-emerald-500 rounded font-bold"
                >
                  Save Customer Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Output print container */}
      {showInvoicePrint && generatedInvoice && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-55 z-50 overflow-y-auto">
          <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl max-w-md w-full overflow-hidden p-5 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-700 pb-2">
              <span className="text-emerald-450 text-emerald-400 font-bold flex items-center gap-1.5 text-sm">
                <CheckCircle className="h-5 w-5" /> Invoiced Successfully!
              </span>
              <button
                onClick={() => setShowInvoicePrint(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Print Invoiced template */}
            <div id="print-area" className="bg-white p-5 rounded-lg text-slate-800 font-sans shadow space-y-4 text-xs leading-normal">
              
              {/* Header */}
              <div className="text-center border-b border-slate-300 pb-3">
                <h3 className="text-base font-extrabold tracking-tight uppercase">SMART GROCERY ERP</h3>
                <p className="text-[10px] text-slate-500">Khari Baoli Bazaar wholesale register | GSTIN: 07AASG5509K1Z4</p>
                <p className="text-[10px] text-slate-500 font-medium">Ph: +91 99999 00000</p>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 gap-2 text-[10px] border-b border-slate-300 pb-2 bg-slate-100 p-2.5 rounded">
                <div>
                  <p className="text-slate-500">Invoice Id:</p>
                  <p className="font-bold text-slate-900">{generatedInvoice.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500">Date & Time:</p>
                  <p className="font-bold text-slate-900">{new Date(generatedInvoice.timestamp).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-500">Client:</p>
                  <p className="font-bold text-slate-950">{generatedInvoice.customerName}</p>
                  <p className="text-slate-500">{generatedInvoice.customerMobile}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500">Operator:</p>
                  <p className="font-bold text-slate-950">{generatedInvoice.userName}</p>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-1.5 scroll-py-8">
                <div className="grid grid-cols-12 font-bold text-slate-800 border-b border-slate-300 pb-1 uppercase text-[9px]">
                  <div className="col-span-6">Grocery Product</div>
                  <div className="col-span-2 text-center">Qty</div>
                  <div className="col-span-2 text-right">Price</div>
                  <div className="col-span-2 text-right">Subtotal</div>
                </div>

                {generatedInvoice.items.map((item: any, id: number) => (
                  <div key={id} className="grid grid-cols-12 text-[10px] text-slate-700 py-1 border-b border-slate-100">
                    <div className="col-span-6 font-medium">{item.productName}</div>
                    <div className="col-span-2 text-center font-mono">{item.quantity}</div>
                    <div className="col-span-2 text-right font-mono">₹{item.price}</div>
                    <div className="col-span-2 text-right font-mono font-bold">₹{item.subTotal.toLocaleString()}</div>
                  </div>
                ))}
              </div>

              {/* Total Summary */}
              <div className="space-y-1 border-t border-slate-300 pt-2 font-mono text-right text-[10px] flex flex-col items-end">
                <p className="text-slate-600">Subtotal: <b>₹{generatedInvoice.subTotal.toLocaleString()}</b></p>
                {generatedInvoice.gstTotal > 0 && (
                  <p className="text-slate-600">Gross GST: <b>₹{generatedInvoice.gstTotal.toLocaleString(undefined, { maximumFractionDigits: 1 })}</b></p>
                )}
                <p className="text-slate-600">Discount: <b>- ₹{generatedInvoice.discount}</b></p>
                <p className="text-sm font-extrabold text-slate-950 border-t border-slate-200 pt-1 mt-1">
                  GRAND TOTAL: ₹{generatedInvoice.grandTotal.toLocaleString()}
                </p>
              </div>

              {/* Footer specs */}
              <div className="text-center text-[9px] text-slate-500 border-t border-slate-250 pt-2 border-dashed">
                <p className="font-semibold text-slate-800">Payment Status: {generatedInvoice.paymentStatus.toUpperCase()} ({generatedInvoice.paymentMethod})</p>
                <p className="mt-1 font-light">Thank you for your business! Items supplied cannot be returned.</p>
              </div>

            </div>

            {/* Interactive actions for A4 Print simulated operations */}
            <div className="flex gap-2.5">
              <button
                onClick={handleBrowserPrint}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-4 w-4" /> Print Receipt
              </button>

              <button
                onClick={handleWhatsAppSend}
                className="flex-1 py-2 bg-emerald-605 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Share2 className="h-4 w-4" /> WhatsApp Invoice
              </button>
            </div>

            <button
              onClick={() => {
                setShowInvoicePrint(false);
              }}
              className="w-full py-1.5 bg-slate-700 hover:bg-slate-650 text-slate-300 rounded font-semibold text-xs"
            >
              Done, Close Register
            </button>
          </div>
        </div>
      )}

      {/* Camera QR and Barcode quick-billing scanner */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
        title="Quick Scan Grocery Item"
      />
    </div>
  </div>
  );
}
