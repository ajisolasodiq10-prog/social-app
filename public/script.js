const amountInput = document.getElementById("amount");
const depositBtn = document.getElementById("deposit");
const withdrawBtn = document.getElementById("withdraw");
const balanceEl = document.getElementById("balance");

// load balance when page opens
async function loadBalance() {
  const res = await fetch("/balance");
  const data = await res.json();
  balanceEl.textContent = data.balance;
}

loadBalance();

// deposit
depositBtn.addEventListener("click", async () => {
  const amount = Number(amountInput.value);

  const res = await fetch("/deposit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ amount: amount })
  });

  const data = await res.json();
  balanceEl.textContent = data.balance;
});

// withdraw
withdrawBtn.addEventListener("click", async () => {
  const amount = Number(amountInput.value);

  const res = await fetch("/withdraw", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ amount: amount })
  });

  const data = await res.json();
  balanceEl.textContent = data.balance;
});