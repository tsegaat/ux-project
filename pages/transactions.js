import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Card from "../components/Card";
import { useBudget } from "../context/BudgetContext";
import { CATEGORIES } from "../utils/localStorage";
import {
    getMonthName,
    formatCurrency,
    formatDate,
    getCurrentMonth,
} from "../utils/calculations";
import { getTransactionsForMonth } from "../utils/localStorage";
import styles from "../styles/Transactions.module.css";

export default function Transactions() {
    const { budgetData, isLoading, deleteTransaction, updateTransaction } =
        useBudget();
    const { month, year } = getCurrentMonth();
    const [transactions, setTransactions] = useState([]);
    const [filterCategory, setFilterCategory] = useState("All");
    const [editingId, setEditingId] = useState(null);
    const [editFormData, setEditFormData] = useState(null);

    useEffect(() => {
        if (budgetData && !isLoading) {
            const monthTransactions = getTransactionsForMonth(year, month);
            setTransactions(monthTransactions);
        }
    }, [budgetData, isLoading]);

    const filteredTransactions =
        filterCategory === "All"
            ? transactions
            : transactions.filter((tx) => tx.category === filterCategory);

    const totalSpending = filteredTransactions.reduce(
        (sum, tx) => sum + tx.amount,
        0
    );

    const handleEdit = (transaction) => {
        setEditingId(transaction.id);
        setEditFormData({ ...transaction });
    };

    const handleSaveEdit = (id) => {
        if (editFormData && editFormData.amount > 0) {
            updateTransaction(id, editFormData);
            setEditingId(null);
            setEditFormData(null);
        }
    };

    const handleCancel = () => {
        setEditingId(null);
        setEditFormData(null);
    };

    const handleDelete = (id) => {
        if (confirm("Are you sure you want to delete this transaction?")) {
            deleteTransaction(id);
        }
    };

    const handleEditFieldChange = (field, value) => {
        setEditFormData((prev) => ({
            ...prev,
            [field]: field === "amount" ? parseFloat(value) || 0 : value,
        }));
    };

    if (isLoading || !budgetData) {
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
                <h1>Transactions</h1>

                <Card
                    title={`${getMonthName(month)} ${year}`}
                    className={styles.card}
                >
                    {/* Filter Section */}
                    <div className={styles.filterSection}>
                        <div className={styles.filterGroup}>
                            <label htmlFor="categoryFilter">
                                Filter by Category:
                            </label>
                            <select
                                id="categoryFilter"
                                value={filterCategory}
                                onChange={(e) =>
                                    setFilterCategory(e.target.value)
                                }
                            >
                                <option value="All">All Categories</option>
                                {CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className={styles.summary}>
                            <span>Total: {formatCurrency(totalSpending)}</span>
                        </div>
                    </div>

                    {/* Transactions List */}
                    {filteredTransactions.length === 0 ? (
                        <div className={styles.emptyState}>
                            <p>No transactions found for this month.</p>
                        </div>
                    ) : (
                        <div className={styles.tableContainer}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Category</th>
                                        <th>Amount</th>
                                        <th>Notes</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTransactions.map((tx) => (
                                        <tr key={tx.id} className={styles.row}>
                                            {editingId === tx.id ? (
                                                <>
                                                    <td>
                                                        <input
                                                            type="date"
                                                            value={
                                                                editFormData.date
                                                            }
                                                            onChange={(e) =>
                                                                handleEditFieldChange(
                                                                    "date",
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            className={
                                                                styles.editInput
                                                            }
                                                        />
                                                    </td>
                                                    <td>
                                                        <select
                                                            value={
                                                                editFormData.category
                                                            }
                                                            onChange={(e) =>
                                                                handleEditFieldChange(
                                                                    "category",
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            className={
                                                                styles.editInput
                                                            }
                                                        >
                                                            {CATEGORIES.map(
                                                                (cat) => (
                                                                    <option
                                                                        key={
                                                                            cat
                                                                        }
                                                                        value={
                                                                            cat
                                                                        }
                                                                    >
                                                                        {cat}
                                                                    </option>
                                                                )
                                                            )}
                                                        </select>
                                                    </td>
                                                    <td>
                                                        <input
                                                            type="number"
                                                            value={
                                                                editFormData.amount
                                                            }
                                                            onChange={(e) =>
                                                                handleEditFieldChange(
                                                                    "amount",
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            className={
                                                                styles.editInput
                                                            }
                                                            step="0.01"
                                                            min="0"
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            type="text"
                                                            value={
                                                                editFormData.notes
                                                            }
                                                            onChange={(e) =>
                                                                handleEditFieldChange(
                                                                    "notes",
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            className={
                                                                styles.editInput
                                                            }
                                                        />
                                                    </td>
                                                    <td>
                                                        <div
                                                            className={
                                                                styles.actions
                                                            }
                                                        >
                                                            <button
                                                                onClick={() =>
                                                                    handleSaveEdit(
                                                                        tx.id
                                                                    )
                                                                }
                                                                className={`${styles.btn} ${styles.save}`}
                                                            >
                                                                ✓
                                                            </button>
                                                            <button
                                                                onClick={
                                                                    handleCancel
                                                                }
                                                                className={`${styles.btn} ${styles.cancel}`}
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td>
                                                        {formatDate(tx.date)}
                                                    </td>
                                                    <td>
                                                        <span
                                                            className={
                                                                styles.category
                                                            }
                                                        >
                                                            {tx.category}
                                                        </span>
                                                    </td>
                                                    <td
                                                        className={
                                                            styles.amount
                                                        }
                                                    >
                                                        {formatCurrency(
                                                            tx.amount
                                                        )}
                                                    </td>
                                                    <td
                                                        className={styles.notes}
                                                    >
                                                        {tx.notes}
                                                    </td>
                                                    <td>
                                                        <div
                                                            className={
                                                                styles.actions
                                                            }
                                                        >
                                                            <button
                                                                onClick={() =>
                                                                    handleEdit(
                                                                        tx
                                                                    )
                                                                }
                                                                className={`${styles.btn} ${styles.edit}`}
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        tx.id
                                                                    )
                                                                }
                                                                className={`${styles.btn} ${styles.delete}`}
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
