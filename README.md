# オセロ（React + Vite）

ブラウザで動く 8×8 オセロです。開発サーバ経由で開くと確実に動きます。

## 必要なもの

- [Node.js](https://nodejs.org/) 18 以降（`node` / `npm` が使えること）

## セットアップと起動

```bash
cd othello-react
npm install
npm run dev
```

ターミナルに表示される **Local の URL**（例: `http://localhost:5173`）をブラウザで開いてください。

- `file://` で `index.html` を直接開かないでください（Vite は開発時にサーバが必要です）。
- `npm run build` のあと `npm run preview` で本番ビルドの確認もできます。

## 構成

| ファイル | 内容 |
|----------|------|
| `src/gameLogic.js` | 盤面・有効手・着手・反転・パス・終了・勝敗 |
| `src/App.jsx` | React 状態と UI |
| `src/App.css` | スタイル |

## ルール

黒先手、挟んだ石を反転、置けない場合はパス、連続パスまたは全埋まりで終了、石数で勝敗（同数は引き分け）。
# othello-react
