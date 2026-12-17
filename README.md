# RENT — Social Equilibrium

贈与、信用、権力、退出と共同体の変化を観測するブラウザ社会シミュレーションです。外部 AI API は使用しません。

## 起動

Node.js 22 以上を用意し、プロジェクトで実行します。

```sh
npm ci
npm start
```

[ローカル画面](http://127.0.0.1:8080/) を開きます。静的公開用の出力は `npm run build` で `dist/` に生成されます。ES Modules と Worker のため HTTP サーバーから開いてください。

## 操作

開始、一時停止、1ターン、速度変更で進行を制御します。マップ上の点を選ぶと個体の履歴と判断理由を表示します。実験設定でシナリオ、シード、人口、情報精度などを変更できます。個人参加モードでは ID と行動を指定し、次ターンに予約します。制度設計者モードでは制度変更を採決にかけられます。

保存は IndexedDB と LocalStorage、持ち運びには JSON を使用します。CSV は統計の出力です。直近の保存フレームから分岐できます。反復実験、スイープ、現在状態の反実仮想比較は別 Worker で実行します。PWA は初回オンライン読込後にオフラインで使用できます。

## 検証

```sh
npm test
npm run bench
npm run build
npx playwright install chromium firefox webkit
# 別の端末で npm start を実行してから
npm run test:browser
```

`BROWSER_ENGINE=firefox` または `webkit` でブラウザを変更できます。Windows では Chrome または Edge の既存インストールを Chromium テストに利用します。必要なら `BROWSER_PATH` と `TEST_URL` を指定してください。

## 設計

- [仕様と数理モデル](GAME_SPEC.md)
- [原案の全フェーズ](ROADMAP.md)
- [検証記録](VALIDATION_REPORT.md)
- [負荷計測](BENCHMARK.md)
- [運用手順](OPERATIONS.md)

`src/core` が状態遷移、`src/economy` が資源、`src/strategies` が判断と学習、`src/society` が制度と関係、`src/analytics` が統計と実験、`src/ui` が描画を担当します。

## ライセンス

MIT。詳細は [LICENSE](LICENSE) を参照してください。

