import React from "react";

export default function LudoBoard({ tokens, moveToken, currentPlayer, SAFE_CELLS }) {
  const getCellClass = (i) => {
    const row = Math.floor(i / 15);
    const col = i % 15;
    if (SAFE_CELLS.includes(i)) return "cell safe-cell";
    if (row < 6 && col < 6) return "cell red-zone";
    if (row < 6 && col > 8) return "cell blue-zone";
    if (row > 8 && col < 6) return "cell yellow-zone";
    if (row > 8 && col > 8) return "cell green-zone";
    if (row >= 6 && row <= 8 && col >= 6 && col <= 8) return "cell center-zone";
    return "cell";
  };

  return (
    <div className="board-grid">
      {[...Array(225)].map((_, i) => (
        <div key={i} className={getCellClass(i)}>
          {Object.entries(tokens).map(([color, positions]) => 
            positions.map((pos, idx) => pos === i && (
              <div 
                key={`${color}-${idx}`} 
                className={`token ${color} ${color === currentPlayer ? "active-token" : ""}`}
                onClick={() => color === currentPlayer && moveToken(idx)}
              />
            ))
          )}
        </div>
      ))}
    </div>
  );
}