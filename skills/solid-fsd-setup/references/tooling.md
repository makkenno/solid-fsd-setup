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
| Lint の土台 | `@cloudflare/oxlint-config`（Vite+ 用の入口 `@cloudflare/oxlint-config/vite-plus`） | 下の「Lint の構成」を参照 |
| Solid の lint | `eslint-plugin-solid`（Solid 2.0 用の設定 `configs/v2`） | Oxlint の `jsPlugins` で動かす |
| Format | Oxfmt（Vite+ の `fmt`） | |
| デザインシステムの lint | `@pandacss/eslint-plugin`（Oxlint 用の入口） | `references/design-system.md` を参照 |
| 未使用コードと依存 | knip | 未使用の export・ファイル・依存を検出する |
| 命名規則 | `eslint-plugin-check-file`（Oxlint の `jsPlugins`） | ディレクトリとファイル名を kebab-case に限定する。下の「命名規則」を参照 |
| FSD 準拠 | steiger + `@feature-sliced/steiger-plugin` | 下の「steiger」を参照 |
| バンドルサイズ | size-limit | 上限を決めて CI でチェックする（初期値は初回ビルドの値 +10% 程度） |
| 依存の更新 | Renovate | 下の「依存関係の安全性」を参照 |

### Lint の構成
`vite.config.ts` の `lint` に、次の順で積み上げる。

1. **土台: `@cloudflare/oxlint-config/vite-plus`** を `lint.extends` に追加する。README に従い、`env` と `ignorePatterns` も preset から引き継ぐ。
   - 型安全、Promise の扱い、型だけの import のルールと、anti-slop 由来のルール（型アサーションの連鎖、`unknown` を返す関数、危険な辞書型など）が入っている。
   - Vite+ に同梱された Oxlint と type-aware の仕組みをそのまま使う。
2. **Oxlint のカテゴリを追加する。** 土台だけでは有効なルールが約230個と少なめなので、バグや危ない書き方を広く捕まえるカテゴリを足す。
   - エラーにする: `correctness`、`suspicious`、`perf`、`pedantic`
   - 有効にしない: `style`（好みの問題が中心で、土台の「スタイルの議論はしない」方針と逆行するため）、`restriction`（互いに矛盾するルールを含むため。必要な縛りは「Oxlint で追加するルール」で個別に有効にする）
   - 追加したカテゴリのルールのうち、この構成の方針と合わないもの、Solid で誤検知するもの、Oxfmt と衝突するものは、無効にする理由を設定ファイルにコメントで残す。
3. **React 向けのルールをすべて無効にする。** 土台の `@nkzw/oxlint-config` は React 向けのルール（`react`、`react-hooks`）を含むため。
   - 無効にする方法（plugins の上書き、ルールの個別 off など）は、使っている Oxlint のバージョンで確認する。
   - 土台が要求する JS プラグインのパッケージ（`eslint-plugin-react-hooks` など）を、使わなくてもインストールする必要があるかを確認する。
   - **解決後の設定に `react/` と `react-hooks/` のルールが1つも残っていないことを確かめるスクリプトを用意し、CI で実行する。** 土台の更新で React のルールが増えても気づけるようにするため。
4. **Solid 2.0 のルール:** `eslint-plugin-solid` を `jsPlugins` に追加し、Solid 2.0 用の設定（`eslint-plugin-solid/configs/v2`）を適用する。Solid 公式テンプレートと同じ構成にする。
5. **アクセシビリティ:** Oxlint の `jsx-a11y` プラグインを有効にする（Solid の JSX で誤検知するルールがあれば個別に無効にする）。
6. **デザインシステム:** `@pandacss/eslint-plugin/oxlint`（`references/design-system.md` を参照）。
7. **コメントの AI slop:** `eslint-plugin-no-comment-slop` を `jsPlugins` に追加する。
8. **命名規則:** `eslint-plugin-check-file`（下の「命名規則」を参照）。
9. **UI の独自ルール:** スキルの `templates/tools/oxlint/ui-rules/` をプロジェクトの `tools/oxlint/ui-rules/` にコピーして登録する（`references/design-system.md` の「独自の lint ルール」を参照）。
10. **プロジェクト固有のルール:** 下の「Oxlint で追加するルール」。

土台のルールで、この構成の方針と衝突するもの、Solid で誤検知するものは、無効にする理由を設定ファイルにコメントで残す。

### AI slop 対策
- 上の土台（anti-slop 由来のルール）と `eslint-plugin-no-comment-slop` で、AI が書きがちな根拠の薄いコードとコメントを拒否する。
- 境界のモジュール（各スライスの `api` セグメント、Valibot のスキーマ、`src/shared/config/env.ts`）で、`unknown` の引数や `typeof` のチェックを禁止するルールが有効になっている場合は、そこだけ無効にする。「外から来るデータは `unknown` で受けて parse する」方針と衝突するため。
- 使われていない無効化コメントを報告する設定（`reportUnusedDisableDirectives`）を有効にする。無効化コメントに理由を必須にするルールが Oxlint で使えれば、それも有効にする。
- AGENTS.md に「lint エラーを無効化コメントや設定の変更で黙らせない。直せない場合は理由を報告する」と書く。

