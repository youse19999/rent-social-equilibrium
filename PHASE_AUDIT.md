# フェーズ実装と検証の対応

| Phase | 実装の主な場所 | 確認方法 |
|---:|---|---|
| 0 | GAME_SPEC.md、config/defaults.js | 仕様と資源台帳・再現性テスト |
| 1 | index.html、css、src、package.json | npm run build、ブラウザテスト |
| 2 | src/core/engine.js、gameState.js、clock.js、eventBus.js | シード再現、境界条件 |
| 3 | src/agents | tests/analysis.test.js の属性・分布 |
| 4 | src/economy | 資源保存、交換、贈与テスト |
| 5 | src/strategies/strategies.js、strategyRegistry.js | 18戦略と複合戦略テスト |
| 6 | decisionEngine.js、utility.js、actionEvaluator.js | 原則と意思決定テスト |
| 7 | learning.js、memory.js、qLearning.js、imitation.js | Q 更新、再現、反復実験 |
| 8 | src/society/network.js、relationship.js、networkMetrics.js | 5種のネットワーク分析 |
| 9 | information.js、belief.js、trust.js、reputation.js | 精度、信用回復テスト |
| 10 | power.js、status.js、coalition.js、governance.js | 制度変更・連合テスト |
| 11 | voting.js、expulsion.js、sanction.js、appeal.js | 投票、追放、復帰と人間投票 |
| 12 | src/analytics/adverseSelection.js、threshold.js、societyClassifier.js | 逆選択指標と反証テスト |
| 13 | community.js、migration.js、founding.js、world.js | 退出、設立、移住、統合 |
| 14 | statistics.js、experiment.js、monteCarlo.js、counterfactual.js、parallel.js | シード比較、分岐、スイープ |
| 15 | src/ui、src/core/worker.js | ブラウザ操作、Canvas、ネットワーク分析 |
| 16 | src/player.js、playerActions.js、scenario.js、society/negotiation.js | 10シナリオ、行動・交渉テスト |
| 17 | src/storage、gameState.js | 保存復元、JSON、CSV、分岐 |
| 18 | tests、scripts/validate-experiments.js | npm test、VALIDATION_REPORT.md |
| 19 | worker.js、performance.js、scripts/benchmark.js | BENCHMARK.md、CI のブラウザ・端末エミュレーション |
| 20 | manifest.webmanifest、sw.js、.github/workflows、src/multiplayer、src/strategies/custom.js | Pages 配信、オフライン、WebSocket 統合テスト |

ブラウザの実行結果は [Actions](https://github.com/youse19999/rent-social-equilibrium/actions) に記録されます。iPhone と Pixel はブラウザの端末エミュレーションです。実機の OS 固有動作は実機での追加確認が必要です。

## 実装上の前提

社会指標はこのゲームの行動と資源に基づくモデルです。信用臨界点の実測推定には、取引費用を k と γ、制裁費用を d、贈与選好を m、行動別の平均報酬を eA・eF として用います。β は 1 に固定しています。式の入力を画面で変更して感度を確認できます。

大規模人口では関係と履歴を間引き、再生フレーム数を制限します。ネットワーク経路は最大32起点の標本です。オンラインサーバーはルームをメモリに保持し、再起動で失います。公開運用には TLS リバースプロキシ、監視、永続化の検討が必要です。

