import React, { useState } from "react";
import Header from "../components/Header";
import Card from "../components/Card";
import { useBudget } from "../context/BudgetContext";
import { CATEGORIES } from "../utils/localStorage";
import styles from "../styles/AddTransaction.module.css";

export default function AddTransaction() {
    const { addTransaction, addRecurringTransaction } = useBudget();
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split("T")[0],
        category: CATEGORIES[0],
        amount: "",
        notes: "",
        isRecurring: false,
        frequency: "monthly",
    });
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const validateForm = () => {
        if (!formData.amount || parseFloat(formData.amount) <= 0) {
            setErrorMessage("Please enter a valid amount");
            return false;
        }
        if (!formData.category) {
            setErrorMessage("Please select a category");
            return false;
        }
        if (!formData.date) {
            setErrorMessage("Please select a date");
            return false;
        }
        return true;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        if (!validateForm()) {
            return;
        }

        if (formData.isRecurring) {
            addRecurringTransaction({
                category: formData.category,
                amount: formData.amount,
                frequency: formData.frequency,
                nextDue: formData.date,
                notes: formData.notes,
            });
            setSuccessMessage(
                `Recurring transaction added! (${formData.frequency})`
            );
        } else {
            addTransaction({
                date: formData.date,
                category: formData.category,
                amount: formData.amount,
                notes: formData.notes,
            });
            setSuccessMessage("Transaction added successfully!");
        }

        // Reset form
        setFormData({
            date: new Date().toISOString().split("T")[0],
            category: CATEGORIES[0],
            amount: "",
            notes: "",
            isRecurring: false,
            frequency: "monthly",
        });

        setTimeout(() => setSuccessMessage(""), 3000);
    };

    return (
        <div className={styles.container}>
            <Header />
            <div className={styles.content}>
                <h1>Add Transaction</h1>

                {successMessage && (
                    <div className={styles.successMessage}>
                        {successMessage}
                    </div>
                )}
                {errorMessage && (
                    <div className={styles.errorMessage}>{errorMessage}</div>
                )}

                <Card title="New Transaction" className={styles.card}>
                    <form onSubmit={handleSubmit} className={styles.form}>
                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label htmlFor="date">Date</label>
                                <input
                                    id="date"
                                    type="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="category">Category</label>
                                <select
                                    id="category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    required
                                >
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label htmlFor="amount">Amount ($)</label>
                                <input
                                    id="amount"
                                    type="number"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleInputChange}
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="notes">Notes (Optional)</label>
                                <input
                                    id="notes"
                                    type="text"
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleInputChange}
                                    placeholder="Add notes..."
                                />
                            </div>
                        </div>

                        {/* Recurring Section */}
                        <div className={styles.recurringSection}>
                            <label className={styles.checkboxLabel}>
                                <input
                                    type="checkbox"
                                    name="isRecurring"
                                    checked={formData.isRecurring}
                                    onChange={handleInputChange}
                                />
                                <span>Make this a recurring transaction</span>
                            </label>

                            {formData.isRecurring && (
                                <div className={styles.frequencyGroup}>
                                    <label htmlFor="frequency">Frequency</label>
                                    <select
                                        id="frequency"
                                        name="frequency"
                                        value={formData.frequency}
                                        onChange={handleInputChange}
                                    >
                                        <option value="weekly">Weekly</option>
                                        <option value="monthly">Monthly</option>
                                    </select>
                                </div>
                            )}
                        </div>

                        <button type="submit" className={styles.submitBtn}>
                            Add Transaction
                        </button>
                    </form>
                </Card>

                {/* Example Card */}
                <Card title="Example" className={styles.card}>
                    <div className={styles.example}>
                        <p>
                            <strong>One-time transaction:</strong> Record a
                            single expense like a restaurant meal.
                        </p>
                        <p>
                            <strong>Recurring transaction:</strong> Set up
                            monthly subscription fees, regular bills, or weekly
                            grocery spending.
                        </p>
                        <p>
                            Recurring transactions will automatically create new
                            entries each period!
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
}
