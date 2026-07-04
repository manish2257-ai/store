/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  FileSpreadsheet,
  Download,
  Upload,
  Barcode,
  X,
  AlertCircle,
  TrendingDown,
  Camera,
} from "lucide-react";
import { Product, Supplier, User } from "../types";
import QRScannerModal from "./QRScannerModal";

interface ProductsTabProps {
  products: Product[];
  suppliers: Supplier[];
  currentUser: User;
  token: string;
  onRefreshProducts: () => void;
}

export default function ProductsTab({
  products,
  suppliers,
  currentUser,
  token,
  onRefreshProducts,
}: ProductsTabProps) {
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [barcodeQuery, setBarcodeQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Camera QR/Barcode Scanner state
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerTarget, setScannerTarget] = useState<"filter" | "form">("filter");

  const handleScanSuccess = (scannedText: string) => {
    if (scannerTarget === "filter") {
      setBarcodeQuery(scannedText);
    } else if (scannerTarget === "form") {
      setFormBarcode(scannedText);
    }
  };

  // Form modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formBarcode, setFormBarcode] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formBrand, setFormBrand] = useState("");
  const [formUnit, setFormUnit] = useState<any>("box");
  const [formPurchasePrice, setFormPurchasePrice] = useState(0);
  const [formSellingPrice, setFormSellingPrice] = useState(0);
  const [formWholesalePrice, setFormWholesalePrice] = useState(0);
  const [formMinStock, setFormMinStock] = useState(10);
  const [formReorderQty, setFormReorderQty] = useState(50);
  const [formExpiry, setFormExpiry] = useState("2027-12-31");
  const [formImage, setFormImage] = useState("📦");
  const [formSupplierId, setFormSupplierId] = useState("");

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Bulk state
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkInputText, setBulkInputText] = useState("");
  const [bulkStatus, setBulkStatus] = useState("");

  const categoriesSet = Array.from(new Set(products.map((p) => p.category)));

  // Setup form with preset values for quick testing
  const resetForm = (prod: Product | null = null) => {
    setFormError("");
    setFormSuccess("");
    if (prod) {
      setFormName(prod.name);
      setFormBarcode(prod.barcode);
      setFormCategory(prod.category);
      setFormBrand(prod.brand);
      setFormUnit(prod.unitType);
      setFormPurchasePrice(prod.purchasePrice);
      setFormSellingPrice(prod.sellingPrice);
      setFormWholesalePrice(prod.wholesalePrice);
      setFormMinStock(prod.minStockLevel);
      setFormReorderQty(prod.reorderQuantity);
      setFormExpiry(prod.expiryDate);
      setFormImage(prod.image);
      setFormSupplierId(prod.supplierId);
    } else {
      setFormName("");
      setFormBarcode(`890${Math.floor(1000000000 + Math.random() * 9000000000)}`);
      setFormCategory(categoriesSet[0] || "Grains & Rice");
      setFormBrand("");
      setFormUnit("box");
      setFormPurchasePrice(100);
      setFormSellingPrice(150);
      setFormWholesalePrice(135);
      setFormMinStock(20);
      setFormReorderQty(100);
      setFormExpiry("2027-12-31");
      setFormImage("📦");
      setFormSupplierId(suppliers[0]?.id || "");
    }
  };

  const handleOpenAdd = () => {
    resetForm(null);
    setIsAddOpen(true);
  };

  const handleOpenEdit = (prod: Product) => {
    resetForm(prod);
    setEditingProduct(prod);
  };

  // Submit Product Add/Edit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!formName || !formBrand || !formSupplierId) {
      setFormError("All required fields must be supplied.");
      return;
    }

    const currentSupplier = suppliers.find((s) => s.id === formSupplierId);
    const supplierName = currentSupplier ? currentSupplier.name : "Golden Grains Distributors";

    const payload = {
      name: formName,
      barcode: formBarcode,
      category: formCategory,
      brand: formBrand,
      unitType: formUnit,
      purchasePrice: Number(formPurchasePrice),
      sellingPrice: Number(formSellingPrice),
      wholesalePrice: Number(formWholesalePrice),
      minStockLevel: Number(formMinStock),
      reorderQuantity: Number(formReorderQty),
      expiryDate: formExpiry,
      image: formImage,
      supplierId: formSupplierId,
      supplierName,
    };

    try {
      let response;
      if (editingProduct) {
        response = await fetch(`/api/products/${editingProduct.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      } else {
        response = await fetch("/api/products", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Form operation failed.");
      }

      setFormSuccess(editingProduct ? "Product details aligned correctly!" : "Product successfully registered!");
      onRefreshProducts();
      setTimeout(() => {
        setIsAddOpen(false);
        setEditingProduct(null);
      }, 1000);
    } catch (err: any) {
      setFormError(err.message || "Something went wrong during product registration.");
    }
  };

  // Delete Product
  const handleDeleteProduct = async (pId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this product?")) return;
    try {
      const res = await fetch(`/api/products/${pId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to remove product template.");
      onRefreshProducts();
    } catch (err: any) {
      alert(err.message || "Failed to remove item.");
    }
  };

  // Bulk Simulated Import
  const handleBulkImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkStatus("");
    try {
      let listImports: any[] = [];
      // Try to parse JSON first
      try {
        const parsed = JSON.parse(bulkInputText);
        listImports = Array.isArray(parsed) ? parsed : [parsed];
      } catch (jsonErr) {
        // Fallback to simple comma-separated or tab-separated manual CSV-like format
        // schema: Name,Category,Brand,Unit,BuyPrice,SellPrice,Expiry
        const lines = bulkInputText.split("\n").filter((l) => l.trim().length > 0);
        if (lines.length === 0) {
          throw new Error("Specified text field is empty or syntax error.");
        }
        
        listImports = lines.map((line) => {
          const parts = line.split(",").map((p) => p.trim());
          return {
            name: parts[0] || "Imported Grain Pack",
            category: parts[1] || "Grains & Rice",
            brand: parts[2] || "Tata Select",
            unitType: parts[3] || "pcs",
            purchasePrice: Number(parts[4] || 150),
            sellingPrice: Number(parts[5] || 200),
            wholesalePrice: Number(parts[5] || 185) * 0.9,
            currentStock: Number(parts[6] || 25),
            minStockLevel: 10,
            reorderQuantity: 60,
            expiryDate: parts[7] || "2027-12-31"
          };
        });
      }

      const res = await fetch("/api/products/bulk-import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: listImports }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Bulk load API failed.");
      }

      setBulkStatus(`Successfully imported ${data.products ? data.products.length : listImports.length} items to database catalogue.`);
      setBulkInputText("");
      onRefreshProducts();
      setTimeout(() => setIsBulkOpen(false), 2000);
    } catch (err: any) {
      setBulkStatus(`Failed: ${err.message}`);
    }
  };

  // Dynamic exports as CSV
  const handleBulkExport = () => {
    const headers = "Name,SKU,Barcode,Category,Brand,UnitType,PurchasePrice,SellingPrice,WholesalePrice,Stock,ExpiryDate,SupplierName\n";
    const bodyRows = products
      .map(
        (p) =>
          `"${p.name}","${p.sku}","${p.barcode}","${p.category}","${p.brand}","${p.unitType}",${p.purchasePrice},${p.sellingPrice},${p.wholesalePrice},${p.currentStock},"${p.expiryDate}","${p.supplierName}"`
      )
      .join("\n");
    const blob = new Blob([headers + bodyRows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `smart_grocery_catalogue_${new Date().toISOString().substring(0, 10)}.csv`;
    link.click();
  };

  // Filter & Search product collection
  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === "All" || p.category === selectedCategory;
    const matchBarcode = !barcodeQuery || p.barcode.includes(barcodeQuery);
    
    const query = searchQuery.toLowerCase();
    const matchGeneral =
      !searchQuery ||
      p.name.toLowerCase().includes(query) ||
      p.sku.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query);

    return matchCat && matchBarcode && matchGeneral;
  });

  return (
    <div className="space-y-6">
      {/* Search Actions Bar */}
      <div className="bg-slate-800/90 p-4 rounded-xl border border-slate-700/60 flex flex-col md:flex-row gap-3 items-center justify-between shadow-sm">
        <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
          {/* General Search Input */}
          <div className="relative shrink-0 w-full sm:w-[220px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Name, SKU, Brand..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 w-full bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 text-xs"
            />
          </div>

          {/* Barcode Lookup Input */}
          <div className="relative shrink-0 w-full sm:w-[190px] flex items-center">
            <Barcode className="absolute left-3 top-2.5 h-4 w-4 text-emerald-400" />
            <input
              type="text"
              placeholder="Scan/Type Barcode..."
              value={barcodeQuery}
              onChange={(e) => setBarcodeQuery(e.target.value)}
              className="pl-9 pr-8 py-1.5 w-full bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                setScannerTarget("filter");
                setIsScannerOpen(true);
              }}
              className="absolute right-2.5 text-slate-400 hover:text-emerald-400 rounded transition p-0.5 cursor-pointer"
              title="Scan barcode with camera"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Category Filter */}
          <div className="relative shrink-0 w-full sm:w-[150px]">
            <Filter className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-9 pr-3 py-1.5 w-full bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:ring-1 focus:ring-emerald-500 text-xs appearance-none"
            >
              <option value="All">All Categories</option>
              {categoriesSet.map((catString) => (
                <option key={catString} value={catString}>
                  {catString}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 w-full md:w-auto justify-end">
          {currentUser.role !== "Staff" && (
            <button
              onClick={handleOpenAdd}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-555 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Product
            </button>
          )}

          {currentUser.role !== "Staff" && (
            <button
              onClick={() => setIsBulkOpen(true)}
              className="px-3.5 py-1.5 bg-slate-750 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="h-4 w-4 text-emerald-400" /> Bulk Import
            </button>
          )}

          <button
            onClick={handleBulkExport}
            className="px-3.5 py-1.5 bg-slate-750 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="h-4 w-4 text-indigo-400" /> Export CSV
          </button>
        </div>
      </div>

      {/* Products Catalog Table Grid */}
      <div className="bg-slate-800/80 rounded-xl border border-slate-700/60 shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-850 border-b border-slate-700 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-3.5 pl-4">Product Info</th>
                <th className="p-3.5">SKU & Barcode</th>
                <th className="p-3.5">Category & Brand</th>
                <th className="p-3.5 text-center">Current Stock</th>
                <th className="p-3.5 text-right">Wholesale Price (₹)</th>
                <th className="p-3.5 text-right">Selling Price (₹)</th>
                <th className="p-3.5">Expiry Date</th>
                <th className="p-3.5 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/40 text-slate-350">
              {filteredProducts.map((p) => {
                const isOutOfStock = p.currentStock === 0;
                const isLowStock = p.currentStock <= p.minStockLevel && p.currentStock > 0;
                
                return (
                  <tr key={p.id} className="hover:bg-slate-750/30 transition-colors">
                    <td className="p-3.5 pl-4 flex items-center gap-2.5">
                      <span className="text-2xl" role="img" aria-label={p.name}>
                        {p.image || "📦"}
                      </span>
                      <div>
                        <span className="font-bold text-slate-100 block max-w-[200px] truncate">
                          {p.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          Supplier: {p.supplierName}
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className="font-mono text-slate-400 block">{p.sku}</span>
                      <span className="text-[10px] text-emerald-450 text-emerald-400 font-semibold block flex items-center gap-0.5 mt-0.5">
                        <Barcode className="h-3 w-3 inline" /> {p.barcode}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-900 border border-slate-700/50 text-slate-300">
                        {p.category}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-1">{p.brand}</span>
                    </td>
                    <td className="p-3.5 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-bold ${
                          isOutOfStock
                            ? "bg-rose-950/40 text-rose-450 text-rose-400 border border-rose-800/30 font-extrabold"
                            : isLowStock
                            ? "bg-amber-950/40 text-amber-500 border border-amber-800/20"
                            : "bg-slate-900 text-slate-300 border border-slate-700/40"
                        }`}
                      >
                        {p.currentStock} {p.unitType}
                      </span>
                      {isOutOfStock && (
                        <span className="text-[9px] text-rose-500 block font-bold mt-1 uppercase">Empty</span>
                      )}
                      {isLowStock && (
                        <span className="text-[9px] text-amber-500 block font-semibold mt-1">Reorder</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right font-bold text-slate-200">
                      ₹{p.wholesalePrice.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-bold text-emerald-450 text-emerald-400">
                      ₹{p.sellingPrice.toLocaleString()}
                    </td>
                    <td className="p-3.5">
                      <span className="font-medium text-slate-400">{p.expiryDate}</span>
                    </td>
                    <td className="p-3.5 pr-4 text-right">
                      <div className="flex gap-2 justify-end">
                        {currentUser.role !== "Staff" ? (
                          <>
                            <button
                              onClick={() => handleOpenEdit(p)}
                              className="p-1 px-1.5 hover:bg-slate-700 rounded text-sky-400 border border-slate-700 transition"
                              title="Edit item"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            {currentUser.role === "Admin" && (
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-1 px-1.5 hover:bg-rose-950 hover:text-rose-400 rounded text-rose-400 border border-slate-700 hover:border-rose-900 transition"
                                title="Delete product permanently"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="text-[10px] text-slate-500">Staff view only</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    No products matched search query criteria or scan barcodes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {(isAddOpen || editingProduct) && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-55 z-50 overflow-y-auto">
          <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl max-w-lg w-full overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-2">
              <h3 className="text-base font-bold text-slate-200">
                {editingProduct ? `Edit Product: ${editingProduct.name}` : "Add New Wholesale Product"}
              </h3>
              <button
                onClick={() => {
                  setIsAddOpen(false);
                  setEditingProduct(null);
                }}
                className="text-slate-400 hover:text-slate-200 shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3.5">
                <div className="col-span-2">
                  <label className="block text-slate-400 mb-1 font-semibold">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500"
                    placeholder="e.g. Premium White Sugars 25kg"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Barcode Identifier *</label>
                  <div className="relative flex items-center w-full">
                    <input
                      type="text"
                      required
                      value={formBarcode}
                      onChange={(e) => setFormBarcode(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded p-2 pr-9 text-slate-200 font-mono text-xs focus:ring-1 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setScannerTarget("form");
                        setIsScannerOpen(true);
                      }}
                      className="absolute right-2.5 p-1 text-slate-450 hover:text-emerald-400 rounded transition cursor-pointer"
                      title="Scan package barcode with camera"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Brand Label *</label>
                  <input
                    type="text"
                    required
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500"
                    placeholder="e.g. Madhur"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-250 text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Grains & Rice">Grains & Rice</option>
                    <option value="Spices & Oils">Spices & Oils</option>
                    <option value="Sugar & Sweeteners">Sugar & Sweeteners</option>
                    <option value="Beverages & Teas">Beverages & Teas</option>
                    <option value="Dairy & Eggs">Dairy & Eggs</option>
                    <option value="Packaged Foods">Packaged Foods</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Unit Type *</label>
                  <select
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-250 text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="box">Box (Wholesale)</option>
                    <option value="pcs">Pieces (Individual)</option>
                    <option value="kg">kilogram (kg)</option>
                    <option value="ltr">litres (ltr)</option>
                  </select>
                </div>

                <div className="border border-slate-700/60 p-2.5 rounded bg-slate-900/45 space-y-1">
                  <label className="block text-[10px] text-slate-400 font-bold">Purchase Rate (₹) *</label>
                  <input
                    type="number"
                    value={formPurchasePrice}
                    onChange={(e) => setFormPurchasePrice(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1 text-slate-200 font-bold focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="border border-slate-700/60 p-2.5 rounded bg-slate-900/45 space-y-1">
                  <label className="block text-[10px] text-slate-400 font-bold">Retail Rate (₹) *</label>
                  <input
                    type="number"
                    value={formSellingPrice}
                    onChange={(e) => setFormSellingPrice(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1 text-slate-200 font-bold focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="border border-slate-700/60 p-2.5 rounded bg-slate-900/45 space-y-1">
                  <label className="block text-[10px] text-slate-400 font-bold">Wholesale Rate (₹) *</label>
                  <input
                    type="number"
                    value={formWholesalePrice}
                    onChange={(e) => setFormWholesalePrice(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1 text-slate-200 font-bold focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="border border-slate-700/60 p-2.5 rounded bg-slate-900/45 space-y-1">
                  <label className="block text-[10px] text-slate-400 font-bold">Min Stock Limit *</label>
                  <input
                    type="number"
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1 text-slate-200 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={formExpiry}
                    onChange={(e) => setFormExpiry(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Supplier Account *</label>
                  <select
                    value={formSupplierId}
                    onChange={(e) => setFormSupplierId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Product Visual Icon</label>
                  <select
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="🍚">🍚 Rice Bowl</option>
                    <option value="🍬">🍬 Sugar Candy</option>
                    <option value="🍾">🍾 Oil Can</option>
                    <option value="🌾">🌾 Grain sheaf</option>
                    <option value="🥫">🥫 Canned Tomato</option>
                    <option value="🍵">🍵 Tea Cup</option>
                    <option value="🌱">🌱 Organic spices</option>
                    <option value="🥭">🥭 Fruit Mango</option>
                    <option value="📦">📦 Standard Box</option>
                  </select>
                </div>
              </div>

              {formError && (
                <div className="p-2.5 rounded bg-rose-950/40 text-rose-300 border border-rose-800/20">
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div className="p-2.5 rounded bg-emerald-950/40 text-emerald-300 border border-emerald-800/20">
                  {formSuccess}
                </div>
              )}

              <div className="flex gap-2 justify-end border-t border-slate-700 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddOpen(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 bg-slate-700 text-slate-300 hover:bg-slate-650 rounded hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold"
                >
                  Save Product Specs
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Simulation Modal */}
      {isBulkOpen && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl max-w-lg w-full overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-2">
              <h3 className="text-base font-bold text-slate-200">
                Bulk Catalogue Excel/JSON Importer
              </h3>
              <button onClick={() => setIsBulkOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBulkImportSubmit} className="space-y-3.5 text-xs">
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Paste a series of products as <b>JSON array</b> or <b>CSV string</b> below:
              </p>
              
              <div className="border border-slate-700 rounded p-2 bg-slate-900 font-mono text-[10px] text-slate-400 space-y-1">
                <span className="text-slate-350 block font-semibold uppercase text-[9px] text-emerald-400">CSV Paste format (No headers):</span>
                <span>Name, Category, Brand, Unit, PurchasePrice, SellingPrice, Stock, Expiry Date</span>
                <span className="block italic text-slate-500">e.g. Red Lentils Masoor, Grains & Rice, Tata Tea, bag, 120, 160, 45, 2028-01-01</span>
              </div>

              <textarea
                required
                rows={6}
                value={bulkInputText}
                onChange={(e) => setBulkInputText(e.target.value)}
                placeholder="Paste item arrays here..."
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 font-mono text-xs focus:ring-1 focus:ring-emerald-500"
              />

              {bulkStatus && (
                <div className="p-2 bg-emerald-950/40 text-emerald-400 rounded text-[11px] border border-emerald-900">
                  {bulkStatus}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-700 pt-3">
                <button
                  type="button"
                  onClick={() => setIsBulkOpen(false)}
                  className="px-4 py-2 bg-slate-700 text-slate-300 hover:bg-slate-650 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-500 rounded font-bold"
                >
                  Execute Parser Load
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Universal barcode/QR scan modal */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
        title={scannerTarget === "filter" ? "Scan Barcode to Filter" : "Register Product Barcode"}
      />
    </div>
  );
}
