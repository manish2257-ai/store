var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);

// src/mockData.ts
var initialUsers = [
  { id: "u-1", name: "Manish Raj", email: "admin@smartgrocery.com", role: "Admin" },
  { id: "u-2", name: "Neha Sharma", email: "manager@smartgrocery.com", role: "Manager" },
  { id: "u-3", name: "Rajesh Kumar", email: "staff@smartgrocery.com", role: "Staff" }
];
var initialSuppliers = [
  {
    id: "sup-1",
    name: "Golden Grains Distributors",
    mobile: "+91 98765 43210",
    email: "orders@goldengrains.com",
    gstNumber: "07AAAAA1111A1Z1",
    address: "Wholesale Market, Gate 4, New Delhi",
    outstandingPayment: 15e4
  },
  {
    id: "sup-2",
    name: "National Sugar & Sweetener Co.",
    mobile: "+91 99887 76655",
    email: "sales@nationalsugar.com",
    gstNumber: "08BBBBB2222B2Z2",
    address: "Industrial Area Phase 2, Jaipur, Rajasthan",
    outstandingPayment: 45e3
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
    outstandingPayment: 12e3
  }
];
var initialCustomers = [
  {
    id: "cust-1",
    name: "Daily Mart Supermarket",
    mobile: "+91 94444 33333",
    address: "Connaught Place, New Delhi",
    creditBalance: 25e3,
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
var initialProducts = [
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
    image: "\u{1F35A}",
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
    wholesalePrice: 2e3,
    currentStock: 80,
    minStockLevel: 30,
    reorderQuantity: 150,
    expiryDate: "2027-08-30",
    image: "\u{1F36C}",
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
    currentStock: 15,
    // Low stock!
    minStockLevel: 20,
    reorderQuantity: 50,
    expiryDate: "2026-10-10",
    image: "\u{1F37E}",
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
    unitType: "bag",
    // fallback
    purchasePrice: 2200,
    sellingPrice: 2800,
    wholesalePrice: 2650,
    currentStock: 45,
    minStockLevel: 10,
    reorderQuantity: 30,
    expiryDate: "2027-04-20",
    image: "\u{1F33F}",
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
    currentStock: 5,
    // Extremely Low Stock!
    minStockLevel: 15,
    reorderQuantity: 40,
    expiryDate: "2026-07-15",
    // Expiry very soon (Local date is 2026-06-20)
    image: "\u{1F375}",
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
    expiryDate: "2026-06-25",
    // Near expiry (Expires in 5 days)
    image: "\u{1F96B}",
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
    currentStock: 0,
    // Out of Stock!
    minStockLevel: 30,
    reorderQuantity: 150,
    expiryDate: "2026-12-01",
    image: "\u{1F33E}",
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
    currentStock: 8,
    // Low Stock & Dead Stock detected (no sales)
    minStockLevel: 15,
    reorderQuantity: 30,
    expiryDate: "2026-08-10",
    image: "\u{1F96D}",
    supplierId: "sup-4",
    supplierName: "Nectar Beverages & Tea"
  }
];
var initialSales = [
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
        subTotal: 11e3
      },
      {
        productId: "prod-2",
        productName: "Refined White Sugar S-30",
        sku: "SGE-SUG-REF-002",
        quantity: 15,
        price: 2e3,
        gstRate: 5,
        gstAmount: 1500,
        subTotal: 3e4
      }
    ],
    subTotal: 41e3,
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
        subTotal: 4e3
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
    timestamp: "2026-06-20T09:45:00Z",
    // Today!
    userId: "u-3",
    userName: "Rajesh Kumar"
  }
];
var initialPurchases = [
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
var initialInventoryLogs = [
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
var initialAlerts = [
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
var initialAIInsights = [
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

// server.ts
import_dotenv.default.config();
var PORT = 3e3;
var DB_FILE_PATH = import_path.default.join(process.cwd(), "erp_database.json");
var dbState;
function loadDatabase() {
  if (import_fs.default.existsSync(DB_FILE_PATH)) {
    try {
      const dataStr = import_fs.default.readFileSync(DB_FILE_PATH, "utf8");
      dbState = JSON.parse(dataStr);
      console.log("Loaded existing local wholesale grocery database.");
    } catch (err) {
      console.error("Error parsing wholesale database, reseeding...", err);
      seedDatabase();
    }
  } else {
    seedDatabase();
  }
}
function seedDatabase() {
  dbState = {
    users: initialUsers,
    suppliers: initialSuppliers,
    customers: initialCustomers,
    products: initialProducts,
    sales: initialSales,
    purchases: initialPurchases,
    inventoryLogs: initialInventoryLogs,
    alerts: initialAlerts,
    aiInsights: initialAIInsights
  };
  saveDatabase();
  console.log("Seeded database with retail & wholesale starter datasets.");
}
function saveDatabase() {
  try {
    import_fs.default.writeFileSync(DB_FILE_PATH, JSON.stringify(dbState, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to write database file:", err);
  }
}
loadDatabase();
var geminiApiKey = process.env.GEMINI_API_KEY;
var ai = null;
if (geminiApiKey && geminiApiKey !== "MY_GEMINI_API_KEY") {
  ai = new import_genai.GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
  console.log("Gemini AI Client initialized successfully for Insights Engine.");
} else {
  console.log("WARNING: GEMINI_API_KEY is not configured. AI Insights will run on fallback simulation.");
}
async function startServer() {
  const app = (0, import_express.default)();
  app.use(import_express.default.json());
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = dbState.users.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ error: "Invalid email address or credentials" });
    }
    const token = `mock-jwt-token-role-${user.role.toLowerCase()}-${user.id}`;
    res.json({ token, user });
  });
  const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized access" });
    if (token.startsWith("mock-jwt-token-role-")) {
      const parts = token.split("-");
      const rolePart = parts[4];
      const userId = parts.slice(5).join("-");
      const user = dbState.users.find((u) => u.id === userId);
      if (user) {
        req.user = user;
        return next();
      }
    }
    return res.status(403).json({ error: "Forbidden role access token" });
  };
  app.get("/api/auth/me", authenticateToken, (req, res) => {
    res.json({ user: req.user });
  });
  app.get("/api/products", (req, res) => {
    res.json(dbState.products);
  });
  app.post("/api/products", authenticateToken, (req, res) => {
    if (req.user.role === "Staff") {
      return res.status(403).json({ error: "Staff members cannot create products" });
    }
    const productData = req.body;
    const categoryPrefix = (productData.category || "GEN").substring(0, 3).toUpperCase();
    const brandPrefix = (productData.brand || "GEN").substring(0, 3).toUpperCase();
    const randNum = Math.floor(100 + Math.random() * 900);
    const sku = `SGE-${categoryPrefix}-${brandPrefix}-${randNum}`;
    const newProduct = {
      id: "prod-" + Date.now(),
      sku,
      currentStock: 0,
      // initially zero, increased via purchase orders or adjustments
      ...productData
    };
    dbState.products.push(newProduct);
    const log = {
      id: "log-" + Date.now(),
      productId: newProduct.id,
      productName: newProduct.name,
      type: "Adjustment",
      quantity: 0,
      previousStock: 0,
      newStock: 0,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      referenceId: "SYS-INIT",
      note: `Product created with SKU: ${sku}`,
      userId: req.user.id,
      userName: req.user.name
    };
    dbState.inventoryLogs.push(log);
    saveDatabase();
    res.status(201).json(newProduct);
  });
  app.put("/api/products/:id", authenticateToken, (req, res) => {
    if (req.user.role === "Staff") {
      return res.status(403).json({ error: "Staff members cannot edit products" });
    }
    const idx = dbState.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Product not found" });
    dbState.products[idx] = {
      ...dbState.products[idx],
      ...req.body
    };
    saveDatabase();
    res.json(dbState.products[idx]);
  });
  app.delete("/api/products/:id", authenticateToken, (req, res) => {
    if (req.user.role !== "Admin") {
      return res.status(403).json({ error: "Only Admins can delete elements" });
    }
    const pId = req.params.id;
    dbState.products = dbState.products.filter((p) => p.id !== pId);
    saveDatabase();
    res.json({ success: true, message: "Product deleted safely." });
  });
  app.post("/api/products/bulk-import", authenticateToken, (req, res) => {
    if (req.user.role === "Staff") {
      return res.status(403).json({ error: "Staff cannot bulk import" });
    }
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: "Items array required" });
    }
    const imported = [];
    items.forEach((item, index) => {
      const categoryPrefix = (item.category || "GEN").substring(0, 3).toUpperCase();
      const brandPrefix = (item.brand || "GEN").substring(0, 3).toUpperCase();
      const sku = item.sku || `SGE-${categoryPrefix}-${brandPrefix}-${Math.floor(100 + Math.random() * 900)}`;
      const newP = {
        id: `prod-bulk-${Date.now()}-${index}`,
        name: item.name || "Unnamed Product",
        sku,
        barcode: item.barcode || `890${Math.floor(1e9 + Math.random() * 9e9)}`,
        category: item.category || "Bulk Import",
        brand: item.brand || "Imported",
        unitType: item.unitType || "pcs",
        purchasePrice: Number(item.purchasePrice || 0),
        sellingPrice: Number(item.sellingPrice || 0),
        wholesalePrice: Number(item.wholesalePrice || 0),
        currentStock: Number(item.currentStock || 0),
        minStockLevel: Number(item.minStockLevel || 10),
        reorderQuantity: Number(item.reorderQuantity || 50),
        expiryDate: item.expiryDate || "2027-12-31",
        image: item.image || "\u{1F4E6}",
        supplierId: item.supplierId || dbState.suppliers[0]?.id || "sup-1",
        supplierName: item.supplierName || dbState.suppliers[0]?.name || "Golden Grains Distributors"
      };
      dbState.products.push(newP);
      imported.push(newP);
    });
    saveDatabase();
    res.json({ success: true, message: `Successfully imported ${imported.length} products.`, products: imported });
  });
  app.get("/api/suppliers", (req, res) => {
    res.json(dbState.suppliers);
  });
  app.post("/api/suppliers", authenticateToken, (req, res) => {
    if (req.user.role === "Staff") return res.status(403).json({ error: "Staff cannot add suppliers" });
    const newSupplier = {
      id: "sup-" + Date.now(),
      outstandingPayment: 0,
      ...req.body
    };
    dbState.suppliers.push(newSupplier);
    saveDatabase();
    res.status(201).json(newSupplier);
  });
  app.put("/api/suppliers/:id", authenticateToken, (req, res) => {
    if (req.user.role === "Staff") return res.status(403).json({ error: "Staff cannot edit suppliers" });
    const idx = dbState.suppliers.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Supplier not found" });
    dbState.suppliers[idx] = { ...dbState.suppliers[idx], ...req.body };
    saveDatabase();
    res.json(dbState.suppliers[idx]);
  });
  app.delete("/api/suppliers/:id", authenticateToken, (req, res) => {
    if (req.user.role !== "Admin") return res.status(403).json({ error: "Only admins can delete elements" });
    dbState.suppliers = dbState.suppliers.filter((s) => s.id !== req.params.id);
    saveDatabase();
    res.json({ success: true });
  });
  app.get("/api/customers", (req, res) => {
    res.json(dbState.customers);
  });
  app.post("/api/customers", authenticateToken, (req, res) => {
    const newCustomer = {
      id: "cust-" + Date.now(),
      creditBalance: 0,
      loyaltyPoints: 0,
      totalOrders: 0,
      ...req.body
    };
    dbState.customers.push(newCustomer);
    saveDatabase();
    res.status(201).json(newCustomer);
  });
  app.put("/api/customers/:id", authenticateToken, (req, res) => {
    const idx = dbState.customers.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Customer not found" });
    dbState.customers[idx] = { ...dbState.customers[idx], ...req.body };
    saveDatabase();
    res.json(dbState.customers[idx]);
  });
  app.delete("/api/customers/:id", authenticateToken, (req, res) => {
    if (req.user.role !== "Admin") return res.status(403).json({ error: "Only Admins can delete elements" });
    dbState.customers = dbState.customers.filter((c) => c.id !== req.params.id);
    saveDatabase();
    res.json({ success: true });
  });
  app.get("/api/inventory/logs", (req, res) => {
    res.json(dbState.inventoryLogs);
  });
  app.post("/api/inventory/adjust", authenticateToken, (req, res) => {
    if (req.user.role === "Staff") return res.status(403).json({ error: "Staff cannot perform manual adjustments" });
    const { productId, type, quantity, note } = req.body;
    const pIdx = dbState.products.findIndex((p) => p.id === productId);
    if (pIdx === -1) return res.status(404).json({ error: "Product not found" });
    const product = dbState.products[pIdx];
    const prevStock = product.currentStock;
    const adjustmentQty = Number(quantity);
    const newStock = prevStock + adjustmentQty;
    if (newStock < 0) {
      return res.status(400).json({ error: "Insufficient stock. Current stock level cannot go below 0." });
    }
    product.currentStock = newStock;
    const log = {
      id: "log-" + Date.now(),
      productId,
      productName: product.name,
      type: adjustmentQty > 0 ? "Stock In" : "Stock Out",
      quantity: adjustmentQty,
      previousStock: prevStock,
      newStock,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      referenceId: "ADJ-" + Math.floor(1e3 + Math.random() * 9e3),
      note: note || "Manual inventory adjustment log",
      userId: req.user.id,
      userName: req.user.name
    };
    dbState.inventoryLogs.push(log);
    checkAndAddProductAlerts(product);
    saveDatabase();
    res.json({ success: true, log, updatedStock: newStock });
  });
  app.get("/api/purchases", (req, res) => {
    res.json(dbState.purchases);
  });
  app.post("/api/purchases", authenticateToken, (req, res) => {
    if (req.user.role === "Staff") {
      return res.status(403).json({ error: "Staff cannot file purchase logs." });
    }
    try {
      const { supplierId, invoiceNumber, items, paymentStatus } = req.body;
      if (!items || !Array.isArray(items)) {
        return res.status(400).json({ error: "Purchase items must be specified as an array." });
      }
      const supplier = dbState.suppliers.find((s) => s.id === supplierId);
      if (!supplier) return res.status(400).json({ error: "Supplier lookup failed." });
      let subTotal = 0;
      let gstTotal = 0;
      const finalItems = items.map((item) => {
        const product = dbState.products.find((p) => p.id === item.productId);
        if (!product) throw new Error(`Product ${item.productId} does not exist`);
        const qty = Number(item.quantity);
        const rate = Number(item.purchaseRate || product.purchasePrice);
        const gstRate = Number(item.gstRate || 18);
        const sub = qty * rate;
        const gst = sub * (gstRate / 100);
        const prevStock = product.currentStock;
        product.currentStock += qty;
        const log = {
          id: "log-" + Date.now() + "-" + Math.random().toString(36).substring(5),
          productId: product.id,
          productName: product.name,
          type: "Purchase",
          quantity: qty,
          previousStock: prevStock,
          newStock: product.currentStock,
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          referenceId: `PO-${invoiceNumber}`,
          note: `Purchased from ${supplier.name}. Ref: ${invoiceNumber}`,
          userId: req.user.id,
          userName: req.user.name
        };
        dbState.inventoryLogs.push(log);
        checkAndAddProductAlerts(product);
        subTotal += sub;
        gstTotal += gst;
        return {
          productId: item.productId,
          productName: product.name,
          quantity: qty,
          purchaseRate: rate,
          gstRate,
          gstAmount: gst,
          subTotal: sub
        };
      });
      const grandTotal = subTotal + gstTotal;
      if (paymentStatus === "Unpaid") {
        supplier.outstandingPayment += grandTotal;
      } else if (paymentStatus === "Pending") {
        supplier.outstandingPayment += grandTotal * 0.5;
      }
      const newPurchase = {
        id: "SGE-PO-" + Date.now().toString().substring(7),
        supplierId,
        supplierName: supplier.name,
        invoiceNumber,
        items: finalItems,
        subTotal,
        gstTotal,
        grandTotal,
        paymentStatus,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        userId: req.user.id,
        userName: req.user.name
      };
      dbState.purchases.push(newPurchase);
      saveDatabase();
      res.status(201).json(newPurchase);
    } catch (err) {
      console.error("Purchases API execution failed:", err);
      res.status(400).json({ error: err.message || "Failed to process the purchase registration." });
    }
  });
  app.get("/api/sales", (req, res) => {
    res.json(dbState.sales);
  });
  app.post("/api/sales", authenticateToken, (req, res) => {
    try {
      const { customerId, customerName, customerMobile, customerAddress, items, discount, paymentMethod, paymentStatus } = req.body;
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Billing cart must contain at least 1 retail product." });
      }
      let activeCustomerId = customerId;
      let activeCustomerName = customerName || "General Customer";
      let activeCustomerMobile = customerMobile || "";
      if (!activeCustomerId && activeCustomerMobile) {
        const existingCust = dbState.customers.find((c) => c.mobile === activeCustomerMobile);
        if (existingCust) {
          activeCustomerId = existingCust.id;
          activeCustomerName = existingCust.name;
        } else {
          const newCust = {
            id: "cust-" + Date.now(),
            name: activeCustomerName,
            mobile: activeCustomerMobile,
            address: customerAddress || "POS Register",
            creditBalance: 0,
            loyaltyPoints: 0,
            totalOrders: 1
          };
          dbState.customers.push(newCust);
          activeCustomerId = newCust.id;
        }
      }
      const customer = dbState.customers.find((c) => c.id === activeCustomerId);
      let subTotal = 0;
      let gstTotal = 0;
      const finalItems = items.map((item) => {
        const product = dbState.products.find((p) => p.id === item.productId);
        if (!product) throw new Error(`Product ${item.productId} matching lookup failed.`);
        const qty = Number(item.quantity);
        if (product.currentStock < qty) {
          throw new Error(`Insufficient stock for "${product.name}"! Available: ${product.currentStock}, to buy: ${qty}`);
        }
        const price = Number(item.price || product.sellingPrice);
        const gstRate = 0;
        const itemSub = price * qty;
        const gstAmt = 0;
        const prevStock = product.currentStock;
        product.currentStock -= qty;
        const log = {
          id: "log-" + Date.now() + "-" + Math.random().toString(36).substring(5),
          productId: product.id,
          productName: product.name,
          type: "Sale",
          quantity: -qty,
          previousStock: prevStock,
          newStock: product.currentStock,
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          referenceId: `INV-${Date.now().toString().substring(8)}`,
          note: `POS Sale to child client. Price: ${price}`,
          userId: req.user.id,
          userName: req.user.name
        };
        dbState.inventoryLogs.push(log);
        checkAndAddProductAlerts(product);
        subTotal += itemSub;
        gstTotal += gstAmt;
        return {
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          quantity: qty,
          price,
          gstRate,
          gstAmount: gstAmt,
          subTotal: itemSub
        };
      });
      const disc = Number(discount || 0);
      const grandTotal = subTotal + gstTotal - disc;
      if (customer) {
        customer.totalOrders += 1;
        customer.loyaltyPoints += Math.floor(grandTotal / 100);
        if (paymentStatus === "Unpaid") {
          customer.creditBalance += grandTotal;
        } else if (paymentStatus === "Partial") {
          customer.creditBalance += grandTotal * 0.5;
        }
      }
      const saleId = "SF-INV-2026-" + Math.floor(1e3 + Math.random() * 9e3);
      const newSale = {
        id: saleId,
        customerId: activeCustomerId || "walkin",
        customerName: activeCustomerName,
        customerMobile: activeCustomerMobile,
        items: finalItems,
        subTotal,
        gstTotal,
        discount: disc,
        grandTotal,
        paymentMethod,
        paymentStatus,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        userId: req.user.id,
        userName: req.user.name
      };
      dbState.sales.push(newSale);
      saveDatabase();
      res.status(201).json(newSale);
    } catch (err) {
      console.error("Sales API execution failed:", err);
      res.status(400).json({ error: err.message || "Failed to process the checkout sale." });
    }
  });
  function checkAndAddProductAlerts(product) {
    dbState.alerts = dbState.alerts.filter(
      (a) => !a.message.includes(product.name) || a.read === true
    );
    if (product.currentStock === 0) {
      dbState.alerts.push({
        id: "alert-" + Date.now(),
        type: "Out of Stock",
        title: `Out of Stock Alert: ${product.name}`,
        message: `${product.name} (${product.sku}) has reached 0 units. Critical reorder ASAP.`,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        read: false
      });
    } else if (product.currentStock <= product.minStockLevel) {
      dbState.alerts.push({
        id: "alert-" + Date.now(),
        type: "Low Stock",
        title: `Low Stock Warning: ${product.name}`,
        message: `${product.name} is running low at ${product.currentStock} units (Limit is ${product.minStockLevel}).`,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        read: false
      });
    }
  }
  app.get("/api/alerts", (req, res) => {
    res.json(dbState.alerts);
  });
  app.post("/api/alerts/read/:id", (req, res) => {
    const alert = dbState.alerts.find((a) => a.id === req.params.id);
    if (alert) {
      alert.read = true;
      saveDatabase();
    }
    res.json({ success: true });
  });
  app.post("/api/alerts/read-all", (req, res) => {
    dbState.alerts.forEach((a) => {
      a.read = true;
    });
    saveDatabase();
    res.json({ success: true });
  });
  app.get("/api/reports/advanced", (req, res) => {
    const productSalesMap = {};
    dbState.products.forEach((p) => {
      productSalesMap[p.id] = { name: p.name, sku: p.sku, units: 0, revenue: 0 };
    });
    dbState.sales.forEach((sale) => {
      sale.items.forEach((item) => {
        if (productSalesMap[item.productId]) {
          productSalesMap[item.productId].units += item.quantity;
          productSalesMap[item.productId].revenue += item.subTotal;
        } else {
          productSalesMap[item.productId] = { name: item.productName, sku: item.sku, units: item.quantity, revenue: item.subTotal };
        }
      });
    });
    const sortedSales = Object.values(productSalesMap).sort((a, b) => b.units - a.units);
    const fastMoving = sortedSales.filter((x) => x.units > 5);
    const slowMoving = sortedSales.filter((x) => x.units > 0 && x.units <= 5);
    const deadStock = dbState.products.filter(
      (p) => !sortedSales.some((s) => s.sku === p.sku && s.units > 0)
    ).map((p) => ({ name: p.name, sku: p.sku, remainingDaysStock: 999 }));
    const today = /* @__PURE__ */ new Date("2026-06-20");
    const nearExpiry = dbState.products.map((p) => {
      const expDate = new Date(p.expiryDate);
      const diffTime = expDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1e3 * 60 * 60 * 24));
      return {
        id: p.id,
        name: p.name,
        sku: p.sku,
        expiryDate: p.expiryDate,
        daysRemaining: diffDays
      };
    }).filter((x) => x.daysRemaining <= 30 && x.daysRemaining >= 0);
    let dailyRevenueSum = 0;
    let businessGstTax = 0;
    let wholesaleCost = 0;
    const todayStr = "2026-06-20";
    dbState.sales.forEach((s) => {
      const isToday = s.timestamp.substring(0, 10) === todayStr;
      if (isToday) {
        dailyRevenueSum += s.grandTotal;
      }
      businessGstTax += s.gstTotal;
      s.items.forEach((item) => {
        const product = dbState.products.find((p) => p.id === item.productId);
        if (product) {
          wholesaleCost += item.quantity * product.purchasePrice;
        }
      });
    });
    res.json({
      fastMoving,
      slowMoving,
      deadStock,
      nearExpiry,
      dailySalesAmount: dailyRevenueSum,
      gstTaxPaidCollection: businessGstTax,
      totalCostOfGoodsWholesale: wholesaleCost
    });
  });
  app.get("/api/ai/insights", async (req, res) => {
    const productsSum = dbState.products.length;
    const lowStockCount = dbState.products.filter((p) => p.currentStock <= p.minStockLevel && p.currentStock > 0).length;
    const outOfStockCount = dbState.products.filter((p) => p.currentStock === 0).length;
    const activeAlerts = dbState.alerts.filter((a) => !a.read).length;
    const summaryInventory = dbState.products.map((p) => ({
      name: p.name,
      sku: p.sku,
      stock: p.currentStock,
      min: p.minStockLevel,
      expiry: p.expiryDate,
      selling: p.sellingPrice,
      wholesale: p.wholesalePrice
    }));
    const salesSummary = dbState.sales.slice(-5).map((s) => ({
      id: s.id,
      customer: s.customerName,
      grandTotal: s.grandTotal,
      itemsCount: s.items.length,
      timestamp: s.timestamp
    }));
    if (ai) {
      try {
        const promptText = `
User requests smart Business Intelligence (BI) insights for a wholesale grocery ERP.
Current state of business inventory:
- Total Products: ${productsSum}
- Low Stock Count: ${lowStockCount}
- Out of Stock Count: ${outOfStockCount}
- Active Alerts: ${activeAlerts}

Full Inventory details:
${JSON.stringify(summaryInventory)}

Recent high-level sales invoices:
${JSON.stringify(salesSummary)}

Please formulate a weekly intelligent business forecast report as JSON.
Follow this schema EXACTLY:
{
  "summary": "High-level diagnostic summary of the wholesale operations in 2-3 structured sentences.",
  "urgency": "High" | "Medium" | "Low",
  "recommendations": [
    "Actionable bullet recommendation 1 with specific SKU and supplier",
    "Actionable bullet recommendation 2",
    "Actionable bullet recommendation 3"
  ],
  "productPredictions": [
    {
      "productId": "string matching database productId or similar",
      "productName": "name of product",
      "prediction": "Intelligent estimated movement forecast based on local patterns",
      "daysRemainingStock": number of estimated days stock will last,
      "recommendedReorder": number of packs/boxes to reorder
    }
  ]
}

Provide ONLY the raw JSON block without markdown wrappers, backticks, or other formatting to ensure error free parser deserialization.
`;
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: promptText,
          config: {
            responseMimeType: "application/json"
          }
        });
        let rawText = response.text || "";
        rawText = rawText.trim();
        if (rawText.includes("```")) {
          const firstIndex = rawText.indexOf("{");
          const lastIndex = rawText.lastIndexOf("}");
          if (firstIndex !== -1 && lastIndex !== -1 && lastIndex > firstIndex) {
            rawText = rawText.substring(firstIndex, lastIndex + 1);
          }
        }
        const parsed = JSON.parse(rawText);
        const finalInsight = {
          id: "insight-" + Date.now(),
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          isSimulated: false,
          ...parsed
        };
        dbState.aiInsights.unshift(finalInsight);
        saveDatabase();
        return res.json(finalInsight);
      } catch (err) {
        console.error("Failed to query Gemini API or parse schema. Reverting to fallback BI simulation.", err);
        const fallbackWithErrors = generateDynamicFallback(
          `Gemini API Execution Error: ${err.message || err}. Local heuristic analysis activated.`
        );
        dbState.aiInsights.unshift(fallbackWithErrors);
        saveDatabase();
        return res.json(fallbackWithErrors);
      }
    }
    const fallbackInsight = generateDynamicFallback(
      "Gemini API key is not configured in secrets. Local heuristic intelligence activated."
    );
    dbState.aiInsights.unshift(fallbackInsight);
    saveDatabase();
    res.json(fallbackInsight);
  });
  function generateDynamicFallback(configError) {
    const totalItems = dbState.products.length;
    const lowStockItems = dbState.products.filter((p) => p.currentStock <= p.minStockLevel && p.currentStock > 0);
    const outOfStockItems = dbState.products.filter((p) => p.currentStock === 0);
    const today = /* @__PURE__ */ new Date("2026-06-20");
    const nearExpiry = dbState.products.filter((p) => {
      const expDate = new Date(p.expiryDate);
      const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1e3 * 60 * 60 * 24));
      return diffDays <= 60 && diffDays >= 0;
    });
    let summaryText = "";
    let urgencyValue = "Low";
    if (outOfStockItems.length > 0 || lowStockItems.length > 0) {
      urgencyValue = "High";
      summaryText = `Our diagnostic monitor has detected ${outOfStockItems.length} out-of-stock product lines and ${lowStockItems.length} items dipping below target safety levels. Supply pipelines are under high strain and need immediate attention.`;
    } else if (nearExpiry.length > 0) {
      urgencyValue = "Medium";
      summaryText = `All general stock volumes are healthy, but ${nearExpiry.length} product lines are approaching expiration dates in our warehouse. Clearance sales or stock rotations should be scheduled.`;
    } else {
      summaryText = `Wholesale grocery inventory operations are running in high-efficiency equilibrium. All ${totalItems} commodities maintain stocks well within warning boundaries.`;
    }
    const recs = [];
    if (outOfStockItems.length > 0) {
      const p = outOfStockItems[0];
      recs.push(`Unfulfilled Pipeline: Restock ${p.reorderQuantity} ${p.unitType} of "${p.name}" (${p.sku}) from ${p.supplierName} immediately to resolve critical inventory gap.`);
    }
    if (lowStockItems.length > 0) {
      const p = lowStockItems[0];
      recs.push(`Low Stock Advisory: Reorder ${p.reorderQuantity} ${p.unitType} of "${p.name}" (${p.sku}) from ${p.supplierName}. Stock level is low at ${p.currentStock}.`);
    } else if (outOfStockItems.length > 1) {
      const p = outOfStockItems[1];
      recs.push(`Secondary Deficiency: Fulfill secondary restock for "${p.name}" (${p.sku}) bringing back safe reserve volumes.`);
    }
    if (nearExpiry.length > 0) {
      const p = nearExpiry[0];
      recs.push(`Liquidation Campaign: Run a 15-20% off POS clearance offer for "${p.name}" (expiring on ${p.expiryDate}) to rotate shelf storage before waste.`);
    } else {
      recs.push("Space Optimization: Readjust section B pallet bays to accelerate fast-moving grain dispatches during rush-hour sales windows.");
    }
    while (recs.length < 3) {
      recs.push("Safety Buffer check: Perform bi-weekly scan of inventory counts to eliminate discrepancies.");
    }
    const predictions = dbState.products.slice(0, 4).map((p) => {
      const rate = p.currentStock === 0 ? 0 : Math.floor(1 + Math.random() * 5);
      const days = rate === 0 ? 0 : Math.floor(p.currentStock / rate);
      let predictionText = "";
      if (p.currentStock === 0) {
        predictionText = "Stock completely depleted. Revenue recovery potential stands at zero.";
      } else if (p.currentStock <= p.minStockLevel) {
        predictionText = `Depletion imminent within ${days} days at historical local average velocity.`;
      } else {
        predictionText = `Healthy stockpile. Movement rates indicate sustainability for ${days} days.`;
      }
      return {
        productId: p.id,
        productName: p.name,
        prediction: predictionText,
        daysRemainingStock: days,
        recommendedReorder: p.reorderQuantity
      };
    });
    return {
      id: "insight-" + Date.now(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      summary: summaryText,
      urgency: urgencyValue,
      recommendations: recs,
      productPredictions: predictions,
      isSimulated: true,
      configError
    };
  }
  app.get("/api/ai/insights/list", (req, res) => {
    res.json(dbState.aiInsights);
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Grocery ERP server executing at http://localhost:${PORT}`);
  });
}
startServer();
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
//# sourceMappingURL=server.cjs.map
