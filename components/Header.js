import Link from "next/link";
import { useRouter } from "next/router";
import styles from "../styles/Header.module.css";

export default function Header() {
    const router = useRouter();

    const isActive = (path) => router.pathname === path;

    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <div className={styles.logo}>
                    <h1>💰 Personal Budget Manager</h1>
                </div>
                <nav className={styles.nav}>
                    <Link
                        href="/"
                        className={isActive("/") ? styles.active : ""}
                    >
                        Dashboard
                    </Link>
                    <Link
                        href="/budget-setup"
                        className={
                            isActive("/budget-setup") ? styles.active : ""
                        }
                    >
                        Budget Setup
                    </Link>
                    <Link
                        href="/add-transaction"
                        className={
                            isActive("/add-transaction") ? styles.active : ""
                        }
                    >
                        Add Transaction
                    </Link>
                    <Link
                        href="/transactions"
                        className={
                            isActive("/transactions") ? styles.active : ""
                        }
                    >
                        Transactions
                    </Link>
                    <Link
                        href="/analytics"
                        className={isActive("/analytics") ? styles.active : ""}
                    >
                        Analytics
                    </Link>
                </nav>
            </div>
        </header>
    );
}
