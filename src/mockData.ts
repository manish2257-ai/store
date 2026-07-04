/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Supplier, Customer, Sale, Purchase, InventoryLog, NotificationAlert, User, AIInsight } from "./types";

export const initialUsers: User[] = [
  { id: "u-1", name: "Manish Raj", email: "admin@smartgrocery.com", role: "Admin" },
  { id: "u-2", name: "Neha Sharma", email: "manager@smartgrocery.com", role: "Manager" },
  { id: "u-3", name: "Rajesh Kumar", email: "staff@smartgrocery.com", role: "Staff" }
];

export const initialSuppliers: Supplier[] = [
  {
    id: "sup-1",
    name: "Golden Grains Distributors",
    mobile: "+91 98765 43210",
    email: "orders@goldengrains.com",
    gstNumber: "07AAAAA1111A1Z1",
    address: "Wholesale Market, Gate 4, New Delhi",
    outstandingPayment: 150000
  },
  {
    id: "sup-2",
    name: "National Sugar & Sweetener Co.",
    mobile: "+91 99887 76655",
    email: "sales@nationalsugar.com",
    gstNumber: "08BBBBB2222B2Z2",
    address: "Industrial Area Phase 2, Jaipur, Rajasthan",
    outstandingPayment: 45000
  },
  {
    id: "sup-3",
    name: "Pure Spices & Oils Ltd",
    mobile: "+91 91234 56789",
    email: "contact@purespices.com",
    gstNumber: "27CCCCC3333C3Z3",
    address: "Khari Baoli spice bazaar, Old Delhi",
    outstandingPayment: 0
  },
  {
    id: "sup-4",
    name: "Nectar Beverages & Tea",
    mobile: "+91 95555 44444",
    email: "wholesale@nectarbeverages.com",
    gstNumber: "19DDDDD4444D4Z4",
    address: "Tea Estate Ring Road, Siliguri, West Bengal",
    outstandingPayment: 12000
  }
];

export const initialCustomers: Customer[] = [
  {
    id: "cust-1",
    name: "Daily Mart Supermarket",
    mobile: "+91 94444 33333",
    address: "Connaught Place, New Delhi",
    creditBalance: 25000,
    loyaltyPoints: 1250,
    totalOrders: 15
  },
  {
    id: "cust-2",
    name: "Aman Grocers Retail",
    mobile: "+91 93333 22222",
    address: "Sector 15, Gurugram, Haryana",
    creditBalance: 0,
    loyaltyPoints: 540,
    totalOrders: 8
  },
  {
    id: "cust-3",
    name: "Royal Food Plaza",
    mobile: "+91 92222 11111",
    address: "Mall Road, Shimla, Himachal Pradesh",
    creditBalance: 8500,
    loyaltyPoints: 920,
    totalOrders: 12
  },
  {
    id: "cust-4",
    name: "Metro Canteen Services",
    mobile: "+91 91111 00000",
    address: "Dwarka Sector 10, New Delhi",
    creditBalance: 0,
    loyaltyPoints: 210,
    totalOrders: 4
  }
];

