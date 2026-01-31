import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "./models/User.js";
import Shoe from "./models/Shoe.js";
import Order from "./models/Order.js";

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function sample(arr, n) {
  const copy = [...arr];
  const out = [];
  while (out.length < n && copy.length) {
    out.push(copy.splice(randInt(0, copy.length - 1), 1)[0]);
  }
  return out;
}

async function main() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is missing in .env");

  await mongoose.connect(uri);
  console.log("✅ Connected to MongoDB");

  // FULL reseed: clear everything
  await Promise.all([User.deleteMany({}), Shoe.deleteMany({}), Order.deleteMany({})]);
  console.log("🧹 Cleared users/shoes/orders");

  // ---------- USERS ----------
  const adminEmail = "admin@shoestore.local";
  const userEmail1 = "user1@shoestore.local";
  const userEmail2 = "user2@shoestore.local";

  const adminPass = "Admin12345";
  const userPass = "User12345";

  const [adminHash, userHash] = await Promise.all([
    bcrypt.hash(adminPass, 10),
    bcrypt.hash(userPass, 10)
  ]);

  const admin = await User.create({
    fullName: "Admin",
    email: adminEmail,
    phone: "+7 700 000 00 00",
    address: "Astana",
    passwordHash: adminHash,
    role: "admin"
  });

  const u1 = await User.create({
    fullName: "User One",
    email: userEmail1,
    phone: "+7 701 111 11 11",
    address: "Astana, left bank",
    passwordHash: userHash,
    role: "user"
  });

  const u2 = await User.create({
    fullName: "User Two",
    email: userEmail2,
    phone: "+7 702 222 22 22",
    address: "Astana, right bank",
    passwordHash: userHash,
    role: "user"
  });

  console.log("👤 Users created:");
  console.log("   admin:", adminEmail, "pass:", adminPass);
  console.log("   user1:", userEmail1, "pass:", userPass);
  console.log("   user2:", userEmail2, "pass:", userPass);

  // ---------- REAL SHOES ----------
  const catalog = [
    // Nike
    { brand: { name: "Nike", country: "USA" }, model: "Air Force 1 '07", category: "sneakers", color: "white" },
    { brand: { name: "Nike", country: "USA" }, model: "Dunk Low", category: "sneakers", color: "black/white" },
    { brand: { name: "Nike", country: "USA" }, model: "Air Jordan 1 Low", category: "sneakers", color: "black/red" },
    { brand: { name: "Nike", country: "USA" }, model: "Air Max 90", category: "running", color: "gray" },
    { brand: { name: "Nike", country: "USA" }, model: "Air Max 270", category: "running", color: "black" },
    { brand: { name: "Nike", country: "USA" }, model: "Blazer Mid '77", category: "casual", color: "white" },
    { brand: { name: "Nike", country: "USA" }, model: "Pegasus 40", category: "running", color: "blue" },
    { brand: { name: "Nike", country: "USA" }, model: "React Infinity Run", category: "running", color: "black" },

    // adidas
    { brand: { name: "Adidas", country: "Germany" }, model: "Ultraboost 22", category: "running", color: "black" },
    { brand: { name: "Adidas", country: "Germany" }, model: "Stan Smith", category: "casual", color: "white/green" },
    { brand: { name: "Adidas", country: "Germany" }, model: "Superstar", category: "sneakers", color: "white/black" },
    { brand: { name: "Adidas", country: "Germany" }, model: "Forum Low", category: "sneakers", color: "white/blue" },
    { brand: { name: "Adidas", country: "Germany" }, model: "NMD_R1", category: "sneakers", color: "black" },
    { brand: { name: "Adidas", country: "Germany" }, model: "Gazelle", category: "casual", color: "blue" },
    { brand: { name: "Adidas", country: "Germany" }, model: "Campus 00s", category: "casual", color: "beige" },
    { brand: { name: "Adidas", country: "Germany" }, model: "Terrex AX4", category: "boots", color: "gray" },

    // Puma
    { brand: { name: "Puma", country: "Germany" }, model: "Suede Classic", category: "casual", color: "black" },
    { brand: { name: "Puma", country: "Germany" }, model: "RS-X", category: "sneakers", color: "white" },
    { brand: { name: "Puma", country: "Germany" }, model: "Cali", category: "casual", color: "white" },
    { brand: { name: "Puma", country: "Germany" }, model: "Rider FV", category: "sneakers", color: "gray" },
    { brand: { name: "Puma", country: "Germany" }, model: "Smash v2", category: "casual", color: "white" },
    { brand: { name: "Puma", country: "Germany" }, model: "Future Rider", category: "sneakers", color: "red" },

    // New Balance
    { brand: { name: "New Balance", country: "USA" }, model: "574", category: "casual", color: "gray" },
    { brand: { name: "New Balance", country: "USA" }, model: "550", category: "sneakers", color: "white/green" },
    { brand: { name: "New Balance", country: "USA" }, model: "990v5", category: "casual", color: "gray" },
    { brand: { name: "New Balance", country: "USA" }, model: "327", category: "casual", color: "blue" },
    { brand: { name: "New Balance", country: "USA" }, model: "Fresh Foam X 1080", category: "running", color: "black" },

    // Reebok
    { brand: { name: "Reebok", country: "USA" }, model: "Club C 85", category: "casual", color: "white/green" },
    { brand: { name: "Reebok", country: "USA" }, model: "Classic Leather", category: "casual", color: "white" },
    { brand: { name: "Reebok", country: "USA" }, model: "Nano X", category: "running", color: "black" },
    { brand: { name: "Reebok", country: "USA" }, model: "Instapump Fury", category: "sneakers", color: "black/red" }
  ];

  // prices by category (KZT-ish)
  const priceRanges = {
    sneakers: [18000, 65000],
    casual: [16000, 55000],
    running: [22000, 85000],
    boots: [28000, 110000]
  };

  const sizeSets = [
    [38, 39, 40, 41, 42],
    [40, 41, 42, 43, 44],
    [39, 40, 41, 42],
    [41, 42, 43]
  ];

  // make 36 items by duplicating catalog with slight variations
  const shoesPayload = [];
  while (shoesPayload.length < 36) {
    const base = pick(catalog);
    const [minP, maxP] = priceRanges[base.category] || [15000, 70000];

    // slight variant naming (colorway / year)
    const suffix = pick(["", " (SE)", " (Premium)", " (2024)", " (OG)"]);
    shoesPayload.push({
      model: base.model + suffix,
      brand: base.brand,
      category: base.category,
      color: base.color,
      sizes: pick(sizeSets),
      price: randInt(minP, maxP),
      stock_quantity: randInt(10, 70)
    });
  }

  const shoes = await Shoe.insertMany(shoesPayload);
  console.log(`👟 Shoes created: ${shoes.length}`);

  // ---------- ORDERS (more + realistic) ----------
  // We'll create ~25 orders so analytics looks real.
  const users = [u1, u2];
  const ordersPayload = [];

  // We'll also reduce stock for ordered items (business realism)
  // If stock goes low, we skip that item.
  for (let i = 0; i < 25; i++) {
    const user = pick(users);
    const itemsCount = randInt(1, 3);
    const pickedShoes = sample(shoes, itemsCount);

    const items = [];
    let total = 0;

    for (const shoe of pickedShoes) {
      const quantity = randInt(1, 2);
      if (shoe.stock_quantity < quantity) continue;

      const size = pick(shoe.sizes);

      items.push({
        shoeId: shoe._id,
        model: shoe.model,
        size,
        quantity,
        price_at_purchase: shoe.price
      });

      total += shoe.price * quantity;

      // reduce stock in DB AND in memory
      shoe.stock_quantity -= quantity;
      await Shoe.updateOne({ _id: shoe._id }, { $inc: { stock_quantity: -quantity } });
    }

    if (items.length === 0) continue;

    ordersPayload.push({
      userId: user._id,
      customerSnapshot: { fullName: user.fullName, phone: user.phone, address: user.address },
      status: pick(["pending", "paid", "shipped", "completed"]),
      items,
      total_price: total
    });
  }

  const orders = await Order.insertMany(ordersPayload);
  console.log(`🧾 Orders created: ${orders.length}`);

  // ---------- Indexes ----------
  await Promise.all([User.syncIndexes(), Shoe.syncIndexes(), Order.syncIndexes()]);
  console.log("⚡ Indexes synced");

  console.log("\n✅ Seed finished successfully.");
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error("❌ Seed failed:", e.message);
  try { await mongoose.disconnect(); } catch {}
  process.exit(1);
});
