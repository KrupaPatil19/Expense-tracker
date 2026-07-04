// 🔹 STATE VARIABLES
let transactions = [];
let budget = 0;
let expenseChart = null;
let currentTransactionType = 'expense'; // default type

// API Base URL (Relative path since backend serves frontend statically, fallback to localhost)
const API_BASE = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
    ? '' 
    : 'http://localhost:5000';

// 🔹 DOM ELEMENTS
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expensesEl = document.getElementById('expenses');
const budgetLimitEl = document.getElementById('budgetLimit');
const budgetSpentEl = document.getElementById('budgetSpent');
const budgetPctEl = document.getElementById('budgetPct');
const budgetBarFill = document.getElementById('budgetBarFill');

const amountInput = document.getElementById('amount');
const categorySelect = document.getElementById('category');
const noteInput = document.getElementById('note');
const dateInput = document.getElementById('date');
const transactionFormBtn = document.getElementById('addTransactionBtn');

const searchInput = document.getElementById('searchInput');
const filterTypeSelect = document.getElementById('filterType');
const filterCategorySelect = document.getElementById('filterCategory');
const transactionTableBody = document.getElementById('transactionTable');
const chartContainer = document.getElementById('chartCard');

// Set default date to today
dateInput.value = new Date().toISOString().split('T')[0];

// 🔹 INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    // Set up type switcher
    const typeButtons = document.querySelectorAll('.type-btn');
    typeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            typeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTransactionType = btn.dataset.type;
            updateCategoryDropdown();
        });
    });

    // Initial Category Dropdown Load
    updateCategoryDropdown();
    
    // Load Data
    loadAllData();
});

// Categories config
const CATEGORIES = {
    income: [
        { value: 'Salary', label: '💰 Salary' },
        { value: 'Freelance', label: '💻 Freelance' },
        { value: 'Investments', label: '📈 Investments' },
        { value: 'Grants', label: '🎓 Grants / Pocket Money' },
        { value: 'Other_Income', label: '🎁 Other' }
    ],
    expense: [
        { value: 'Food', label: '🍔 Food & Dining' },
        { value: 'Entertainment', label: '🎬 Entertainment' },
        { value: 'Rent', label: '🏠 Rent & Living' },
        { value: 'Transport', label: '🚗 Transport / Commute' },
        { value: 'Utilities', label: '💡 Utilities / Bills' },
        { value: 'Shopping', label: '🛍️ Shopping' },
        { value: 'Academics', label: '📚 Books & Academics' },
        { value: 'Other_Expense', label: '📦 Other Expenses' }
    ]
};

function updateCategoryDropdown() {
    categorySelect.innerHTML = '';
    const list = CATEGORIES[currentTransactionType];
    list.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.value;
        option.textContent = cat.label;
        categorySelect.appendChild(option);
    });
}

// 🔹 DATA RETRIEVAL
async function loadAllData() {
    showLoading();
    try {
        await Promise.all([
            fetchBudget(),
            fetchTransactions()
        ]);
    } catch (error) {
        console.error("Error loading data:", error);
    }
}

async function fetchTransactions() {
    try {
        const res = await fetch(`${API_BASE}/transactions`);
        if (!res.ok) throw new Error("Failed to load transactions");
        transactions = await res.json();
        render();
    } catch (err) {
        console.error(err);
    }
}

async function fetchBudget() {
    try {
        const res = await fetch(`${API_BASE}/budget`);
        if (!res.ok) throw new Error("Failed to load budget");
        const data = await res.json();
        budget = parseFloat(data.budget) || 0;
        updateBudgetUI();
    } catch (err) {
        console.error(err);
    }
}

