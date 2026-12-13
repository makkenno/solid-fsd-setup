# テスト

## 共通
- テスト（`*.test.ts(x)`）とストーリー（`*.stories.tsx`）は、対象ファイルと同じディレクトリに置く（コロケーション）。
- `__tests__/` のようなテスト専用ディレクトリは作らない。
- API のモックは MSW のハンドラーを1か所にまとめ、Vitest・Storybook・開発サーバーで同じものを使う。
- テストはタイムゾーンを `UTC` にして実行する（`references/coding-policies.md` の日付の方針を参照）。

## Vitest（projects 機能で分ける）
| project | 対象 | 環境 |
|---|---|---|
| `unit` | ロジック、スキーマ、hooks など | Node（必要な場合だけ DOM 環境） |
| `storybook` | すべてのストーリー | ブラウザモード（Playwright の Chromium） |

- Solid 2.0 に対応したテスト用ライブラリ（`@solidjs/testing-library` など）を使う。
- カバレッジを測る（provider: v8、レポートは text と html）。2つの project の結果をまとめて計測する。
- カバレッジの閾値は、最初は記録するだけにして、ある程度コードが書けた段階で決める。

## Storybook
- Solid 2.0 に対応した Storybook のフレームワーク（`storybook-solidjs-vite` など）を使う。
- `@storybook/addon-vitest` で、すべてのストーリーを Vitest のテストとして実行する。描画の確認に加えて、play 関数があれば実行する。
- `@storybook/addon-a11y` を入れ、アクセシビリティ違反があればテストを失敗させる。
- Panda CSS のスタイル、i18n、MSW を decorator で有効にする。

## Property-Based Testing（fast-check + `@fast-check/vitest`）
- 普通のテスト（`unit` project）の一部として書く。
- 主な対象: Valibot のスキーマ、branded type を作る関数、`entities` と `shared/lib` の純粋なロジック、日付の計算。
- 試行回数は環境変数で切り替える（ローカルでは少なく、CI では多く）。

## Mutation Testing（Stryker + Vitest runner）
- 普段のチェック（`pnpm check`）には含めない。
- 対象はロジック層（`entities/*/model`、`entities/*/lib`、`shared/lib` など）だけにし、UI は外す。
- PR では、変更したファイルだけを差分（incremental）で実行する。
- 全体の実行は、CI で夜間に定期実行する。
- スコアの閾値は、最初は警告だけにする（失敗扱いにしない）。
