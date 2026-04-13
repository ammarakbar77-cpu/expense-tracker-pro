let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let monthlyBudget = JSON.parse(localStorage.getItem("monthlyBudget")) || 0;
let editIndex = -1;
let darkMode = JSON.parse(localStorage.getItem("darkMode")) || false;

const nameInput = document.getElementById("name");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const addBtn = document.getElementById("addBtn");
const formTitle = document.getElementById("formTitle");
const message = document.getElementById("message");

const budgetInput = document.getElementById("budgetInput");
const saveBudgetBtn = document.getElementById("saveBudgetBtn");
const budgetDisplay = document.getElementById("budgetDisplay");
const totalElement = document.getElementById("total");
const remainingDisplay = document.getElementById("remaining");
const progressBar = document.getElementById("progressBar");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const list = document.getElementById("list");
const emptyState = document.getElementById("emptyState");
const clearAllBtn = document.getElementById("clearAllBtn");

const monthTotal = document.getElementById("monthTotal");
const monthCount = document.getElementById("monthCount");
const topCategory = document.getElementById("topCategory");

const darkModeToggle = document.getElementById("darkModeToggle");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

const pieChart = document.getElementById("pieChart");
const chartLegend = document.getElementById("chartLegend");
const ctx = pieChart.getContext("2d");

dateInput.value = new Date().toISOString().split("T")[0];

const chartColors = [
    "#ef4444",
    "#3b82f6",
    "#22c55e",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#14b8a6",
    "#6b7280"
];

function saveToLocalStorage() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
    localStorage.setItem("monthlyBudget", JSON.stringify(monthlyBudget));
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
}

function showMessage(text, color = "green") {
    message.textContent = text;
    message.style.color = color;

    setTimeout(() => {
        if (message.textContent === text) {
            message.textContent = "";
        }
    }, 2500);
}

function formatCurrency(value) {
    return Number(value).toFixed(2);
}

function calculateTotal() {
    return expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
}

function updateBudgetUI() {
    const total = calculateTotal();
    const remaining = monthlyBudget - total;

    budgetDisplay.textContent = formatCurrency(monthlyBudget);
    totalElement.textContent = formatCurrency(total);
    remainingDisplay.textContent = formatCurrency(remaining);

    let progress = 0;
    if (monthlyBudget > 0) {
        progress = (total / monthlyBudget) * 100;
        if (progress > 100) progress = 100;
    }

    progressBar.style.width = progress + "%";

    if (progress < 70) {
        progressBar.style.background = "#22c55e";
    } else if (progress < 100) {
        progressBar.style.background = "#f59e0b";
    } else {
        progressBar.style.background = "#ef4444";
    }
}

function clearForm() {
    nameInput.value = "";
    amountInput.value = "";
    categoryInput.value = "";
    dateInput.value = new Date().toISOString().split("T")[0];
    editIndex = -1;
    addBtn.textContent = "Add Expense";
    formTitle.textContent = "Add New Expense";
    nameInput.focus();
}

function addExpense() {
    const name = nameInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!name || isNaN(amount) || amount <= 0 || !category || !date) {
        showMessage("Please fill all fields correctly.", "red");
        return;
    }

    const expenseData = {
        name,
        amount,
        category,
        date
    };

    if (editIndex === -1) {
        expenses.push(expenseData);
        showMessage("Expense added successfully.", "green");
    } else {
        expenses[editIndex] = expenseData;
        showMessage("Expense updated successfully.", "blue");
    }

    saveToLocalStorage();
    clearForm();
    renderExpenses();
}

function editExpense(index) {
    const expense = expenses[index];

    nameInput.value = expense.name;
    amountInput.value = expense.amount;
    categoryInput.value = expense.category;
    dateInput.value = expense.date;

    editIndex = index;
    addBtn.textContent = "Update Expense";
    formTitle.textContent = "Edit Expense";
    nameInput.focus();
}

function deleteExpense(index) {
    if (!confirm("Are you sure you want to delete this expense?")) return;

    expenses.splice(index, 1);
    saveToLocalStorage();

    if (editIndex === index) {
        clearForm();
    }

    showMessage("Expense deleted.", "red");
    renderExpenses();
}

function clearAllExpenses() {
    if (expenses.length === 0) {
        showMessage("No expenses to clear.", "red");
        return;
    }

    if (!confirm("Delete all expenses?")) return;

    expenses = [];
    saveToLocalStorage();
    clearForm();
    showMessage("All expenses deleted.", "red");
    renderExpenses();
}

function saveBudget() {
    const budget = parseFloat(budgetInput.value);

    if (isNaN(budget) || budget < 0) {
        showMessage("Please enter a valid budget.", "red");
        return;
    }

    monthlyBudget = budget;
    saveToLocalStorage();
    updateBudgetUI();
    budgetInput.value = "";
    showMessage("Budget saved successfully.", "green");
}

