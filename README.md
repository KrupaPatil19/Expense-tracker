# 💳 Campus Cash — Premium Expense Tracker

Campus Cash is a sleek, modern, and highly responsive personal expense tracking dashboard. It features an interactive, glassmorphic dark-theme user interface designed to help you manage your budget, log income and expenses, and visualize spending habits in real-time.

---

## ✨ Features

- **Glassmorphic UI Design**: A premium dark-mode-first aesthetic with rich glowing colors, harmonious HSL styles, clean typography, and smooth micro-animations.
- **Real-Time Financial Metrics**: Instant calculation and display of your **Net Balance**, **Total Income**, **Total Expenses**, and **Budget Limits**.
- **Interactive Budget Alerts**: Set a monthly budget goal with visual tracking. The progress bar shifts colors (yellow at 75%, pulsing red at 100%) to warn you when spending limits are reached.
- **Dynamic Visual Analytics**: Integrates **Chart.js** to generate interactive doughnut chart breakdowns of expenses by category.
- **Advanced Activity Ledger**: Filter transactions instantly by type (Income vs Expense), category, or perform full-text searches.
- **Server Data Persistence**: Powered by a **Node.js/Express** backend that stores data locally in a JSON file (`data.json`), ensuring your data is kept safe across server restarts.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, Vanilla CSS3 (Custom design tokens), Javascript (ES6+)
- **Backend**: Node.js, Express.js
- **Libraries**: Chart.js (Data visualization), Lucide Icons (Vector UI icons)
- **Database**: Local JSON-based file storage (`data.json`)

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your computer.

### Installation & Run

1. **Clone the repository**:
   ```bash
   git clone https://github.com/KrupaPatil19/Expense-tracker.git
   cd Expense-tracker
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   node server.js
   ```

4. **Open the web application**:
   Visit **[http://localhost:5000](http://localhost:5000)** in your web browser.

---

## 📂 Project Structure

```text
├── campus-cash-backend/ # Sub-directories (Reserved for deployment hooks)
├── node_modules/         # Node dependencies (gitignored)
├── app.js               # Frontend application core logic & chart configs
├── index.html           # Main HTML5 semantic landing structure
├── style.css            # Custom glassmorphic stylesheet & responsive styling
├── server.js            # Node.js/Express backend controller APIs
├── data.json            # Local transaction database (auto-generated, gitignored)
├── .gitignore           # Version control ignores
└── README.md            # Project documentation
```
