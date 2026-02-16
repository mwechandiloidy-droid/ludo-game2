import React, { useEffect, useState } from "react";
import diceSound from "./dice.mp3";

export default function Dice({ value }) {
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    setRolling(true);
    const audio = new Audio(diceSound);
    audio.play();

    const timer = setTimeout(() => {
      setRolling(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className={`dice ${rolling ? "rolling" : ""}`}>
      {value}
    </div>
  );
}
