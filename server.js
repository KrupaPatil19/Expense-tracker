const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(__dirname));

let transactions = [];
let budget = 0;

// Load data from file
function loadData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const fileData = fs.readFileSync(DATA_FILE, 'utf8');
            const parsed = JSON.parse(fileData);
            transactions = parsed.transactions || [];
            budget = parsed.budget || 0;
            console.log("💾 Data loaded from data.json");
        } else {
            saveData();
        }
    } catch (error) {
        console.error("❌ Error loading data:", error);
    }
}

// Save data to file
function saveData() {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify({ transactions, budget }, null, 2), 'utf8');
    } catch (error) {
        console.error("❌ Error saving data:", error);
    }
}

// Initial load
loadData();

// Get all transactions
app.get('/transactions', (req, res) => {
    res.json(transactions);
});

// Add transaction
app.post('/transactions', (req, res) => {
    const { amount, type, category, note, date } = req.body;
    
    if (amount === undefined || !type || !category || !note) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const transaction = {
        id: Date.now(),
        amount: parseFloat(amount),
        type,
        category,
        note,
        date: date || new Date().toISOString()
    };
    
    transactions.push(transaction);
    saveData();
    res.status(201).json(transaction);
});

// Delete transaction
app.delete('/transactions/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = transactions.length;
    transactions = transactions.filter(t => t.id !== id);
    
    if (transactions.length === initialLength) {
        return res.status(404).json({ error: "Transaction not found" });
    }
    
    saveData();
    res.json({ message: "Deleted successfully" });
});

// Budget APIs
app.get('/budget', (req, res) => {
    res.json({ budget });
});

// Set budget
app.post('/budget', (req, res) => {
    const { budget: newBudget } = req.body;
    if (newBudget === undefined || isNaN(newBudget)) {
        return res.status(400).json({ error: "Invalid budget value" });
    }
    budget = parseFloat(newBudget);
    saveData();
    res.json({ budget });
});

// Serve frontend home
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
});