### Oxlint で追加するルール
- `as` による型アサーションを禁止する（`as const` と、branded type を作るモジュールだけ例外）。
- `any` を禁止する。type-aware lint で、`any` がほかの値に広がるのも検出する。
- `Date` の使用を禁止する（外部ライブラリとのやり取りに必要な境界だけ例外）。
- `import.meta.env` の直接参照を禁止する（`src/shared/config/env.ts` だけ例外）。
- headless UI ライブラリを `shared/ui` の外から import することを禁止する（`no-restricted-imports`）。
- `style` カテゴリはまとめて有効にせず、次のルールだけ個別に有効にする。
  - `no-nested-ternary`: 三項演算子の入れ子を禁止する
  - `typescript/consistent-type-definitions`: 型の定義を `type` にそろえる（Valibot の `InferOutput` などと書き方をそろえるため）
  - `typescript/array-type`: 配列の型の書き方をそろえる
  - `prefer-template`: 文字列の連結の代わりにテンプレートリテラルを使わせる

### steiger
- recommended 設定に加えて、**`import-locality` と `no-wildcard-exports` を有効にする**。
  - `import-locality`: 同じスライス内の import は相対パス、スライスをまたぐ import は絶対パスにさせる。
  - `no-wildcard-exports`: 公開 API での `export *` を禁止する。
- `no-cross-imports` と `no-higher-level-imports` は有効にしない。`forbidden-imports` と内容が重なり、同じ違反が二重に報告されるため。
- steiger はベータ版なので、インストールしたバージョンで初期状態で無効になっているルールの一覧を確認し、上の方針と違いがあれば報告する。

### 命名規則（`eslint-plugin-check-file`）
ディレクトリとファイル名の kebab-case を、Oxlint の JS プラグインとして強制する（ls-lint は使わない）。
- `check-file/folder-naming-convention`: `src/**/` のディレクトリ名を `KEBAB_CASE` にする。
- `check-file/filename-naming-convention`: `src/**/*.{ts,tsx}` のファイル名を `KEBAB_CASE` にする。`ignoreMiddleExtensions` を有効にして、`.test.tsx`、`.stories.tsx` のような複合拡張子を許可する。
- 例外は最小限にし、設定ファイル内で理由をコメントする。
  - TanStack Router のルートファイル（`__root.tsx`、`$id.tsx` など）があるため、**`src/app/routes/` の中だけ**対象から外す。
- Oxlint の `unicorn/filename-case` は使わない（ディレクトリ名をチェックできず、上のルールと重複するため）。
- 制約: lint は TS/TSX ファイルを起点に動くため、コード以外のファイル（画像、フォント、翻訳ファイル、Markdown）と、それしか入っていないディレクトリの名前はチェックされない。アセットを置くときは、手作業で kebab-case にそろえる。

### 自動生成物の除外
自動生成物は、すべてのツール（lint、fmt、knip、steiger、カバレッジ）の対象から外す。
例: Panda の `styled-system/`、Paraglide の生成コード、TanStack Router の `routeTree.gen.ts`、`coverage/`、`storybook-static/`、`reports/`（Stryker）

## 依存関係の安全性
- pnpm の `minimumReleaseAge` を設定し、公開されたばかりのバージョンをすぐには入れない（目安は1日）。
- インストール時にスクリプトを実行できるパッケージを、許可リストで限定する。
- Renovate にも同じ待機期間を設定する。patch と minor はまとめて PR にし、major は個別の PR にする。
- RC 版で固定しているもの（TanStack Router など）は、正式版が出たら Renovate で通知されるようにする。

## 似た JSX とスタイルの洗い出し
- スキルの `scripts/find-similar-jsx.ts` を、プロジェクトの `scripts/find-similar-jsx.ts` にコピーする。依存として `oxc-parser` を devDependencies に追加する。
- `package.json` に `"ui:duplicates": "node scripts/find-similar-jsx.ts"` を追加する。
- このスクリプトは `pages` / `widgets` / `features` / `entities` の TSX を読み、次のものを報告する。
  - 複数のファイルに出てくる、同じ構造の JSX のかたまり（`shared/ui` の部品の候補）
  - 同じ、または値だけ違う、またはほぼ同じ Panda のスタイル（テキストのスタイル、レシピ、レシピの variant の候補）
- オプション: `--json`（AI やツールに渡す用）、`--fail`（見つかったら終了コード 1）、`--min-nodes`、`--min-files`、`--min-keys`、`--similarity`、`--root`、`--layers`。
- 部品を足すとき・ページを作り終えたときに実行し、報告された重複は `shared/ui` の部品やレシピに置き換える（`references/design-system.md` の「最初にそろえる部品」を参照）。

## CI（GitHub Actions）
- PR と main への push で: `pnpm check`、カバレッジ計測、size-limit、Mutation Testing（差分）
- 夜間の定期実行で: Mutation Testing（全体）
- 週1回の定期実行で: `pnpm ui:duplicates --fail`。失敗しても main は止めず、結果をレポート（Issue やジョブの出力）として残す
- Node と pnpm のバージョンは、mise の設定と `packageManager` から読み込み、ローカルと一致させる。
