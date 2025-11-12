/**
 * Calculation utilities for budget and spending
 */

export function calculateTotalSpending(transactions) {
    return transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

export function calculateRemainingBudget(monthlyBudget, totalSpending) {
    return monthlyBudget - totalSpending;
}

export function calculateCategorySpending(transactions, category) {
    return transactions
        .filter((tx) => tx.category === category)
        .reduce((sum, tx) => sum + tx.amount, 0);
}

export function calculateSpendingByCategory(transactions) {
    const spending = {};

    transactions.forEach((tx) => {
        if (!spending[tx.category]) {
            spending[tx.category] = 0;
        }
        spending[tx.category] += tx.amount;
    });

    return spending;
}

export function getSpendingPercentage(spent, budget) {
    if (budget === 0) return 0;
    return Math.round((spent / budget) * 100);
}

export function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(amount);
}

export function getCurrentMonth() {
    const today = new Date();
    return {
        month: today.getMonth(),
        year: today.getFullYear(),
    };
}

export function getMonthName(monthIndex) {
    const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];
    return months[monthIndex];
}

export function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export function getPreviousMonths(count = 6) {
    const months = [];
    const today = new Date();

    for (let i = 0; i < count; i++) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
        months.push({
            month: date.getMonth(),
            year: date.getFullYear(),
            name: getMonthName(date.getMonth()),
        });
    }

    return months;
}
