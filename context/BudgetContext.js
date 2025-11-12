import React, { createContext, useContext, useState, useEffect } from "react";
import {
    getBudgetData,
    saveBudgetData,
    CATEGORIES,
} from "../utils/localStorage";

const BudgetContext = createContext();

export function BudgetProvider({ children }) {
    const [budgetData, setBudgetData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Load data from localStorage on mount
    useEffect(() => {
        const data = getBudgetData();
        setBudgetData(data);
        setIsLoading(false);
    }, []);

    // Save to localStorage whenever data changes
    useEffect(() => {
        if (budgetData && !isLoading) {
            saveBudgetData(budgetData);
        }
    }, [budgetData, isLoading]);

    const updateMonthlyBudget = (amount) => {
        setBudgetData((prev) => ({
            ...prev,
            monthlyBudget: amount,
        }));
    };

    const updateCategoryBudget = (category, amount) => {
        setBudgetData((prev) => ({
            ...prev,
            categoryBudgets: {
                ...prev.categoryBudgets,
                [category]: amount,
            },
        }));
    };

    const addTransaction = (transaction) => {
        const newTransaction = {
            id: Date.now().toString(),
            date: transaction.date,
            category: transaction.category,
            amount: parseFloat(transaction.amount),
            notes: transaction.notes || "",
            recurring: false,
        };

        setBudgetData((prev) => ({
            ...prev,
            transactions: [...prev.transactions, newTransaction],
        }));

        return newTransaction.id;
    };

    const updateTransaction = (id, updates) => {
        setBudgetData((prev) => ({
            ...prev,
            transactions: prev.transactions.map((tx) =>
                tx.id === id
                    ? {
                          ...tx,
                          ...updates,
                          amount: updates.amount
                              ? parseFloat(updates.amount)
                              : tx.amount,
                      }
                    : tx
            ),
        }));
    };

    const deleteTransaction = (id) => {
        setBudgetData((prev) => ({
            ...prev,
            transactions: prev.transactions.filter((tx) => tx.id !== id),
        }));
    };

    const addRecurringTransaction = (transaction) => {
        const newRecurring = {
            id: Date.now().toString(),
            category: transaction.category,
            amount: parseFloat(transaction.amount),
            frequency: transaction.frequency, // 'weekly' or 'monthly'
            nextDue: new Date(transaction.nextDue),
            notes: transaction.notes || "",
        };

        setBudgetData((prev) => ({
            ...prev,
            recurringTransactions: [
                ...prev.recurringTransactions,
                newRecurring,
            ],
        }));

        return newRecurring.id;
    };

    const deleteRecurringTransaction = (id) => {
        setBudgetData((prev) => ({
            ...prev,
            recurringTransactions: prev.recurringTransactions.filter(
                (rt) => rt.id !== id
            ),
        }));
    };

    // Process recurring transactions - create new transactions if due
    const processRecurringTransactions = () => {
        if (!budgetData) return;

        const today = new Date();
        const updated = { ...budgetData };
        let hasChanges = false;

        updated.recurringTransactions.forEach((recurring) => {
            const nextDue = new Date(recurring.nextDue);

            if (nextDue <= today) {
                // Create new transaction
                const newTransaction = {
                    id: Date.now().toString() + Math.random(),
                    date: today.toISOString().split("T")[0],
                    category: recurring.category,
                    amount: recurring.amount,
                    notes: `${recurring.notes} (Recurring)`,
                    recurring: true,
                };

                updated.transactions.push(newTransaction);

                // Update nextDue
                const next = new Date(nextDue);
                if (recurring.frequency === "weekly") {
                    next.setDate(next.getDate() + 7);
                } else if (recurring.frequency === "monthly") {
                    next.setMonth(next.getMonth() + 1);
                }
                recurring.nextDue = next;
                hasChanges = true;
            }
        });

        if (hasChanges) {
            setBudgetData(updated);
        }
    };

    const value = {
        budgetData,
        isLoading,
        updateMonthlyBudget,
        updateCategoryBudget,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addRecurringTransaction,
        deleteRecurringTransaction,
        processRecurringTransactions,
    };

    return (
        <BudgetContext.Provider value={value}>
            {children}
        </BudgetContext.Provider>
    );
}

export function useBudget() {
    const context = useContext(BudgetContext);
    if (!context) {
        throw new Error("useBudget must be used within BudgetProvider");
    }
    return context;
}
