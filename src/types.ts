/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = "Admin" | "Manager" | "Staff";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  brand: string;
  unitType: "kg" | "g" | "ltr" | "ml" | "pcs" | "box" | "pack";
  purchasePrice: number;
  sellingPrice: number;
  wholesalePrice: number;
  currentStock: number;
  minStockLevel: number;
  reorderQuantity: number;
  expiryDate: string; // YYYY-MM-DD
  image: string;
  supplierId: string;
  supplierName: string;
}

export interface Supplier {
  id: string;
  name: string;
  mobile: string;
  email: string;
  gstNumber: string;
  address: string;
  outstandingPayment: number;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  address: string;
  creditBalance: number;
  loyaltyPoints: number;
  totalOrders: number;
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  type: "Stock In" | "Stock Out" | "Adjustment" | "Transfer" | "Purchase" | "Sale";
  quantity: number;
  previousStock: number;
  newStock: number;
  timestamp: string;
  referenceId: string; // sale invoice/purchase id
  note: string;
  userId: string;
  userName: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  price: number; // wholesale or selling price
  gstRate: number; // default e.g. 18% or 12% or 5%
  gstAmount: number;
  subTotal: number;
}

export interface Sale {
  id: string; // e.g. INV-2026-001
  customerId: string;
  customerName: string;
  customerMobile: string;
  items: SaleItem[];
  subTotal: number;
  gstTotal: number;
  discount: number;
  grandTotal: number;
  paymentMethod: "Cash" | "Card" | "UPI" | "Credit" | "Bank Transfer";
  paymentStatus: "Paid" | "Unpaid" | "Partial";
  timestamp: string;
  userId: string;
  userName: string;
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  purchaseRate: number;
  gstRate: number;
  gstAmount: number;
  subTotal: number;
}

export interface Purchase {
  id: string; // e.g. PO-2026-001
  supplierId: string;
  supplierName: string;
  invoiceNumber: string;
  items: PurchaseItem[];
  subTotal: number;
  gstTotal: number;
  grandTotal: number;
  paymentStatus: "Paid" | "Unpaid" | "Pending";
  timestamp: string;
  userId: string;
  userName: string;
}

export interface AIInsight {
  id: string;
  timestamp: string;
  summary: string;
  urgency: "High" | "Medium" | "Low";
  recommendations: string[];
  productPredictions: {
    productId: string;
    productName: string;
    prediction: string;
    daysRemainingStock: number;
    recommendedReorder: number;
  }[];
  isSimulated?: boolean;
  configError?: string;
}

export interface NotificationAlert {
  id: string;
  type: "Low Stock" | "Out of Stock" | "Expiry Warning" | "High Demand" | "Summary";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}
