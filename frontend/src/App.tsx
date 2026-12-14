import { useReducer, useEffect } from "react";
import './App.css'
import { TETROMINOES, rotateClockwise, type TetrominoName } from './game/tetrominoes';

const BOARD_WIDTH      = 10;
const BOARD_HEIGHT     = 20;
const GRAVITY_INTERVAL = 500;

type Board = number[][];

type ActivePiece = {
  shape: number[][];
  row: number;
  column: number;
};

type GameState = {
  board        : Board;
  activePiece  : ActivePiece;
  gameOver     : Boolean;
  score        : number;
  clearedLines : number;
};

type GameAction = | { type : "MOVE"; rowDelta : number, columnDelta : number }
                  | { type : "ROTATE" }
                  | { type : "TICK" }
                  | { type : "RESTART" };

const createEmptyBoard = (): Board => 
  Array.from({length: BOARD_HEIGHT}, () => Array.from({length : BOARD_WIDTH}, () => 0));

const createPiece = (name : TetrominoName = "T") : ActivePiece => ({
  shape  : TETROMINOES[name],
  row    : 0,
  column : 3,
}); 

const createInitialState = () : GameState => ({
  board       : createEmptyBoard(),
  activePiece : createPiece(),
  gameOver    : false,
  score: 0,
  clearedLines: 0,
}) 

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

const tryRotatePiece = (
  board: Board,
  piece: ActivePiece
): ActivePiece => {
  const rotatedShape = rotateClockwise(piece.shape);
  const horizontalOffsets = [0, -1, 1, -2, 2];

  for (const columnOffset of horizontalOffsets) {
    const nextColumn = piece.column + columnOffset;

    if (
      isValidPosition(
        board,
        rotatedShape,
        piece.row,
        nextColumn
      )
    ) {
      return {
        ...piece,
        shape: rotatedShape,
        column: nextColumn,
      };
    }
  }

  return piece;
};

const clearCompletedLines = (
  board : Board
) : {board : Board; clearedLines : number} => {
  const incompleteRows = board.filter((row) => 
    row.some((cell) => cell === 0)
  );

  const clearedLines = BOARD_HEIGHT - incompleteRows.length;

  const emptyRows = Array.from(
    { length : clearedLines },
    () => 
      Array.from({ length : BOARD_WIDTH }, () => 0)
  );

  return {
    board : [...emptyRows, ...incompleteRows],
    clearedLines,
  };
};

const calculateLineScore = (clearedLines: number): number => {
  const pointsByLineCount = [0, 100, 300, 500, 800];
  return pointsByLineCount[clearedLines] ?? 0;
};

const lockPiece = (
  board: Board,
  activePiece: ActivePiece
): Board => {
  const lockedBoard = board.map((row) => [...row]);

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
        lockedBoard[boardRow][boardColumn] = 1;
      }
    });
  });

  return lockedBoard;
};

const gameReducer = (
  state: GameState,
  action: GameAction
): GameState => {
  if (action.type === "RESTART") {
    return createInitialState();
  }

  if (action.type === "ROTATE") {
    return {
      ...state,
      activePiece: tryRotatePiece(
        state.board,
        state.activePiece
      ),
    };
  }

  if (state.gameOver) {
    return state;
  }

  if (action.type === "MOVE") {
    const nextRow    = state.activePiece.row + action.rowDelta;
    const nextColumn = state.activePiece.column + action.columnDelta;

    if (
      isValidPosition(
        state.board,
        state.activePiece.shape,
        nextRow,
        nextColumn
      )
    ) {
      return {
        ...state,
        activePiece: {
          ...state.activePiece,
          row: nextRow,
          column: nextColumn,
        },
      };
    }

    return state;
  }

  if (action.type === "TICK") {
    const nextRow = state.activePiece.row + 1;

    if (
      isValidPosition(
        state.board,
        state.activePiece.shape,
        nextRow,
        state.activePiece.column
      )
    ) {
      return {
        ...state,
        activePiece: {
          ...state.activePiece,
          row: nextRow,
        },
      };
    }

    const lockedBoard = lockPiece(
      state.board,
      state.activePiece
    );

    const lineResult = clearCompletedLines(lockedBoard);
    const nextPiece = createPiece();

    return {
      board: lineResult.board,
      activePiece: nextPiece,
      gameOver: !isValidPosition(
        lineResult.board,
        nextPiece.shape,
        nextPiece.row,
        nextPiece.column
      ),
      score:
        state.score +
        calculateLineScore(lineResult.clearedLines),
      clearedLines:
        state.clearedLines + lineResult.clearedLines,
    };
  }

  return state;
};

function App() {
  const [state, dispatch] = useReducer(
    gameReducer,
    undefined,
    createInitialState
  );

  useEffect(() => {
    if (state.gameOver) {
      return;
    }

    const timer = window.setInterval(() => {
      dispatch({ type: "TICK" });
    }, GRAVITY_INTERVAL);

    return () => {
      window.clearInterval(timer);
    };
  }, [state.gameOver]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          dispatch({
            type: "MOVE",
            rowDelta: 0,
            columnDelta: -1,
          });
          break;

        case "ArrowRight":
          event.preventDefault();
          dispatch({
            type: "MOVE",
            rowDelta: 0,
            columnDelta: 1,
          });
          break;

        case "ArrowDown":
          event.preventDefault();
          dispatch({
            type: "MOVE",
            rowDelta: 1,
            columnDelta: 0,
          });
          break;
        
        case "ArrowUp": 
          event.preventDefault();
          dispatch({
            type : "ROTATE"
          });
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const displayBoard = state.board.map((row) => [...row]);

  state.activePiece.shape.forEach((shapeRow, rowIndex) => {
    shapeRow.forEach((cell, columnIndex) => {
      if (!cell) {
        return;
      }

      const boardRow    = state.activePiece.row + rowIndex;
      const boardColumn = state.activePiece.column + columnIndex;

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
        Use ← → to move, ↑ to rotate, and ↓ to move down
      </p>

      <div className="game-status">
        <p>Score: {state.score}</p>
        <p>Lines: {state.clearedLines}</p>
      </div>

      {state.gameOver && (
        <div className="game-over">
          <p>Game over</p>
          <button
            type="button"
            onClick={() => dispatch({ type: "RESTART" })}
          >
            Restart
          </button>
        </div>
      )}

      <div
        className="game-board"
        aria-label="Tetris game board"
      >
        {displayBoard.flat().map((cell, index) => (
          <div
            key={index}
            className={`game-cell ${
              cell ? "occupied" : ""
            }`}
          />
        ))}
      </div>
    </main>
  );
}

export default App
