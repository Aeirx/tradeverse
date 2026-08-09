import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { apiClient } from "../api/client";
import { useAuth } from "../context/useAuth";
import { useExecutionLog } from "../hooks/useExecutionLog";
import { useWallet } from "../hooks/useWallet";
import { useLivePrices } from "../hooks/useLivePrices";
import { useAiHealth } from "../hooks/useAiHealth";
import { useAlgoExecution } from "../hooks/useAlgoExecution";
import { useBot } from "../hooks/useBot";

import TopNav from "../components/layout/TopNav";

import Overview from "./dashboard/Overview";
import Markets from "./dashboard/Markets";
import PortfolioPage from "./dashboard/PortfolioPage";
import Engine from "./dashboard/Engine";
import Autopilot from "./dashboard/Autopilot";

export default function Dashboard() {
  const navigate = useNavigate();
  const { markUnauthenticated } = useAuth();

  // --- UI state ---
  const [page, setPage] = useState("overview");
  const [activeSymbol, setActiveSymbol] = useState("TSLA");

  // Display name captured at login (purely cosmetic).
  const username = useMemo(() => localStorage.getItem("tv_display_name") || "", []);

  // --- Algorithm weights ---
  const [sentimentWeight, setSentimentWeight] = useState(0.5);
  const [rsiWeight, setRsiWeight] = useState(0.3);
  const [maWeight, setMaWeight] = useState(0.2);
  const weights = useMemo(
    () => ({ sentiment: sentimentWeight, rsi: rsiWeight, ma: maWeight }),
    [sentimentWeight, rsiWeight, maWeight]
  );

  // --- Manual trade quantity ---
  const [tradeQuantity, setTradeQuantity] = useState(1);

  // --- Bot config ---
  const [isBotActive, setIsBotActive] = useState(false);
  const [botTargets, setBotTargets] = useState(["TSLA"]);
  const [stopLoss, setStopLoss] = useState(5);
  const [takeProfit, setTakeProfit] = useState(15);
  const [maxCapital, setMaxCapital] = useState(1000);

  // --- Hook composition (unchanged data layer) ---
  const { logs, addLog } = useExecutionLog();
  const { balance, portfolio, refresh: refreshWallet } = useWallet();
  const aiHealth = useAiHealth();

  // Live prices for: active symbol + every holding + every bot target
  const symbolSet = useMemo(() => {
    const set = new Set();
    if (activeSymbol) set.add(activeSymbol);
    for (const h of portfolio || []) if (h.stockSymbol) set.add(h.stockSymbol);
    for (const t of botTargets || []) set.add(t);
    return Array.from(set);
  }, [activeSymbol, portfolio, botTargets]);
  const { prices: livePrices } = useLivePrices(symbolSet);

  const { buy, sell, runAlgorithm, lastSignal, isRunning: isAlgoRunning } = useAlgoExecution({
    activeSymbol,
    weights,
    tradeQuantity,
    addLog,
    refreshWallet,
  });

  useBot({
    isActive: isBotActive,
    targets: botTargets,
    weights,
    maxCapital,
    stopLossPct: stopLoss,
    takeProfitPct: takeProfit,
    portfolio,
    livePrices,
    addLog,
    refreshWallet,
  });

  const toggleBotTarget = (sym) => {
    setBotTargets((prev) => (prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]));
    setActiveSymbol(sym);
  };

  const handleLogout = async () => {
    try {
      await apiClient.post("/api/v1/users/logout");
    } finally {
      localStorage.removeItem("tv_display_name");
      markUnauthenticated();
      navigate("/");
    }
  };

  const handleNavigate = (id) => {
    setPage(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink font-sans text-[15px] transition-colors duration-500">
      <TopNav
        page={page}
        onNavigate={handleNavigate}
        onNewOrder={() => handleNavigate("markets")}
        onLogout={handleLogout}
        balance={balance}
        username={username}
        livePrices={livePrices}
      />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-7 pt-10 pb-20">
        {page === "overview" && (
          <Overview
            username={username}
            balance={balance}
            portfolio={portfolio}
            livePrices={livePrices}
            aiHealth={aiHealth}
            lastSignal={lastSignal}
            isAlgoRunning={isAlgoRunning}
            logs={logs}
            onOpenEngine={() => handleNavigate("engine")}
          />
        )}
        {page === "markets" && (
          <Markets
            activeSymbol={activeSymbol}
            setActiveSymbol={setActiveSymbol}
            livePrices={livePrices}
            tradeQuantity={tradeQuantity}
            setTradeQuantity={setTradeQuantity}
            onBuy={buy}
            onSell={sell}
            logs={logs}
          />
        )}
        {page === "portfolio" && (
          <PortfolioPage balance={balance} portfolio={portfolio} livePrices={livePrices} />
        )}
        {page === "engine" && (
          <Engine
            activeSymbol={activeSymbol}
            weights={weights}
            setters={{
              sentiment: setSentimentWeight,
              rsi: setRsiWeight,
              ma: setMaWeight,
            }}
            lastSignal={lastSignal}
            isAlgoRunning={isAlgoRunning}
            onExecute={runAlgorithm}
            logs={logs}
          />
        )}
        {page === "autopilot" && (
          <Autopilot
            isBotActive={isBotActive}
            setIsBotActive={setIsBotActive}
            botTargets={botTargets}
            toggleBotTarget={toggleBotTarget}
            maxCapital={maxCapital}
            setMaxCapital={setMaxCapital}
            stopLoss={stopLoss}
            setStopLoss={setStopLoss}
            takeProfit={takeProfit}
            setTakeProfit={setTakeProfit}
            balance={balance}
            logs={logs}
          />
        )}

        <div className="mt-12 pt-[22px] border-t border-line-strong flex justify-between flex-wrap gap-2.5 font-mono text-[11px] text-faint">
          <span>tradeverse · paper trading simulator</span>
          <span>signals are simulated — not financial advice</span>
        </div>
      </main>
    </div>
  );
}
