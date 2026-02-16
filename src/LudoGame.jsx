import React, { useState, useCallback } from "react";
import "./Ludo.css";

// --- 1. GAME LOGIC ---
function useLudoLogic() {
  const [currentPlayer, setCurrentPlayer] = useState("red");
  const [dice, setDice] = useState(null);
  const [tokens, setTokens] = useState({
    red: [-1, -1, -1, -1],
    blue: [-1, -1, -1, -1],
    green: [-1, -1, -1, -1],
    yellow: [-1, -1, -1, -1],
  });
  const [scores, setScores] = useState({ red: 0, blue: 0, green: 0, yellow: 0 });

  const PLAYER_ORDER = ["red", "blue", "yellow", "green"];

  const rollDice = useCallback(() => {
    if (dice !== null) return;
    const newDice = Math.floor(Math.random() * 6) + 1;
    setDice(newDice);
    
    // Auto-skip if stuck in base
    const canMove = tokens[currentPlayer].some(pos => pos !== -1 || newDice === 6);
    if (!canMove) {
      setTimeout(() => {
        setDice(null);
        setCurrentPlayer(prev => PLAYER_ORDER[(PLAYER_ORDER.indexOf(prev) + 1) % 4]);
      }, 1000);
    }
  }, [dice, tokens, currentPlayer]);

  const moveToken = (tokenIndex) => {
    if (dice === null) return;
    const newTokens = { ...tokens };
    const currentPos = newTokens[currentPlayer][tokenIndex];

    if (currentPos === -1 && dice === 6) newTokens[currentPlayer][tokenIndex] = 0;
    else if (currentPos >= 0) newTokens[currentPlayer][tokenIndex] += dice;

    setTokens(newTokens);
    setDice(null);
    setCurrentPlayer(prev => PLAYER_ORDER[(PLAYER_ORDER.indexOf(prev) + 1) % 4]);
  };

  return { currentPlayer, dice, rollDice, moveToken, tokens, scores };
}

// --- 2. THE BOARD ---
const LudoBoard = ({ tokens, moveToken, currentPlayer }) => {
  const renderCell = (r, c) => {
    let cellClass = "cell";
    if (r < 6 && c < 6) cellClass += " red-base";
    else if (r < 6 && c > 8) cellClass += " blue-base";
    else if (r > 8 && c < 6) cellClass += " yellow-base";
    else if (r > 8 && c > 8) cellClass += " green-base";
    else if (r >= 6 && r <= 8 && c >= 6 && c <= 8) cellClass += " home-zone";

    return (
      <div key={`${r}-${c}`} className={cellClass}>
        {Object.entries(tokens).map(([color, positions]) => 
          positions.map((pos, idx) => {
            // Simplified placement for visibility
            const isBase = (color === "red" && r === 2 && c === 2) || 
                           (color === "blue" && r === 2 && c === 12) ||
                           (color === "yellow" && r === 12 && c === 2) ||
                           (color === "green" && r === 12 && c === 12);
            
            if (pos === -1 && isBase) {
              return <div key={idx} className={`token ${color} active-glow`} onClick={() => currentPlayer === color && moveToken(idx)} />;
            }
            return null;
          })
        )}
      </div>
    );
  };

  const grid = [];
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      grid.push(renderCell(r, c));
    }
  }
  return <div className="board-grid">{grid}</div>;
};

// --- 3. MAIN UI ---
export default function LudoGame() {
  const { currentPlayer, dice, rollDice, moveToken, tokens, scores } = useLudoLogic();
  const [isRolling, setIsRolling] = useState(false);

  const handleRoll = () => {
    setIsRolling(true);
    setTimeout(() => { rollDice(); setIsRolling(false); }, 600);
  };

  return (
    <div className="ludo-container">
      <header className="header glass">
        <div className="logo">🎯 LUDO<span>PRO</span></div>
      </header>

      {/* LEADERBOARD IS BACK */}
      <div className="leaderboard-container">
        {Object.entries(scores).map(([p, s]) => (
          <div key={p} className={`score-card ${p} ${currentPlayer === p ? "active-glow" : ""}`}>
            <span className="player-name">{p.toUpperCase()}</span>
            <span className="score-number">{s}/4</span>
          </div>
        ))}
      </div>

      <div className="status-area">
        <div className={`player-card ${currentPlayer} active-glow`}>
          <span>{currentPlayer.toUpperCase()}'S TURN</span>
        </div>
        <div className={`dice-box ${isRolling ? "rolling" : ""}`}>
          {isRolling ? "🎲" : (dice || "?")}
        </div>
      </div>

      <main className="board-wrapper">
        <div className="board-elevation">
          <LudoBoard tokens={tokens} moveToken={moveToken} currentPlayer={currentPlayer} />
        </div>
      </main>

      {/* ROLL BUTTON IS BACK */}
      <footer className="controls-bar glass">
        <button className="btn-roll-3d" onClick={handleRoll} disabled={dice !== null || isRolling}>
          {isRolling ? "ROLLING..." : "ROLL DICE"}
        </button>
        <button className="btn-reset" onClick={() => window.location.reload()}>RESET</button>
      </footer>
    </div>
  );
}