export const initialProducts: Product[] = [
  {
    id: "prod-1",
    name: "Premium Basmati Rice (Kila)",
    sku: "SGE-GRA-BAS-001",
    barcode: "8901234560012",
    category: "Grains & Rice",
    brand: "IndiaGate",
    unitType: "box",
    purchasePrice: 950,
    sellingPrice: 1150,
    wholesalePrice: 1100,
    currentStock: 120,
    minStockLevel: 25,
    reorderQuantity: 100,
    expiryDate: "2027-12-15",
    image: "🍚",
    supplierId: "sup-1",
    supplierName: "Golden Grains Distributors"
  },
  {
    id: "prod-2",
    name: "Refined White Sugar S-30",
    sku: "SGE-SUG-REF-002",
    barcode: "8901234560029",
    category: "Sugar & Sweeteners",
    brand: "Madhur",
    unitType: "box",
    purchasePrice: 1750,
    sellingPrice: 2100,
    wholesalePrice: 2000,
    currentStock: 80,
    minStockLevel: 30,
    reorderQuantity: 150,
    expiryDate: "2027-08-30",
    image: "🍬",
    supplierId: "sup-2",
    supplierName: "National Sugar & Sweetener Co."
  },
  {
    id: "prod-3",
    name: "Premium Mustard Oil 5L Can",
    sku: "SGE-OIL-MUS-003",
    barcode: "8901234560036",
    category: "Spices & Oils",
    brand: "Fortune",
    unitType: "box",
    purchasePrice: 680,
    sellingPrice: 850,
    wholesalePrice: 800,
    currentStock: 15, // Low stock!
    minStockLevel: 20,
    reorderQuantity: 50,
    expiryDate: "2026-10-10",
    image: "🍾",
    supplierId: "sup-3",
    supplierName: "Pure Spices & Oils Ltd"
  },
  {
    id: "prod-4",
    name: "Cardamom Whole (Elaichi) 1kg",
    sku: "SGE-SPI-CAR-004",
    barcode: "8901234560043",
    category: "Spices & Oils",
    brand: "Catch",
    unitType: "bag" as any, // fallback
    purchasePrice: 2200,
    sellingPrice: 2800,
    wholesalePrice: 2650,
    currentStock: 45,
    minStockLevel: 10,
    reorderQuantity: 30,
    expiryDate: "2027-04-20",
    image: "🌿",
    supplierId: "sup-3",
    supplierName: "Pure Spices & Oils Ltd"
  },
  {
    id: "prod-5",
    name: "Assam CTC Tea Powder 5kg",
    sku: "SGE-BEV-TEA-005",
    barcode: "8901234560050",
    category: "Beverages & Teas",
    brand: "Tata Tea",
    unitType: "box",
    purchasePrice: 1100,
    sellingPrice: 1400,
    wholesalePrice: 1320,
    currentStock: 5, // Extremely Low Stock!
    minStockLevel: 15,
    reorderQuantity: 40,
    expiryDate: "2026-07-15", // Expiry very soon (Local date is 2026-06-20)
    image: "🍵",
    supplierId: "sup-4",
    supplierName: "Nectar Beverages & Tea"
  },
  {
    id: "prod-6",
    name: "Tomato Ketchup Classic 1kg",
    sku: "SGE-PAC-TOM-006",
    barcode: "8901234560067",
    category: "Packaged Foods",
    brand: "Kissan",
    unitType: "pcs",
    purchasePrice: 90,
    sellingPrice: 130,
    wholesalePrice: 115,
    currentStock: 250,
    minStockLevel: 50,
    reorderQuantity: 100,
    expiryDate: "2026-06-25", // Near expiry (Expires in 5 days)
    image: "🥫",
    supplierId: "sup-4",
    supplierName: "Nectar Beverages & Tea"
  },
  {
    id: "prod-7",
    name: "Whole Wheat Chakki Atta 10kg",
    sku: "SGE-GRA-WHE-007",
    barcode: "8901234560074",
    category: "Grains & Rice",
    brand: "Aashirvaad",
    unitType: "box",
    purchasePrice: 380,
    sellingPrice: 480,
    wholesalePrice: 440,
    currentStock: 0, // Out of Stock!
    minStockLevel: 30,
    reorderQuantity: 150,
    expiryDate: "2026-12-01",
    image: "🌾",
    supplierId: "sup-1",
    supplierName: "Golden Grains Distributors"
  },
  {
    id: "prod-8",
    name: "Alphonso Mango Pulp Canned 850g",
    sku: "SGE-PAC-MAN-008",
    barcode: "8901234560081",
    category: "Packaged Foods",
    brand: "Alphonso",
    unitType: "pcs",
    purchasePrice: 150,
    sellingPrice: 220,
    wholesalePrice: 195,
    currentStock: 8, // Low Stock & Dead Stock detected (no sales)
    minStockLevel: 15,
    reorderQuantity: 30,
    expiryDate: "2026-08-10",
    image: "🥭",
    supplierId: "sup-4",
    supplierName: "Nectar Beverages & Tea"
  }
];

