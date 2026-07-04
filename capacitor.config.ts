import { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.smartgrocery.erp",
  appName: "Smart Grocery ERP",
  webDir: "dist",
  server: {
    androidScheme: "https"
  }
};

export default config;
