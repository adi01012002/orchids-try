// import mongoose from "mongoose";
// import { log } from "../vite.js";

// export async function connectDB() {
//   const uri = process.env.MONGO_URI;
//   if (!uri) {
//     log("MONGO_URI not set. Skipping MongoDB connection (using in-memory storage).", "db");
//     return;
//   }
//   try {
//     mongoose.set("strictQuery", true);
//     await mongoose.connect(uri, {
//       dbName: process.env.MONGO_DB || "ghar-mitra2",
//     });
//     log("MongoDB connected", "db");
//   } catch (err) {
//     log(`MongoDB connection failed: ${err?.message || err}`, "db");
//     // Do not crash; allow in-memory fallback
//   }
// }

import mongoose from "mongoose";

export async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
