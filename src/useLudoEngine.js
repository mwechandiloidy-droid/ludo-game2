import { useState, useCallback } from "react";

export function useLudoLogic() {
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
    
    // Check if player is stuck (no 6 and all tokens at base)
    const canMove = tokens[currentPlayer].some(pos => pos !== -1 || newDice === 6);
    if (!canMove) {
      setTimeout(() => nextTurn(), 1000);
    }
  }, [dice, tokens, currentPlayer]);

  const nextTurn = () => {
    setDice(null);
    const currentIndex = PLAYER_ORDER.indexOf(currentPlayer);
    setCurrentPlayer(PLAYER_ORDER[(currentIndex + 1) % 4]);
  };

  const moveToken = (tokenIndex) => {
    if (dice === null || winner) return;

    let currentPos = tokens[currentPlayer][tokenIndex];
    
    // Logic for exiting base
    if (currentPos === -1) {
      if (dice === 6) {
        const newTokens = { ...tokens };
        newTokens[currentPlayer][tokenIndex] = getStartingPos(currentPlayer);
        setTokens(newTokens);
        setDice(null); // Bonus turn for 6 usually happens in roll, simplified here
      }
      return;
    }

    // Logic for moving
    const newPos = currentPos + dice; // Simplified pathing for this example
    if (newPos > 57) return; // Cannot overshoot home

    const updatedTokens = { ...tokens };
    updatedTokens[currentPlayer][tokenIndex] = newPos;

    // Check for winning
    if (newPos === 57) {
      const newScores = { ...scores, [currentPlayer]: scores[currentPlayer] + 1 };
      setScores(newScores);
      if (newScores[currentPlayer] === 4) setWinner(currentPlayer);
    }

    setTokens(updatedTokens);
    nextTurn();
  };

  const getStartingPos = (color) => {
    if (color === "red") return 1;
    if (color === "blue") return 14;
    if (color === "yellow") return 27;
    return 40;
  };

  return { currentPlayer, dice, rollDice, moveToken, tokens, winner, scores, SAFE_CELLS };
}