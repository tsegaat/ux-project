import "../styles/globals.css";
import { BudgetProvider } from "../context/BudgetContext";

function MyApp({ Component, pageProps }) {
    return (
        <BudgetProvider>
            <Component {...pageProps} />
        </BudgetProvider>
    );
}

export default MyApp;
