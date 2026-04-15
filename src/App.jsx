import { useCallback, useMemo, useState } from "react";
import {
  BLACK,
  EMPTY,
  WHITE,
  advanceTurnState,
  applyMove,
  cloneBoard,
  createInitialGameState,
  getValidMoves,
  isValidMove,
  judgeOutcome,
  countStones,
  RESULT_BLACK_WIN,
  RESULT_DRAW,
  RESULT_WHITE_WIN,
} from "./gameLogic.js";
import "./App.css";

function Board({ board, validSet, finished, onCellClick }) {
  return (
    <div
      className="board"
      role="grid"
      aria-label="オセロ盤面 8 行 8 列"
    >
      {board.map((row, r) =>
        row.map((cell, c) => {
          const isHint = !finished && cell === EMPTY && validSet.has(`${r},${c}`);
          const stone =
            cell === BLACK ? "black" : cell === WHITE ? "white" : "empty";
          return (
            <button
              key={`${r}-${c}`}
              type="button"
              className={`cell cell--${stone}${isHint ? " cell--hint" : ""}`}
              data-row={r}
              data-col={c}
              disabled={finished}
              aria-label={`マス 行${r + 1} 列${c + 1}`}
              onClick={() => onCellClick(r, c)}
            />
          );
        })
      )}
    </div>
  );
}

export default function App() {
  const [game, setGame] = useState(createInitialGameState);

  const validSet = useMemo(() => {
    if (game.gameFinished) return new Set();
    return new Set(
      getValidMoves(game.board, game.currentPlayer).map(([r, c]) => `${r},${c}`)
    );
  }, [game.board, game.currentPlayer, game.gameFinished]);

  const { black, white } = useMemo(() => countStones(game.board), [game.board]);

  const outcomeText = useMemo(() => {
    if (!game.gameFinished) return "";
    const o = judgeOutcome(game.board);
    if (o.result === RESULT_DRAW) return "終了：引き分け";
    if (o.result === RESULT_BLACK_WIN) {
      return `終了：黒の勝ち（${o.black} 対 ${o.white}）`;
    }
    return `終了：白の勝ち（${o.black} 対 ${o.white}）`;
  }, [game.board, game.gameFinished]);

  const handleCellClick = useCallback(
    (row, col) => {
      setGame((prev) => {
        if (prev.gameFinished) return prev;
        if (!isValidMove(prev.board, row, col, prev.currentPlayer)) return prev;
        const board = cloneBoard(prev.board);
        applyMove(board, row, col, prev.currentPlayer);
        const afterMove = {
          ...prev,
          board,
          consecutivePasses: 0,
          lastMessage: "",
        };
        return advanceTurnState(afterMove);
      });
    },
    []
  );

  const handleReset = useCallback(() => {
    setGame(createInitialGameState());
  }, []);

  return (
    <main className="app">
      <h1>オセロ（8×8）React</h1>
      <p className="rules-hint">
        黒が先手。黄マーカーは着手可能マスです。ターミナルで{" "}
        <code>npm run dev</code> を実行し、表示された URL を開いてください。
      </p>
      <div className="toolbar">
        <div className="turn" aria-live="polite">
          {game.gameFinished ? "—" : game.currentPlayer === BLACK ? "黒の番" : "白の番"}
        </div>
        <div className="counts" aria-live="polite">
          黒 {black}　白 {white}
        </div>
        <button type="button" className="btn-reset" onClick={handleReset}>
          最初から
        </button>
      </div>
      <Board
        board={game.board}
        validSet={validSet}
        finished={game.gameFinished}
        onCellClick={handleCellClick}
      />
      <p className="message" aria-live="polite">
        {game.lastMessage}
      </p>
      <p className="outcome" aria-live="assertive">
        {outcomeText}
      </p>
    </main>
  );
}
