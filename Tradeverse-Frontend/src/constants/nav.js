import { LayoutDashboard, ChartCandlestick, ChartPie, Cpu, Bot } from "lucide-react";

/** Dashboard pages: sidebar label + topbar title + nav icon. */
export const PAGES = [
  { id: "overview", label: "Overview", title: "Command deck", Icon: LayoutDashboard },
  { id: "markets", label: "Markets", title: "Markets", Icon: ChartCandlestick },
  { id: "portfolio", label: "Portfolio", title: "Portfolio", Icon: ChartPie },
  { id: "engine", label: "AI Engine", title: "AI engine", Icon: Cpu },
  { id: "autopilot", label: "Auto-pilot", title: "Auto-pilot", Icon: Bot },
];
