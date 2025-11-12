// LocalStorage utilities for budget data persistence

const BUDGET_KEY = "personalBudget_data";
const DEFAULT_CATEGORIES = [
    "Food & Dining",
    "Transportation",
    "Utilities",
    "Entertainment",
    "Shopping",
    "Health & Fitness",
    "Education",
    "Miscellaneous",
];

// Initialize default data structure
const defaultData = {
    monthlyBudget: 3000,
    categoryBudgets: {
        "Food & Dining": 400,
        Transportation: 300,
        Utilities: 200,
        Entertainment: 150,
        Shopping: 300,
        "Health & Fitness": 100,
        Education: 200,
        Miscellaneous: 350,
    },
    transactions: [],
    recurringTransactions: [],
};

/**
 * Get all budget data from localStorage
 */
export function getBudgetData() {
    if (typeof window === "undefined") return defaultData;

    try {
        const data = localStorage.getItem(BUDGET_KEY);
        return data ? JSON.parse(data) : defaultData;
    } catch (error) {
        console.error("Error reading from localStorage:", error);
        return defaultData;
    }
}

/**
 * Save budget data to localStorage
 */
export function saveBudgetData(data) {
    if (typeof window === "undefined") return;

    try {
        localStorage.setItem(BUDGET_KEY, JSON.stringify(data));
    } catch (error) {
        console.error("Error saving to localStorage:", error);
    }
}

/**
 * Clear all budget data
 */
export function clearBudgetData() {
    if (typeof window === "undefined") return;

    try {
        localStorage.removeItem(BUDGET_KEY);
    } catch (error) {
        console.error("Error clearing localStorage:", error);
    }
}

/**
 * Get transactions for a specific month
 */
export function getTransactionsForMonth(year, month) {
    const data = getBudgetData();
    return data.transactions.filter((tx) => {
        const txDate = new Date(tx.date);
        return txDate.getFullYear() === year && txDate.getMonth() === month;
    });
}

/**
 * Get spending by category for a month
 */
export function getSpendingByCategory(year, month) {
    const transactions = getTransactionsForMonth(year, month);
    const categorySpending = {};

    DEFAULT_CATEGORIES.forEach((cat) => {
        categorySpending[cat] = 0;
    });

    transactions.forEach((tx) => {
        if (categorySpending.hasOwnProperty(tx.category)) {
            categorySpending[tx.category] += tx.amount;
        }
    });

    return categorySpending;
}

export const CATEGORIES = DEFAULT_CATEGORIES;
