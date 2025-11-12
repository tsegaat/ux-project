import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "../components/Header";
import Card from "../components/Card";
import { useBudget } from "../context/BudgetContext";
import {
    calculateTotalSpending,
    calculateRemainingBudget,
    getCurrentMonth,
    getMonthName,
    formatCurrency,
    calculateSpendingByCategory,
} from "../utils/calculations";
import { getTransactionsForMonth } from "../utils/localStorage";
import styles from "../styles/Dashboard.module.css";
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Legend,
    Tooltip,
} from "recharts";

const COLORS = [
    "#FF6B6B",
    "#4ECDC4",
    "#45B7D1",
    "#FFA07A",
    "#98D8C8",
    "#F7DC6F",
    "#BB8FCE",
    "#85C1E2",
];

export default function Dashboard() {
    const { budgetData, isLoading, processRecurringTransactions } = useBudget();
    const [currentMonthData, setCurrentMonthData] = useState(null);

    useEffect(() => {
        if (budgetData && !isLoading) {
            // Process recurring transactions first
            processRecurringTransactions();

            const { month, year } = getCurrentMonth();
            const monthTransactions = getTransactionsForMonth(year, month);
            const totalSpending = calculateTotalSpending(monthTransactions);
            const remaining = calculateRemainingBudget(
                budgetData.monthlyBudget,
                totalSpending
            );
            const spendingByCategory =
                calculateSpendingByCategory(monthTransactions);

            setCurrentMonthData({
                month,
                year,
                transactions: monthTransactions,
                totalSpending,
                remaining,
                spendingByCategory,
            });
        }
    }, [budgetData, isLoading]);

    if (isLoading || !currentMonthData) {
        return (
            <div className={styles.container}>
                <Header />
                <div className={styles.content}>
                    <p>Loading budget data...</p>
                </div>
            </div>
        );
    }

    const spendingPercentage = Math.round(
        (currentMonthData.totalSpending / budgetData.monthlyBudget) * 100
    );

    // Prepare data for pie chart
    const chartData = Object.entries(currentMonthData.spendingByCategory)
        .filter(([, amount]) => amount > 0)
        .map(([category, amount]) => ({
            name: category,
            value: amount,
        }));

    return (
        <div className={styles.container}>
            <Header />
            <div className={styles.content}>
                <div className={styles.topSection}>
                    <h1>
                        {getMonthName(currentMonthData.month)}{" "}
                        {currentMonthData.year}
                    </h1>
                </div>

                <div className={styles.grid}>
                    {/* Budget Overview Card */}
                    <Card
                        title="Budget Overview"
                        className={styles.overviewCard}
                    >
                        <div className={styles.overview}>
                            <div className={styles.stat}>
                                <span className={styles.label}>
                                    Monthly Budget
                                </span>
                                <span className={styles.value}>
                                    {formatCurrency(budgetData.monthlyBudget)}
                                </span>
                            </div>
                            <div className={styles.stat}>
                                <span className={styles.label}>
                                    Total Spending
                                </span>
                                <span
                                    className={`${styles.value} ${styles.spending}`}
                                >
                                    {formatCurrency(
                                        currentMonthData.totalSpending
                                    )}
                                </span>
                            </div>
                            <div className={styles.stat}>
                                <span className={styles.label}>Remaining</span>
                                <span
                                    className={`${styles.value} ${
                                        currentMonthData.remaining >= 0
                                            ? styles.positive
                                            : styles.negative
                                    }`}
                                >
                                    {formatCurrency(currentMonthData.remaining)}
                                </span>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className={styles.progressSection}>
                            <div className={styles.progressLabel}>
                                <span>Budget Used: {spendingPercentage}%</span>
                            </div>
                            <div className={styles.progressBar}>
                                <div
                                    className={`${styles.progress} ${
                                        spendingPercentage > 100
                                            ? styles.over
                                            : ""
                                    }`}
                                    style={{
                                        width: `${Math.min(
                                            spendingPercentage,
                                            100
                                        )}%`,
                                    }}
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Spending by Category Pie Chart */}
                    {chartData.length > 0 && (
                        <Card
                            title="Spending by Category"
                            className={styles.chartCard}
                        >
                            <div className={styles.chartContainer}>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={2}
                                            dataKey="value"
                                        >
                                            {chartData.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={
                                                        COLORS[
                                                            index %
                                                                COLORS.length
                                                        ]
                                                    }
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            formatter={(value) =>
                                                formatCurrency(value)
                                            }
                                            contentStyle={{
                                                backgroundColor: "#fff",
                                            }}
                                        />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Category Breakdown */}
                            <div className={styles.categoryBreakdown}>
                                {Object.entries(
                                    currentMonthData.spendingByCategory
                                )
                                    .filter(([, amount]) => amount > 0)
                                    .map(([category, amount], index) => (
                                        <div
                                            key={category}
                                            className={styles.categoryItem}
                                        >
                                            <div
                                                className={styles.categoryColor}
                                            >
                                                <div
                                                    style={{
                                                        backgroundColor:
                                                            COLORS[
                                                                index %
                                                                    COLORS.length
                                                            ],
                                                    }}
                                                />
                                            </div>
                                            <div
                                                className={
                                                    styles.categoryDetails
                                                }
                                            >
                                                <span
                                                    className={
                                                        styles.categoryName
                                                    }
                                                >
                                                    {category}
                                                </span>
                                                <span
                                                    className={
                                                        styles.categoryAmount
                                                    }
                                                >
                                                    {formatCurrency(amount)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </Card>
                    )}
                </div>

                {/* Quick Actions */}
                <Card title="Quick Actions" className={styles.actionsCard}>
                    <div className={styles.actions}>
                        <Link href="/budget-setup">⚙️ Set Budget</Link>
                        <Link href="/add-transaction">➕ Add Transaction</Link>
                        <Link href="/transactions">📋 View Transactions</Link>
                        <Link href="/analytics">📊 Analytics</Link>
                    </div>
                </Card>

                {/* Recent Transactions Preview */}
                {currentMonthData.transactions.length > 0 && (
                    <Card
                        title="Recent Transactions"
                        className={styles.recentCard}
                    >
                        <div className={styles.transactionsList}>
                            {currentMonthData.transactions
                                .slice(-5)
                                .map((tx) => (
                                    <div
                                        key={tx.id}
                                        className={styles.transactionItem}
                                    >
                                        <div className={styles.txInfo}>
                                            <span className={styles.txCategory}>
                                                {tx.category}
                                            </span>
                                            <span className={styles.txDate}>
                                                {tx.date}
                                            </span>
                                        </div>
                                        <span className={styles.txAmount}>
                                            -{formatCurrency(tx.amount)}
                                        </span>
                                    </div>
                                ))}
                        </div>
                        <Link href="/transactions">
                            <a className={styles.viewAll}>
                                View All Transactions →
                            </a>
                        </Link>
                    </Card>
                )}
            </div>
        </div>
    );
}