// 🔹 TRANSACTION MANAGEMENT
async function addTransaction() {
    const amount = parseFloat(amountInput.value);
    const category = categorySelect.value;
    const note = noteInput.value.trim();
    const date = dateInput.value;

    if (!amount || amount <= 0) {
        showFeedback("Please enter a valid positive amount", "error");
        return;
    }
    if (!note) {
        showFeedback("Please add a note describing the transaction", "error");
        return;
    }

    const transaction = {
        amount,
        type: currentTransactionType,
        category,
        note,
        date: date ? new Date(date).toISOString() : new Date().toISOString()
    };

    transactionFormBtn.disabled = true;
    transactionFormBtn.innerHTML = '<span class="status-dot" style="animation: flash 0.8s infinite"></span> Adding...';

    try {
        const res = await fetch(`${API_BASE}/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transaction)
        });

        if (!res.ok) throw new Error("Failed to add transaction");

        // Clear input values
        amountInput.value = '';
        noteInput.value = '';
        dateInput.value = new Date().toISOString().split('T')[0];
        
        showFeedback("Transaction added successfully!", "success");
        await fetchTransactions();
    } catch (err) {
        showFeedback("Error adding transaction. Try again.", "error");
        console.error(err);
    } finally {
        transactionFormBtn.disabled = false;
        transactionFormBtn.innerHTML = '<i data-lucide="plus-circle"></i> Add Transaction';
        lucide.createIcons();
    }
}

async function deleteTransaction(id) {
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    try {
        const res = await fetch(`${API_BASE}/transactions/${id}`, {
            method: 'DELETE'
        });

        if (!res.ok) throw new Error("Failed to delete transaction");

        showFeedback("Transaction deleted.", "success");
        await fetchTransactions();
    } catch (err) {
        showFeedback("Error deleting transaction.", "error");
        console.error(err);
    }
}

// 🔹 BUDGET MANAGEMENT
async function updateBudget() {
    const budgetInput = document.getElementById('newBudgetInput');
    const newBudget = parseFloat(budgetInput.value);

    if (isNaN(newBudget) || newBudget < 0) {
        showFeedback("Please enter a valid positive budget limit", "error");
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/budget`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ budget: newBudget })
        });

        if (!res.ok) throw new Error("Failed to update budget");

        budget = newBudget;
        budgetInput.value = '';
        updateBudgetUI();
        render(); // rerender budget spent metrics
        showFeedback("Budget updated successfully!", "success");
    } catch (err) {
        showFeedback("Error saving budget.", "error");
        console.error(err);
    }
}

// 🔹 INTERACTIVE RENDER
function render() {
    // Calculates summary statistics
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(t => {
        if (t.type === 'income') {
            totalIncome += t.amount;
        } else {
            totalExpenses += t.amount;
        }
    });

    const balance = totalIncome - totalExpenses;

    // Display summary metrics
    balanceEl.textContent = `₹${balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    incomeEl.textContent = `₹${totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    expensesEl.textContent = `₹${totalExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    // Color code balance glow/accent
    const balanceCard = balanceEl.closest('.metric-card');
    if (balance < 0) {
        balanceEl.style.color = 'var(--color-expense)';
    } else {
        balanceEl.style.color = '';
    }

    // Filter transactions for display table
    const searchQuery = searchInput.value.toLowerCase();
    const selectedType = filterTypeSelect.value;
    const selectedCategory = filterCategorySelect.value;

    const filtered = transactions.filter(t => {
        const matchesSearch = t.note.toLowerCase().includes(searchQuery) || t.category.toLowerCase().includes(searchQuery);
        const matchesType = selectedType === 'all' || t.type === selectedType;
        const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
        return matchesSearch && matchesType && matchesCategory;
    });

    // Sort transactions by date descending (most recent first)
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Clear and build table
    transactionTableBody.innerHTML = '';

    if (filtered.length === 0) {
        transactionTableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="empty-state">
                        <i data-lucide="inbox" class="empty-state-icon"></i>
                        <p>No transactions found matching the filters</p>
                    </div>
                </td>
            </tr>
        `;
    } else {
        filtered.forEach(t => {
            const formattedDate = new Date(t.date).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            const row = document.createElement('tr');
            row.className = 'animate-fade';

            // Find matching category label with emoji
            const catItem = [...CATEGORIES.income, ...CATEGORIES.expense].find(c => c.value === t.category);
            const categoryLabel = catItem ? catItem.label : t.category;

            row.innerHTML = `
                <td>${formattedDate}</td>
                <td>
                    <span class="badge ${t.type === 'income' ? 'badge-income' : 'badge-expense'}">
                        ${t.type === 'income' ? '💰 Income' : '💸 Expense'}
                    </span>
                </td>
                <td><span class="category-tag">${categoryLabel}</span></td>
                <td class="note-text" title="${t.note}">${t.note}</td>
                <td class="amount-text ${t.type === 'income' ? 'income' : 'expense'}">
                    ${t.type === 'income' ? '+' : '-'}₹${t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td>
                    <button class="btn-delete" onclick="deleteTransaction(${t.id})" title="Delete Transaction">
                        <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
                    </button>
                </td>
            `;
            transactionTableBody.appendChild(row);
        });
    }

    // Refresh budget visualization progress
    updateBudgetProgress(totalExpenses);

    // Rebuild visual chart representation
    updateChart(totalExpenses);
    
    // Setup standard icons via Lucide
    lucide.createIcons();
}

