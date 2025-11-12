import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Card from "../components/Card";
import { useBudget } from "../context/BudgetContext";
import { CATEGORIES } from "../utils/localStorage";
import { formatCurrency } from "../utils/calculations";
import styles from "../styles/BudgetSetup.module.css";

export default function BudgetSetup() {
    const { budgetData, isLoading, updateMonthlyBudget, updateCategoryBudget } =
        useBudget();
    const [totalBudget, setTotalBudget] = useState("");
    const [categoryBudgets, setCategoryBudgets] = useState({});
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        if (budgetData && !isLoading) {
            setTotalBudget(budgetData.monthlyBudget.toString());
            setCategoryBudgets({ ...budgetData.categoryBudgets });
        }
    }, [budgetData, isLoading]);

    const handleTotalBudgetChange = (e) => {
        setTotalBudget(e.target.value);
    };

    const handleCategoryChange = (category, value) => {
        setCategoryBudgets((prev) => ({
            ...prev,
            [category]: parseFloat(value) || 0,
        }));
    };

    const handleSaveBudget = () => {
        const amount = parseFloat(totalBudget);
        if (isNaN(amount) || amount <= 0) {
            alert("Please enter a valid budget amount");
            return;
        }

        updateMonthlyBudget(amount);
        setSuccessMessage("Monthly budget updated successfully!");
        setTimeout(() => setSuccessMessage(""), 3000);
    };

    const handleSaveCategoryBudget = (category) => {
        const amount = categoryBudgets[category];
        if (isNaN(amount) || amount < 0) {
            alert("Please enter a valid amount");
            return;
        }

        updateCategoryBudget(category, amount);
        setSuccessMessage(`${category} budget updated!`);
        setTimeout(() => setSuccessMessage(""), 3000);
    };

    const handleSaveAllCategories = () => {
        Object.entries(categoryBudgets).forEach(([category, amount]) => {
            if (!isNaN(amount) && amount >= 0) {
                updateCategoryBudget(category, amount);
            }
        });
        setSuccessMessage("All category budgets updated!");
        setTimeout(() => setSuccessMessage(""), 3000);
    };

    const totalCategoryBudget = Object.values(categoryBudgets).reduce(
        (sum, val) => sum + val,
        0
    );

    if (isLoading) {
        return (
            <div className={styles.container}>
                <Header />
                <div className={styles.content}>
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <Header />
            <div className={styles.content}>
                <h1>Budget Setup</h1>

                {successMessage && (
                    <div className={styles.successMessage}>
                        {successMessage}
                    </div>
                )}

                {/* Monthly Budget Card */}
                <Card title="Monthly Budget" className={styles.card}>
                    <div className={styles.budgetInput}>
                        <label htmlFor="totalBudget">
                            Total Monthly Budget ($)
                        </label>
                        <div className={styles.inputGroup}>
                            <input
                                id="totalBudget"
                                type="number"
                                value={totalBudget}
                                onChange={handleTotalBudgetChange}
                                placeholder="3000"
                                step="50"
                                min="0"
                            />
                            <button
                                onClick={handleSaveBudget}
                                className={styles.saveBtn}
                            >
                                Save Budget
                            </button>
                        </div>
                    </div>
                </Card>

                {/* Category Budgets Card */}
                <Card title="Category Budgets" className={styles.card}>
                    <div className={styles.categoryGrid}>
                        {CATEGORIES.map((category) => (
                            <div
                                key={category}
                                className={styles.categoryInput}
                            >
                                <label htmlFor={category}>{category}</label>
                                <div className={styles.inputGroup}>
                                    <span className={styles.currency}>$</span>
                                    <input
                                        id={category}
                                        type="number"
                                        value={categoryBudgets[category] || ""}
                                        onChange={(e) =>
                                            handleCategoryChange(
                                                category,
                                                e.target.value
                                            )
                                        }
                                        placeholder="0"
                                        step="10"
                                        min="0"
                                    />
                                    <button
                                        onClick={() =>
                                            handleSaveCategoryBudget(category)
                                        }
                                        className={styles.updateBtn}
                                    >
                                        ✓
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className={styles.summary}>
                        <div className={styles.summaryRow}>
                            <span>Total Category Budgets:</span>
                            <span className={styles.summaryAmount}>
                                {formatCurrency(totalCategoryBudget)}
                            </span>
                        </div>
                        <div
                            className={`${styles.summaryRow} ${
                                totalCategoryBudget <= totalBudget
                                    ? styles.ok
                                    : styles.warning
                            }`}
                        >
                            <span>Unallocated:</span>
                            <span className={styles.summaryAmount}>
                                {formatCurrency(
                                    totalBudget - totalCategoryBudget
                                )}
                            </span>
                        </div>
                        <button
                            onClick={handleSaveAllCategories}
                            className={styles.saveAllBtn}
                        >
                            Save All Categories
                        </button>
                    </div>
                </Card>

                {/* Tips Card */}
                <Card title="Tips" className={styles.card}>
                    <ul className={styles.tips}>
                        <li>
                            <strong>Pro Tip:</strong> Allocate your total
                            monthly budget across categories. You don't need to
                            use the entire budget.
                        </li>
                        <li>
                            If you allocated categories exceed your total
                            budget, you'll see a warning.
                        </li>
                        <li>
                            Adjust category budgets as needed based on your
                            spending patterns.
                        </li>
                        <li>
                            Use the Analytics page to compare your actual
                            spending vs. your budget.
                        </li>
                    </ul>
                </Card>
            </div>
        </div>
    );
}
