/**
 * 8x8 オセロ — 純粋ロジック（React からは不変更新で利用）
 */

export const BOARD_SIZE = 8;

export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;

/** 8方向 (dr, dc) */
export const DIRECTIONS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

const INITIAL_WHITE_CELLS = [
  [3, 3],
  [4, 4],
];
const INITIAL_BLACK_CELLS = [
  [3, 4],
  [4, 3],
];

export function createInitialBoard() {
  const board = Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(EMPTY)
  );
  for (const [r, c] of INITIAL_WHITE_CELLS) {
    board[r][c] = WHITE;
  }
  for (const [r, c] of INITIAL_BLACK_CELLS) {
    board[r][c] = BLACK;
  }
  return board;
}

export function cloneBoard(board) {
  return board.map((row) => row.slice());
}

export function opponentOf(player) {
  return player === BLACK ? WHITE : BLACK;
}

export function countStones(board) {
  let black = 0;
  let white = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === BLACK) black++;
      else if (board[r][c] === WHITE) white++;
    }
  }
  return { black, white };
}

export function isOnBoard(row, col) {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

export function isBoardFull(board) {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === EMPTY) return false;
    }
  }
  return true;
}

export function getFlippedCellsInDirection(board, row, col, dr, dc, player) {
  if (board[row][col] !== EMPTY) {
    return [];
  }
  const opp = opponentOf(player);
  let r = row + dr;
  let c = col + dc;
  const line = [];
  while (isOnBoard(r, c) && board[r][c] === opp) {
    line.push([r, c]);
    r += dr;
    c += dc;
  }
  if (line.length === 0) return [];
  if (!isOnBoard(r, c) || board[r][c] !== player) return [];
  return line;
}

export function getAllFlippedCells(board, row, col, player) {
  const all = [];
  for (const [dr, dc] of DIRECTIONS) {
    all.push(...getFlippedCellsInDirection(board, row, col, dr, dc, player));
  }
  return all;
}

export function isValidMove(board, row, col, player) {
  if (!isOnBoard(row, col) || board[row][col] !== EMPTY) {
    return false;
  }
  return getAllFlippedCells(board, row, col, player).length > 0;
}

export function playerHasAnyValidMove(board, player) {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (isValidMove(board, r, c, player)) return true;
    }
  }
  return false;
}

export function getValidMoves(board, player) {
  const moves = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (isValidMove(board, r, c, player)) {
        moves.push([r, c]);
      }
    }
  }
  return moves;
}

/** 盤面を変更。無効手なら null */
export function applyMove(board, row, col, player) {
  if (!isValidMove(board, row, col, player)) {
    return null;
  }
  const toFlip = getAllFlippedCells(board, row, col, player);
  board[row][col] = player;
  for (const [fr, fc] of toFlip) {
    board[fr][fc] = player;
  }
  return board;
}

export function mustPass(board, currentPlayer) {
  if (isBoardFull(board)) {
    return false;
  }
  return !playerHasAnyValidMove(board, currentPlayer);
}

export function isGameOver(state) {
  if (state.consecutivePasses >= 2) return true;
  if (isBoardFull(state.board)) return true;
  return false;
}

export const RESULT_BLACK_WIN = "black_win";
export const RESULT_WHITE_WIN = "white_win";
export const RESULT_DRAW = "draw";

export function judgeOutcome(board) {
  const { black, white } = countStones(board);
  let result;
  if (black > white) result = RESULT_BLACK_WIN;
  else if (white > black) result = RESULT_WHITE_WIN;
  else result = RESULT_DRAW;
  return { black, white, result };
}

function playerLabel(player) {
  return player === BLACK ? "黒" : "白";
}

/**
 * 着手直後の状態から、手番を進める（パス・終了を反映）。
 * @param {object} state — board は更新済み、currentPlayer は「直前に着手した側」
 */
export function advanceTurnState(state) {
  let currentPlayer = opponentOf(state.currentPlayer);
  let consecutivePasses = state.consecutivePasses;
  let lastMessage = "";

  if (isBoardFull(state.board)) {
    return {
      ...state,
      currentPlayer,
      consecutivePasses: 0,
      gameFinished: true,
      lastMessage: "盤面がすべて埋まりました。対局終了。",
    };
  }

  if (mustPass(state.board, currentPlayer)) {
    consecutivePasses += 1;
    lastMessage = `${playerLabel(currentPlayer)}は置けるマスがないためパスしました。`;
    currentPlayer = opponentOf(currentPlayer);
    if (mustPass(state.board, currentPlayer)) {
      consecutivePasses += 1;
      lastMessage += ` ${playerLabel(currentPlayer)}もパスしました。`;
    } else {
      lastMessage += ` ${playerLabel(currentPlayer)}の番です。`;
      consecutivePasses = 0;
    }
  } else {
    consecutivePasses = 0;
    lastMessage = "";
  }

  let next = {
    ...state,
    currentPlayer,
    consecutivePasses,
    lastMessage,
    gameFinished: false,
  };

  if (isGameOver(next)) {
    next = {
      ...next,
      gameFinished: true,
      lastMessage: next.lastMessage
        ? `${next.lastMessage} 対局終了。`
        : "対局終了。",
    };
  }
  return next;
}

export function createInitialGameState() {
  const board = createInitialBoard();
  const base = {
    board,
    currentPlayer: BLACK,
    consecutivePasses: 0,
    lastMessage: "黒から始めます。マスをクリックして着手してください。",
    gameFinished: false,
  };
  if (mustPass(board, base.currentPlayer)) {
    return advanceTurnState({ ...base, currentPlayer: BLACK });
  }
  return base;
}
