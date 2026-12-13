# ツールチェーンと品質ツール

## ランタイムとパッケージマネージャ
- mise の `mise.toml` で Node.js の最新 LTS を固定する。Vite+ の Node 管理機能は使わない（mise と役割が重なるため）。
- pnpm を使い、`package.json` の `packageManager` フィールドでバージョンを固定する。`engines` にも Node のバージョンを書く。

## Vite+
- dev、build、test、lint、fmt、Git フックを Vite+（`vp`）にまとめ、設定は `vite.config.ts` に集める。
- Git フック: `vp hooks` で dispatcher を入れ、`.vite-hooks/pre-commit` で `vp staged` を実行する。`staged` ブロックでは、ステージしたファイルに `vp check --fix` をかける。
- lefthook、Husky、lint-staged は入れない。

## TypeScript
- `strict: true` に加えて、次をオンにする。
  - `noUncheckedIndexedAccess`
  - `exactOptionalPropertyTypes`
  - `verbatimModuleSyntax`
  - `noImplicitOverride`
  - `noFallthroughCasesInSwitch`
- `lib` に `esnext.temporal` を含める（TypeScript 6.0 以降）。
- パスエイリアス `@/*` → `src/*` を設定し、Vite・Vitest・Storybook・knip のすべてで解決できるようにする。

## 品質ツール
| 目的 | ツール | 要件 |
|---|---|---|
| Lint / Format | Ultracite（Oxlint + Oxfmt） | Vite+ の `lint` / `fmt` 設定に Ultracite のルールセットを適用する。両立のさせ方を確認し、できなければ報告する |
| デザインシステムの lint | `@pandacss/eslint-plugin`（Oxlint 用の入口） | `references/design-system.md` を参照 |
| 未使用コードと依存 | knip | 未使用の export・ファイル・依存を検出する |
| 命名規則 | ls-lint | ディレクトリとファイル名を kebab-case に限定する |
| FSD 準拠 | steiger + `@feature-sliced/steiger-plugin` | 下の「steiger」を参照 |
| バンドルサイズ | size-limit | 上限を決めて CI でチェックする（初期値は初回ビルドの値 +10% 程度） |
| 依存の更新 | Renovate | 下の「依存関係の安全性」を参照 |

### Oxlint で追加するルール
- `as` による型アサーションを禁止する（`as const` と、branded type を作るモジュールだけ例外）。
- `any` を禁止する。type-aware lint で、`any` がほかの値に広がるのも検出する。
- `Date` の使用を禁止する（外部ライブラリとのやり取りに必要な境界だけ例外）。
- `import.meta.env` の直接参照を禁止する（`src/shared/config/env.ts` だけ例外）。
- headless UI ライブラリを `shared/ui` の外から import することを禁止する（`no-restricted-imports`）。

### steiger
- recommended 設定に加えて、**`import-locality` と `no-wildcard-exports` を有効にする**。
  - `import-locality`: 同じスライス内の import は相対パス、スライスをまたぐ import は絶対パスにさせる。
  - `no-wildcard-exports`: 公開 API での `export *` を禁止する。
- `no-cross-imports` と `no-higher-level-imports` は有効にしない。`forbidden-imports` と内容が重なり、同じ違反が二重に報告されるため。
- steiger はベータ版なので、インストールしたバージョンで初期状態で無効になっているルールの一覧を確認し、上の方針と違いがあれば報告する。

### ls-lint の例外
例外は最小限にし、設定ファイル内で理由をコメントする。想定される例外は次のとおり。
- `README.md`、`AGENTS.md`、`CLAUDE.md`、各種設定ファイル
- `.test.tsx`、`.stories.tsx` のような複合拡張子
- TanStack Router のルートファイル（`__root.tsx`、`$id.tsx` など）。**`src/app/routes/` の中だけ**許可する

### 自動生成物の除外
自動生成物は、すべてのツール（lint、fmt、knip、ls-lint、steiger、カバレッジ）の対象から外す。
例: Panda の `styled-system/`、Paraglide の生成コード、TanStack Router の `routeTree.gen.ts`、`coverage/`、`storybook-static/`、`reports/`（Stryker）

## 依存関係の安全性
- pnpm の `minimumReleaseAge` を設定し、公開されたばかりのバージョンをすぐには入れない（目安は1日）。
- インストール時にスクリプトを実行できるパッケージを、許可リストで限定する。
- Renovate にも同じ待機期間を設定する。patch と minor はまとめて PR にし、major は個別の PR にする。
- RC 版で固定しているもの（TanStack Router など）は、正式版が出たら Renovate で通知されるようにする。

## CI（GitHub Actions）
- PR と main への push で: `pnpm check`、カバレッジ計測、size-limit、Mutation Testing（差分）
- 夜間の定期実行で: Mutation Testing（全体）
- Node と pnpm のバージョンは、mise の設定と `packageManager` から読み込み、ローカルと一致させる。