export const initialSales: Sale[] = [
  {
    id: "SGE-INV-2026-001",
    customerId: "cust-1",
    customerName: "Daily Mart Supermarket",
    customerMobile: "+91 94444 33333",
    items: [
      {
        productId: "prod-1",
        productName: "Premium Basmati Rice (Kila)",
        sku: "SGE-GRA-BAS-001",
        quantity: 10,
        price: 1100,
        gstRate: 5,
        gstAmount: 550,
        subTotal: 11000
      },
      {
        productId: "prod-2",
        productName: "Refined White Sugar S-30",
        sku: "SGE-SUG-REF-002",
        quantity: 15,
        price: 2000,
        gstRate: 5,
        gstAmount: 1500,
        subTotal: 30000
      }
    ],
    subTotal: 41000,
    gstTotal: 2050,
    discount: 500,
    grandTotal: 42550,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    timestamp: "2026-06-19T10:30:00Z",
    userId: "u-3",
    userName: "Rajesh Kumar"
  },
  {
    id: "SGE-INV-2026-002",
    customerId: "cust-3",
    customerName: "Royal Food Plaza",
    customerMobile: "+91 92222 11111",
    items: [
      {
        productId: "prod-3",
        productName: "Premium Mustard Oil 5L Can",
        sku: "SGE-OIL-MUS-003",
        quantity: 5,
        price: 800,
        gstRate: 12,
        gstAmount: 480,
        subTotal: 4000
      },
      {
        productId: "prod-4",
        productName: "Cardamom Whole (Elaichi) 1kg",
        sku: "SGE-SPI-CAR-004",
        quantity: 2,
        price: 2650,
        gstRate: 5,
        gstAmount: 265,
        subTotal: 5300
      }
    ],
    subTotal: 9300,
    gstTotal: 745,
    discount: 200,
    grandTotal: 9845,
    paymentMethod: "Credit",
    paymentStatus: "Unpaid",
    timestamp: "2026-06-19T14:15:00Z",
    userId: "u-3",
    userName: "Rajesh Kumar"
  },
  {
    id: "SGE-INV-2026-003",
    customerId: "cust-2",
    customerName: "Aman Grocers Retail",
    customerMobile: "+91 93333 22222",
    items: [
      {
        productId: "prod-1",
        productName: "Premium Basmati Rice (Kila)",
        sku: "SGE-GRA-BAS-001",
        quantity: 5,
        price: 1100,
        gstRate: 5,
        gstAmount: 275,
        subTotal: 5500
      }
    ],
    subTotal: 5500,
    gstTotal: 275,
    discount: 100,
    grandTotal: 5675,
    paymentMethod: "Cash",
    paymentStatus: "Paid",
    timestamp: "2026-06-20T09:45:00Z", // Today!
    userId: "u-3",
    userName: "Rajesh Kumar"
  }
];

export const initialPurchases: Purchase[] = [
  {
    id: "SGE-PO-2026-001",
    supplierId: "sup-1",
    supplierName: "Golden Grains Distributors",
    invoiceNumber: "GGD-78891",
    items: [
      {
        productId: "prod-1",
        productName: "Premium Basmati Rice (Kila)",
        quantity: 50,
        purchaseRate: 950,
        gstRate: 5,
        gstAmount: 2375,
        subTotal: 47500
      }
    ],
    subTotal: 47500,
    gstTotal: 2375,
    grandTotal: 49875,
    paymentStatus: "Paid",
    timestamp: "2026-06-10T11:00:00Z",
    userId: "u-2",
    userName: "Neha Sharma"
  }
];

