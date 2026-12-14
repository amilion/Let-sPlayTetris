export type TetrominoName = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export type TetrominoShape = number[][];

export const TETROMINOES: Record<TetrominoName, TetrominoShape> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],

  O: [
    [1, 1],
    [1, 1],
  ],

  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],

  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],

  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],

  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],

  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

export const rotateClockwise = (
  shape : TetrominoShape
) : TetrominoShape => 
  shape[0].map((_, columnIndex) => 
    shape.map((row) => row[columnIndex]).reverse()
);
