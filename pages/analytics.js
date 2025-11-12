import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Card from "../components/Card";
import { useBudget } from "../context/BudgetContext";
import {
    calculateTotalSpending,
    getCurrentMonth,
    getMonthName,
    formatCurrency,
    getPreviousMonths,
} from "../utils/calculations";
import { getTransactionsForMonth } from "../utils/localStorage";
import styles from "../styles/Analytics.module.css";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

export default function Analytics() {
    const { budgetData, isLoading } = useBudget();
    const [monthlyData, setMonthlyData] = useState([]);
    const { month, year } = getCurrentMonth();

    useEffect(() => {
        if (budgetData && !isLoading) {
            const months = getPreviousMonths(6);
            const data = months.reverse().map((m) => {
                const transactions = getTransactionsForMonth(m.year, m.month);
                const spending = calculateTotalSpending(transactions);
                return {
                    name: `${m.name.slice(0, 3)} ${m.year}`,
                    budget: budgetData.monthlyBudget,
                    spent: spending,
                    remaining: budgetData.monthlyBudget - spending,
                };
            });
            setMonthlyData(data);
        }
    }, [budgetData, isLoading]);

    const currentMonthTransactions = getTransactionsForMonth(year, month);
    const currentMonthSpending = calculateTotalSpending(
        currentMonthTransactions
    );
    const currentMonthRemaining =
        budgetData?.monthlyBudget - currentMonthSpending;

    // Category breakdown for current month
    const categorySpending = {};
    currentMonthTransactions.forEach((tx) => {
        if (!categorySpending[tx.category]) {
            categorySpending[tx.category] = 0;
        }
        categorySpending[tx.category] += tx.amount;
    });

    if (isLoading || !budgetData || monthlyData.length === 0) {
        return (
            <div className={styles.container}>
                <Header />
                <div className={styles.content}>
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    const spendingPercentage = Math.round(
        (currentMonthSpending / budgetData.monthlyBudget) * 100
    );

    return (
        <div className={styles.container}>
            <Header />
            <div className={styles.content}>
                <h1>Analytics</h1>

                {/* Current Month Summary */}
                <Card
                    title={`${getMonthName(month)} ${year} Summary`}
                    className={styles.card}
                >
                    <div className={styles.summaryGrid}>
                        <div className={styles.summaryCard}>
                            <span className={styles.label}>Monthly Budget</span>
                            <span className={styles.value}>
                                {formatCurrency(budgetData.monthlyBudget)}
                            </span>
                        </div>
                        <div className={styles.summaryCard}>
                            <span className={styles.label}>Total Spent</span>
                            <span className={`${styles.value} ${styles.spent}`}>
                                {formatCurrency(currentMonthSpending)}
                            </span>
                        </div>
                        <div className={styles.summaryCard}>
                            <span className={styles.label}>Remaining</span>
                            <span
                                className={`${styles.value} ${
                                    currentMonthRemaining >= 0
                                        ? styles.positive
                                        : styles.negative
                                }`}
                            >
                                {formatCurrency(currentMonthRemaining)}
                            </span>
                        </div>
                        <div className={styles.summaryCard}>
                            <span className={styles.label}>Budget Used</span>
                            <span className={styles.value}>
                                {spendingPercentage}%
                            </span>
                        </div>
                    </div>
                </Card>

                {/* Budget vs Spending Comparison */}
                <Card
                    title="Budget vs Spending (Last 6 Months)"
                    className={styles.card}
                >
                    <div className={styles.chartContainer}>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                    contentStyle={{ backgroundColor: "#fff" }}
                                />
                                <Legend />
                                <Bar
                                    dataKey="budget"
                                    fill="#45B7D1"
                                    name="Budget"
                                />
                                <Bar
                                    dataKey="spent"
                                    fill="#FF6B6B"
                                    name="Spent"
                                />
                                <Bar
                                    dataKey="remaining"
                                    fill="#98D8C8"
                                    name="Remaining"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Category Breakdown */}
                <Card
                    title="Current Month - Category Breakdown"
                    className={styles.card}
                >
                    {Object.entries(categorySpending).length === 0 ? (
                        <p className={styles.emptyMessage}>
                            No transactions this month
                        </p>
                    ) : (
                        <div className={styles.categoryTable}>
                            <div className={styles.categoryHeader}>
                                <span className={styles.categoryName}>
                                    Category
                                </span>
                                <span className={styles.categoryAmount}>
                                    Amount
                                </span>
                                <span className={styles.categoryPercent}>
                                    % of Spending
                                </span>
                            </div>
                            {Object.entries(categorySpending)
                                .sort((a, b) => b[1] - a[1])
                                .map(([category, amount]) => {
                                    const percentage = Math.round(
                                        (amount / currentMonthSpending) * 100
                                    );
                                    return (
                                        <div
                                            key={category}
                                            className={styles.categoryRow}
                                        >
                                            <span
                                                className={styles.categoryName}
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
                                            <div
                                                className={
                                                    styles.percentContainer
                                                }
                                            >
                                                <div
                                                    className={
                                                        styles.percentBar
                                                    }
                                                >
                                                    <div
                                                        className={
                                                            styles.percentFill
                                                        }
                                                        style={{
                                                            width: `${percentage}%`,
                                                        }}
                                                    />
                                                </div>
                                                <span
                                                    className={
                                                        styles.percentText
                                                    }
                                                >
                                                    {percentage}%
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    )}
                </Card>

                {/* Insights Card */}
                <Card title="Insights" className={styles.card}>
                    <div className={styles.insights}>
                        {spendingPercentage > 100 ? (
                            <div className={styles.insight}>
                                <span className={styles.icon}>⚠️</span>
                                <span>
                                    You've exceeded your budget by{" "}
                                    <strong>
                                        {formatCurrency(
                                            currentMonthSpending -
                                                budgetData.monthlyBudget
                                        )}
                                    </strong>
                                    !
                                </span>
                            </div>
                        ) : spendingPercentage > 80 ? (
                            <div className={styles.insight}>
                                <span className={styles.icon}>📊</span>
                                <span>
                                    You're using {spendingPercentage}% of your
                                    budget. Be mindful of remaining spending!
                                </span>
                            </div>
                        ) : (
                            <div className={styles.insight}>
                                <span className={styles.icon}>✅</span>
                                <span>
                                    Great job! You're on track with{" "}
                                    {spendingPercentage}% of your budget used.
                                </span>
                            </div>
                        )}

                        {Object.entries(categorySpending).length > 0 && (
                            <div className={styles.insight}>
                                <span className={styles.icon}>📌</span>
                                <span>
                                    Your top spending category is{" "}
                                    <strong>
                                        {
                                            Object.entries(
                                                categorySpending
                                            ).sort((a, b) => b[1] - a[1])[0][0]
                                        }
                                    </strong>
                                    .
                                </span>
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}
