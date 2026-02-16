import React, { useEffect, useState, useCallback } from "react";
import LudoBoard from "./LudoBoard.jsx";
import Leaderboard from "./Leaderboard.jsx";
import "./Ludo.css";

// --- LOGIC ENGINE (Formerly useLudoLogic) ---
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
  const [winner, setWinner] = useState(null);

  const SAFE_CELLS = [1, 9, 14, 22, 27, 35, 40, 48];
  const PLAYER_ORDER = ["red", "blue", "yellow", "green"];

  const rollDice = useCallback(() => {
    if (dice !== null) return;
    const newDice = Math.floor(Math.random() * 6) + 1;
    setDice(newDice);
    
    const canMove = tokens[currentPlayer].some(pos => pos !== -1 || newDice === 6);
    if (!canMove) {
      setTimeout(() => {
        setDice(null);
        const currentIndex = PLAYER_ORDER.indexOf(currentPlayer);
        setCurrentPlayer(PLAYER_ORDER[(currentIndex + 1) % 4]);
      }, 1000);
    }
  }, [dice, tokens, currentPlayer]);

  const moveToken = (tokenIndex) => {
    if (dice === null || winner) return;

    let currentPos = tokens[currentPlayer][tokenIndex];
    const updatedTokens = { ...tokens };

    if (currentPos === -1) {
      if (dice === 6) {
        updatedTokens[currentPlayer][tokenIndex] = getStartingPos(currentPlayer);
        setTokens(updatedTokens);
        setDice(null);
        return;
      }
      return;
    }

    const newPos = currentPos + dice;
    if (newPos > 57) return;

    updatedTokens[currentPlayer][tokenIndex] = newPos;

    if (newPos === 57) {
      const newScores = { ...scores, [currentPlayer]: scores[currentPlayer] + 1 };
      setScores(newScores);
      if (newScores[currentPlayer] === 4) setWinner(currentPlayer);
    }

    setTokens(updatedTokens);
    setDice(null);
    const currentIndex = PLAYER_ORDER.indexOf(currentPlayer);
    setCurrentPlayer(PLAYER_ORDER[(currentIndex + 1) % 4]);
  };

  const getStartingPos = (color) => {
    if (color === "red") return 1;
    if (color === "blue") return 14;
    if (color === "yellow") return 27;
    return 40;
  };

  return { currentPlayer, dice, rollDice, moveToken, tokens, winner, scores, SAFE_CELLS };
}

// --- MAIN UI COMPONENT ---
export default function LudoGame() {
  const { currentPlayer, dice, rollDice, moveToken, tokens, winner, scores, SAFE_CELLS } = useLudoLogic();
  const [isRolling, setIsRolling] = useState(false);

  const handleRoll = () => {
    setIsRolling(true);
    setTimeout(() => {
      rollDice();
      setIsRolling(false);
    }, 600);
  };

  return (
    <div className="ludo-container">
      <header className="header glass">
        <div className="logo">🎯 LUDO<span>PRO</span></div>
        <button onClick={() => document.documentElement.requestFullscreen()} className="fs-button">⛶ FULLSCREEN</button>
      </header>

      <Leaderboard scores={scores} currentPlayer={currentPlayer} />

      <div className="status-area">
        <div className={`player-card ${currentPlayer} active-glow`}>
          <div className="info">
            <span className="label">TURN</span>
            <span className="name">{currentPlayer.toUpperCase()}</span>
          </div>
          {dice && <div className="dice-result neon-text">🎲 {dice}</div>}
        </div>
        
        <div className={`dice-box ${isRolling ? 'rolling' : ''}`}>
          {isRolling ? "●" : (dice ?? "?")}
        </div>
      </div>

      {winner && (
        <div className="win-banner glass">
          <div className="winner-content card-3d">
            <h1>🏆 {winner.toUpperCase()} VICTORIOUS</h1>
            <button className="btn-roll-3d" onClick={() => window.location.reload()}>REMATCH</button>
          </div>
        </div>
      )}

      <main className="board-wrapper">
        <div className="board-elevation">
          <LudoBoard
            tokens={tokens}
            moveToken={moveToken}
            currentPlayer={currentPlayer}
            SAFE_CELLS={SAFE_CELLS}
          />
        </div>
      </main>

      <footer className="controls-bar glass">
        <button className="btn-roll-3d" onClick={handleRoll} disabled={dice !== null || isRolling || !!winner}>
          {isRolling ? "ROLLING..." : "ROLL DICE"}
        </button>
        <button className="btn-reset" onClick={() => window.location.reload()}>RESET</button>
      </footer>
    </div>
  );
}
