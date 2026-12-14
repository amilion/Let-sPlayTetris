import { use, useEffect, useState } from "react";
import './App.css'
import { TETROMINOES } from './game/tetrominoes';

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

type Board = number[][];
type ActivePiece = {
  shape: number[][];
  row: number;
  column: number;
};

const createEmptyBoard = (): Board => 
  Array.from({length: BOARD_HEIGHT}, () => Array.from({length : BOARD_WIDTH}, () => 0));

const createStartingPiece = (): ActivePiece => ({
  shape: TETROMINOES.T,
  row: 0,
  column: 3,
});

const isValidPosition = (
  board : Board,
  shape : number[][],
  row   : number,
  col   : number
) => {
  for (let shapeRow = 0; shapeRow < shape.length; shapeRow += 1){
    for (let shapeCol = 0; shapeCol < shape.length; shapeCol += 1) {
      if (!shape[shapeRow][shapeCol]) {
        continue;
      }
      const boardRow = shapeRow + row;
      const boardCol = shapeCol + col;

      if (
        boardRow < 0 || boardRow >= BOARD_HEIGHT || boardCol < 0 || boardCol >= BOARD_WIDTH
      ) {
        return false;
      }

      if (board[boardRow][boardCol]) {
        return false;
      }
    }
  }
  return true;
}

function App() {
  const [board] = useState<Board>(() => createEmptyBoard());
  const [activePiece, setActivePiece] = useState<ActivePiece>(
    createStartingPiece
  );
  const movePiece = (rowDelta: number, columnDelta: number) => {
    setActivePiece((currentPiece) => {
      const nextRow = currentPiece.row + rowDelta;
      const nextColumn = currentPiece.column + columnDelta;

      if (isValidPosition(board, currentPiece.shape, nextRow, nextColumn)) {
        return {
          ...currentPiece,
          row : nextRow,
          column : nextColumn,
        };
      }
      return currentPiece;
    });
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          movePiece(0, -1);
          break;

        case "ArrowRight":
          event.preventDefault();
          movePiece(0, 1);
          break;

        case "ArrowDown":
          event.preventDefault();
          movePiece(1, 0);
          break;
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [board]);

  const displayBoard = board.map((row) => [...row]);

  activePiece.shape.forEach((shapeRow, rowIndex) => {
    shapeRow.forEach((cell, columnIndex) => {
      if (!cell) {
        return;
      }

      const boardRow = activePiece.row + rowIndex;
      const boardColumn = activePiece.column + columnIndex;

      if (
        boardRow >= 0 &&
        boardRow < BOARD_HEIGHT &&
        boardColumn >= 0 &&
        boardColumn < BOARD_WIDTH
      ) {
        displayBoard[boardRow][boardColumn] = 1;
      }
    });
  });

  return (
    <main className="app">
      <h1>Tetris</h1>

      <p className="instructions">
        Use ← → to move and ↓ to move down
      </p>

      <div className="game-board" aria-label="Tetris game board">
        {displayBoard.flat().map((cell, index) => (
          <div key = {index} className={`game-cell ${cell ? "occupied" : ""}`}/>
        ))}
      </div>
    </main>
  );
}

export default App