function getFilteredAndSortedExpenses() {
    const searchText = searchInput.value.trim().toLowerCase();
    const sortValue = sortSelect.value;

    let filtered = expenses.filter(expense => {
        return (
            expense.name.toLowerCase().includes(searchText) ||
            expense.category.toLowerCase().includes(searchText)
        );
    });

    filtered.sort((a, b) => {
        if (sortValue === "latest") {
            return new Date(b.date) - new Date(a.date);
        }
        if (sortValue === "oldest") {
            return new Date(a.date) - new Date(b.date);
        }
        if (sortValue === "highest") {
            return Number(b.amount) - Number(a.amount);
        }
        if (sortValue === "lowest") {
            return Number(a.amount) - Number(b.amount);
        }
        if (sortValue === "az") {
            return a.name.localeCompare(b.name);
        }
        if (sortValue === "za") {
            return b.name.localeCompare(a.name);
        }
        return 0;
    });

    return filtered;
}

function renderExpenses() {
    list.innerHTML = "";
    const visibleExpenses = getFilteredAndSortedExpenses();

    if (visibleExpenses.length === 0) {
        emptyState.style.display = "block";
    } else {
        emptyState.style.display = "none";
    }

    visibleExpenses.forEach(expense => {
        const originalIndex = expenses.findIndex(item =>
            item.name === expense.name &&
            Number(item.amount) === Number(expense.amount) &&
            item.category === expense.category &&
            item.date === expense.date
        );

        const item = document.createElement("li");
        item.className = "expense-item";

        const info = document.createElement("div");
        info.className = "expense-info";
        info.innerHTML = `
            <div class="expense-name">${expense.name}</div>
            <div class="expense-details">Category: ${expense.category}</div>
            <div class="expense-details">Date: ${expense.date}</div>
            <div class="expense-amount">RM ${formatCurrency(expense.amount)}</div>
        `;

        const actions = document.createElement("div");
        actions.className = "action-buttons";

        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";
        editBtn.onclick = () => editExpense(originalIndex);

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = () => deleteExpense(originalIndex);

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        item.appendChild(info);
        item.appendChild(actions);
        list.appendChild(item);
    });

    updateBudgetUI();
    updateMonthlyAnalytics();
    drawPieChart();
}

function updateMonthlyAnalytics() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return (
            expenseDate.getMonth() === currentMonth &&
            expenseDate.getFullYear() === currentYear
        );
    });

    const total = monthlyExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
    monthTotal.textContent = formatCurrency(total);
    monthCount.textContent = monthlyExpenses.length;

    const categoryTotals = {};
    monthlyExpenses.forEach(expense => {
        categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + Number(expense.amount);
    });

    let highestCategory = "-";
    let highestAmount = 0;

    for (let category in categoryTotals) {
        if (categoryTotals[category] > highestAmount) {
            highestAmount = categoryTotals[category];
            highestCategory = category;
        }
    }

    topCategory.textContent = highestCategory;
}

function getCategoryTotals() {
    const totals = {};

    expenses.forEach(expense => {
        totals[expense.category] = (totals[expense.category] || 0) + Number(expense.amount);
    });

    return totals;
}

function drawPieChart() {
    const categoryTotals = getCategoryTotals();
    const categories = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);

    ctx.clearRect(0, 0, pieChart.width, pieChart.height);
    chartLegend.innerHTML = "";

    if (categories.length === 0) {
        ctx.beginPath();
        ctx.fillStyle = "#cccccc";
        ctx.arc(160, 160, 80, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#666666";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.fillText("No data", 160, 165);
        return;
    }

    const total = values.reduce((sum, value) => sum + value, 0);
    let startAngle = 0;

    categories.forEach((category, index) => {
        const value = categoryTotals[category];
        const sliceAngle = (value / total) * Math.PI * 2;
        const color = chartColors[index % chartColors.length];

        ctx.beginPath();
        ctx.moveTo(160, 160);
        ctx.arc(160, 160, 110, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();

        startAngle += sliceAngle;

        const legendItem = document.createElement("div");
        legendItem.className = "legend-item";
        legendItem.innerHTML = `
            <span class="legend-color" style="background:${color}"></span>
            <span>${category} - RM ${formatCurrency(value)}</span>
        `;
        chartLegend.appendChild(legendItem);
    });
}

function exportToCSV() {
    if (expenses.length === 0) {
        showMessage("No expenses to export.", "red");
        return;
    }

    let csv = "Name,Amount,Category,Date\n";

    expenses.forEach(expense => {
        const row = [
            `"${expense.name.replace(/"/g, '""')}"`,
            expense.amount,
            `"${expense.category.replace(/"/g, '""')}"`,
            expense.date
        ];
        csv += row.join(",") + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "expenses.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
    showMessage("CSV exported successfully.", "green");
}

function applyDarkMode() {
    document.body.classList.toggle("dark", darkMode);
}

function toggleDarkMode() {
    darkMode = !darkMode;
    saveToLocalStorage();
    applyDarkMode();
}

function toggleMobileMenu() {
    navMenu.classList.toggle("show");
}

addBtn.addEventListener("click", addExpense);
saveBudgetBtn.addEventListener("click", saveBudget);
clearAllBtn.addEventListener("click", clearAllExpenses);
searchInput.addEventListener("input", renderExpenses);
sortSelect.addEventListener("change", renderExpenses);
darkModeToggle.addEventListener("click", toggleDarkMode);
exportCsvBtn.addEventListener("click", exportToCSV);
menuToggle.addEventListener("click", toggleMobileMenu);

document.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && document.activeElement.tagName !== "BUTTON") {
        addExpense();
    }
});

applyDarkMode();
renderExpenses();
updateBudgetUI();