// 🔹 BUDGET VISUALIZATION
function updateBudgetUI() {
    budgetLimitEl.textContent = `₹${budget.toLocaleString('en-IN')}`;
    const budgetInput = document.getElementById('newBudgetInput');
    budgetInput.placeholder = `Current limit: ₹${budget}`;
}

function updateBudgetProgress(totalExpenses) {
    budgetSpentEl.textContent = `₹${totalExpenses.toLocaleString('en-IN')}`;
    
    if (budget <= 0) {
        budgetPctEl.textContent = '0%';
        budgetBarFill.style.width = '0%';
        budgetBarFill.className = 'progress-bar-fill';
        return;
    }

    const pct = Math.min((totalExpenses / budget) * 100, 100);
    budgetPctEl.textContent = `${Math.round(pct)}%`;
    budgetBarFill.style.width = `${pct}%`;

    // Visual indicators depending on limit threshold reached
    budgetBarFill.className = 'progress-bar-fill';
    if (pct >= 100) {
        budgetBarFill.classList.add('danger');
        showBudgetAlert(totalExpenses);
    } else if (pct >= 75) {
        budgetBarFill.classList.add('warning');
    }
}

let alertCooldown = false;
function showBudgetAlert(spent) {
    if (alertCooldown) return;
    alertCooldown = true;
    showFeedback(`⚠️ ALERT: You have exceeded your monthly budget by ₹${(spent - budget).toLocaleString('en-IN')}!`, "error");
    setTimeout(() => { alertCooldown = false; }, 60000); // 1-minute alert cooldown
}

// 🔹 ANALYTICS GRAPH
function updateChart(totalExpenses) {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const emptyStateEl = document.getElementById('emptyChartState');
    const canvasEl = document.getElementById('expenseChart');

    // Aggregate category expense amounts
    const expenseCategories = {};
    let totalExpenseAmount = 0;

    transactions.forEach(t => {
        if (t.type === 'expense') {
            const catItem = CATEGORIES.expense.find(c => c.value === t.category);
            const label = catItem ? catItem.label : t.category;
            expenseCategories[label] = (expenseCategories[label] || 0) + t.amount;
            totalExpenseAmount += t.amount;
        }
    });

    if (totalExpenseAmount === 0) {
        // Toggle view containers
        canvasEl.style.display = 'none';
        emptyStateEl.style.display = 'flex';
        return;
    }

    canvasEl.style.display = 'block';
    emptyStateEl.style.display = 'none';

    const labels = Object.keys(expenseCategories);
    const data = Object.values(expenseCategories);

    // Color pallet for the slices
    const colors = [
        '#6366f1', // Indigo
        '#ec4899', // Pink
        '#3b82f6', // Blue
        '#f59e0b', // Amber
        '#10b981', // Emerald
        '#8b5cf6', // Purple
        '#f43f5e', // Rose
        '#06b6d4'  // Cyan
    ];

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 2,
                borderColor: '#111827', // Match glassmorphic card bg
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#9ca3af',
                        font: {
                            family: 'Outfit',
                            size: 11
                        },
                        padding: 12
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const val = context.raw;
                            const pct = ((val / totalExpenseAmount) * 100).toFixed(1);
                            return ` ₹${val.toLocaleString('en-IN')} (${pct}%)`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });
}

// 🔹 FEEDBACK TOAST NOTIFICATION
function showFeedback(message, type = 'success') {
    // Delete existing toast if active
    const oldToast = document.querySelector('.toast-notification');
    if (oldToast) oldToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="${type === 'success' ? 'check-circle' : 'alert-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    // Append styles on the fly for complete isolation
    Object.assign(toast.style, {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        background: type === 'success' ? 'rgba(16, 185, 129, 0.95)' : 'rgba(239, 68, 68, 0.95)',
        color: '#ffffff',
        padding: '0.8rem 1.5rem',
        borderRadius: '10px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
        fontSize: '0.9rem',
        fontWeight: '500',
        zIndex: '9999',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        animation: 'slide-in 0.3s cubic-bezier(0.1, 0.8, 0.3, 1) forwards'
    });

    document.body.appendChild(toast);
    lucide.createIcons();

    // Fade and remove toast
    setTimeout(() => {
        toast.style.transition = 'all 0.5s ease-out';
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 500);
    }, 4500);
}

function showLoading() {
    transactionTableBody.innerHTML = `
        <tr>
            <td colspan="6">
                <div class="empty-state">
                    <span class="status-dot" style="width: 15px; height: 15px; animation: flash 0.8s infinite"></span>
                    <p style="margin-top: 0.5rem;">Fetching transaction ledger...</p>
                </div>
            </td>
        </tr>
    `;
}
