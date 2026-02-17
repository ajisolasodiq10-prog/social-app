const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static("public")); // serves HTML

let balance = 0;

// get balance
app.get("/balance", (req, res) => {
  res.json({ balance: balance });
});

// deposit
app.post("/deposit", (req, res) => {
  const amount = req.body.amount;
  balance += amount;
  res.json({ balance: balance });
});

// withdraw
app.post("/withdraw", (req, res) => {
  const amount = req.body.amount;
  balance -= amount;
  res.json({ balance: balance });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});