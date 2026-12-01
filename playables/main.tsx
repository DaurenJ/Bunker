import { createRoot } from "react-dom/client";
import { GameApp } from "@/components/game-app";
import "./app.css";

createRoot(document.getElementById("root")!).render(<GameApp />);
