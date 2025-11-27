// server.js
const express = require("express");
const fs = require("fs");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

const FILE = path.join(__dirname, "data.json");

// Helper functions
function loadData() {
  if (!fs.existsSync(FILE)) {
    fs.writeFileSync(FILE, JSON.stringify([]));
  }
  const raw = fs.readFileSync(FILE, "utf8");
  try {
    return JSON.parse(raw || "[]");
  } catch (e) {
    return [];
  }
}

function saveData(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// API routes

// Get all bills
app.get("/bills", (req, res) => {
  res.json(loadData());
});

// Add new bill
app.post("/bills", (req, res) => {
  const bills = loadData();
  const { name, amount, date } = req.body;
  if (!name || !amount || !date) {
    return res.status(400).json({ error: "name, amount, date required" });
  }
  const id = Date.now().toString(); // unique ID
  bills.push({ id, name, amount: Number(amount), date });
  saveData(bills);
  res.json({ message: "Bill added", id });
});

// Delete a bill by ID
app.delete("/bills/:id", (req, res) => {
  const id = req.params.id;
  let bills = loadData();
  const exists = bills.find(b => b.id === id);
  if (!exists) return res.status(404).json({ error: "Not found" });
  bills = bills.filter(b => b.id !== id);
  saveData(bills);
  res.json({ message: "Bill deleted" });
});

// Serve frontend
app.get("/", (req, res) =>
  res.sendFile(path.join(__dirname, "public", "index.html"))
);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Smart Bill Reminder running on http://localhost:${PORT}`));