export const initialInventoryLogs: InventoryLog[] = [
  {
    id: "log-1",
    productId: "prod-1",
    productName: "Premium Basmati Rice (Kila)",
    type: "Purchase",
    quantity: 50,
    previousStock: 80,
    newStock: 130,
    timestamp: "2026-06-10T11:00:00Z",
    referenceId: "SGE-PO-2026-001",
    note: "SGE Purchase Receipt GGD-78891",
    userId: "u-2",
    userName: "Neha Sharma"
  },
  {
    id: "log-2",
    productId: "prod-1",
    productName: "Premium Basmati Rice (Kila)",
    type: "Sale",
    quantity: -10,
    previousStock: 130,
    newStock: 120,
    timestamp: "2026-06-19T10:30:00Z",
    referenceId: "SGE-INV-2026-001",
    note: "POS billing customer Daily Mart Supermarket",
    userId: "u-3",
    userName: "Rajesh Kumar"
  },
  {
    id: "log-3",
    productId: "prod-3",
    productName: "Premium Mustard Oil 5L Can",
    type: "Sale",
    quantity: -5,
    previousStock: 20,
    newStock: 15,
    timestamp: "2026-06-19T14:15:00Z",
    referenceId: "SGE-INV-2026-002",
    note: "POS billing customer Royal Food Plaza",
    userId: "u-3",
    userName: "Rajesh Kumar"
  }
];

export const initialAlerts: NotificationAlert[] = [
  {
    id: "alert-1",
    type: "Low Stock",
    title: "Low Stock Warning: Premium Mustard Oil",
    message: "Fortune Premium Mustard Oil 5L Can is at 15 boxes. Minimum level is 20.",
    timestamp: "2026-06-19T14:15:00Z",
    read: false
  },
  {
    id: "alert-2",
    type: "Out of Stock",
    title: "Stock Alert: Whole Wheat Chakki Atta is empty",
    message: "Whole Wheat Chakki Atta 10kg is out of stock! 30 clients waiting for order.",
    timestamp: "2026-06-20T00:00:00Z",
    read: false
  },
  {
    id: "alert-3",
    type: "Expiry Warning",
    title: "Expiry Alert: Tomato Ketchup Classic 1kg",
    message: "Tomato Ketchup is expiring in 5 days (2026-06-25)! Plan a flash discount of 20%.",
    timestamp: "2026-06-20T00:05:00Z",
    read: false
  }
];

export const initialAIInsights: AIInsight[] = [
  {
    id: "insight-1",
    timestamp: "2026-06-15T09:00:00Z",
    summary: "High volume trends in Rice and Low stock triggers in Cooking oils are driving up capital requests this week. Sugar demand is seasonal with wedding months.",
    urgency: "Medium",
    recommendations: [
      "Order 50 boxes of Fortune Mustard Oil immediately to prevent stockout. Demand has risen 12% week over week.",
      "Clear tomato ketchup stock using a wholesale BOGO (Buy One Get One) promotion for Retail accounts to mitigate expiry risk in 5 days.",
      "Whole Wheat Atta is empty - client queue shows 8 Pending inquiries. Reorder 150 bags immediately from Golden Grains Distributors."
    ],
    productPredictions: [
      {
        productId: "prod-1",
        productName: "Premium Basmati Rice",
        prediction: "High constant demand, current stock adequate for 33 days.",
        daysRemainingStock: 33,
        recommendedReorder: 100
      },
      {
        productId: "prod-3",
        productName: "Premium Mustard Oil 5L",
        prediction: "Velocity increasing. Stock will run out in 6 days if not reordered.",
        daysRemainingStock: 6,
        recommendedReorder: 50
      },
      {
        productId: "prod-5",
        productName: "Assam CTC Tea Powder",
        prediction: "Tea powder stock only has 5 boxes. Will run out in 2 days.",
        daysRemainingStock: 2,
        recommendedReorder: 40
      }
    ]
  }
];
