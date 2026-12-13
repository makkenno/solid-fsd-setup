# ツールチェーンと品質ツール

## ランタイムとパッケージマネージャ
- mise の `mise.toml` で Node.js の最新 LTS を固定する。Vite+ の Node 管理機能は使わない（mise と役割が重なるため）。
- pnpm を使い、`package.json` の `packageManager` フィールドでバージョンを固定する。`engines` にも Node のバージョンを書く。

## Vite+
- dev、build、test、lint、fmt、Git フックを Vite+（`vp`）にまとめ、設定は `vite.config.ts` に集める。
- Git フック: `vp hooks` で dispatcher を入れ、`.vite-hooks/pre-commit` で `vp staged` を実行する。`staged` ブロックでは、ステージしたファイルに `vp check --fix` をかける。有効にする前に、下の「Git フックを有効にする前の確認」を行う。
- lefthook、Husky、lint-staged は入れない。

### vite と vitest の上書き（overrides）
Vite+ を使うときは、pnpm の `overrides` で、`vite` を Vite+ の中身（`@voidzero-dev/vite-plus-core`）に置き換え、`vitest` を Vite+ が使う版の1組にそろえる。Vite+ の公式ドキュメント（ローカルの CLI のガイド）の手順に従う。
- 入れないと、Storybook や `@vitest/*` などのほかの依存が別の `vite` と `vitest` を引き込み、`vitest` が複数入って型が合わなくなる（2026年12月時点、Vite+ 1.10.0 で確認）。
- 版の値は、使う Vite+ の版に合わせて公式ドキュメントで確かめる。例（`pnpm-workspace.yaml`）:

```yaml
overrides:
  vite@*: npm:@voidzero-dev/vite-plus-core@<Vite+ に対応する版>
  vitest@*: <Vite+ が使う vitest の版>
```

### Git フックを有効にする前の確認
`vp hooks enable` を実行する前に、次の2点を確かめ、**有効にするかをユーザーに聞く**。勝手に有効にしない。
- `vp hooks enable` は、リポジトリで共有する設定の `core.hooksPath` を書き換える。そのため、同じリポジトリのほかの worktree（ほかのブランチの作業場所や、本番用のチェックアウトなど）にもフックが効く。`git worktree list` で、ほかの worktree があるかを確かめる。
- Jujutsu（`jj`）は Git のフックを動かさない。`jj` でコミットするリポジトリでは、フックを有効にしてもコミットを止められない。`.jj/` があるかを確かめる。

有効にしない場合も、`.vite-hooks/pre-commit` と `staged` の設定は置いておき、`vp staged` を手で実行できるようにする。AGENTS.md に、フックを有効にしたかどうかと、コミットの前に `pnpm check` を実行することを書く。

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
   - 追加したカテゴリのルールで、最初から止めるものは、下の「最初から決めておく設定」に挙げたものだけにする。
3. **React 向けのルールをすべて無効にする。** 土台の `@nkzw/oxlint-config` は React 向けのルール（`react`、`react-hooks`）を含むため。
   - 無効にする方法（plugins の上書き、ルールの個別 off など）は、使っている Oxlint のバージョンで確認する。
   - 土台が要求する JS プラグインのパッケージ（`eslint-plugin-react-hooks` など）を、使わなくてもインストールする必要があるかを確認する。
   - **解決後の設定に `react/` と `react-hooks/` のルールが1つも残っていないことを確かめるスクリプトを用意し、CI で実行する。** 土台の更新で React のルールが増えても気づけるようにするため。
4. **Solid 2.0 のルール:** `eslint-plugin-solid` を `jsPlugins` に追加し、Solid 2.0 用の設定（`eslint-plugin-solid/configs/v2`）を適用する。Solid 公式テンプレートと同じ構成にする。
5. **アクセシビリティ:** Oxlint の `jsx-a11y` プラグインを有効にする（Solid の JSX で誤検知するルールがあれば個別に無効にする）。
6. **デザインシステム:** `@pandacss/eslint-plugin/oxlint`（`references/design-system.md` を参照）。
7. **コメント:**
   - `src/` には `@uinaf/oxlint-plugin-no-comments` の `uinaf/no-comments` を適用し、コメントを原則禁止する（下の「コメントの制限」を参照）。
   - `src/` 以外（設定ファイル、`tools/`、`scripts/`）には `eslint-plugin-no-comment-slop` を適用し、AI っぽいコメントだけを検出する。
8. **命名規則:** `eslint-plugin-check-file`（下の「命名規則」を参照）。
9. **UI の独自ルール:** スキルの `templates/tools/oxlint/ui-rules/` をプロジェクトの `tools/oxlint/ui-rules/` にコピーして登録する（`references/design-system.md` の「独自の lint ルール」を参照）。
10. **プロジェクト固有のルール:** 下の「Oxlint で追加するルール」。

### 最初から決めておく設定
次の6点は、この構成で必ずぶつかるので、最初から設定しておく。どれも設定ファイルに理由をコメントで残す。**この6点と、スキルのほかの箇所に書いてある例外（下の「AI slop 対策」の境界のモジュール、`Date` と `import.meta.env` の例外、デザインシステムの `overrides` など）のほかに、ルールを止める例外を足さない。** lint に報告されたら、コードを直す。直せない場合は、設定を変えずにユーザーに報告する。

| 設定 | 理由 |
|---|---|
| `typescript/prefer-readonly-parameter-types` を off にする | pedantic に入っているルール。Solid の props、DOM の要素、ライブラリの型は深く readonly にできず、すべての部品とハンドラーで報告されるため。props を `Readonly<{...}>` で書く習慣は続ける |
| `import/no-namespace` を off にする | Valibot は `import * as v from "valibot"` を推奨の書き方にしているため |
| `typescript/array-type` を `["error", { default: "array" }]` にする | 土台は `generic`（`Array<T>`）だが、スキルの `templates/` と `scripts/` は `T[]` と `readonly T[]` で書いている。コピーしたファイルをそのまま通すため |
| `typescript/consistent-type-definitions` を `src/app/router.ts` だけ off にする（`overrides`） | TanStack Router の型の登録（`declare module` の `Register`）は、ライブラリの宣言とマージするので interface でしか書けない。ほかのファイルは `type` のまま |
| `import/no-unassigned-import` の `allow` に `"**/*.css"` と `"**/app/styles/index.ts"` を入れる | スタイルシートは副作用のためだけに読み込む。Storybook（`.storybook/`）は CSS を直接読まず、`src/app/styles/index.ts` を経由して読む。型を使う lint が `.storybook/` から CSS ファイルを解決できないため |
| `src/app/routes/` を `eslint-plugin-check-file` の対象から外す | TanStack Router のルートファイル名（`__root.tsx`、`$id.tsx`、`_layout.tsx`）のため。下の「命名規則」を参照 |

```ts
// lint 設定（抜粋）
rules: {
  // Off: Solid の props、DOM、ライブラリの型は深く readonly にできない
  "typescript/prefer-readonly-parameter-types": "off",
  // Off: Valibot は `import * as v` を推奨している
  "import/no-namespace": "off",
  // スキルの templates と scripts の書き方（T[]）に合わせる
  "typescript/array-type": ["error", { default: "array" }],
  "typescript/consistent-type-definitions": ["error", "type"],
  // Storybook は src/app/styles/index.ts を経由してスタイルを読む
  "import/no-unassigned-import": ["error", { allow: ["**/*.css", "**/app/styles/index.ts"] }],
},
overrides: [
  {
    // TanStack Router の Register は interface でしかマージできない
    files: ["src/app/router.ts"],
    rules: { "typescript/consistent-type-definitions": "off" },
  },
  {
    // TanStack Router のルートファイル名（__root.tsx、$id.tsx）のため
    files: ["src/app/routes/**"],
    rules: {
      "check-file/filename-naming-convention": "off",
      "check-file/folder-naming-convention": "off",
    },
  },
],
```

### AI slop 対策
- 上の土台（anti-slop 由来のルール）、`uinaf/no-comments`、`eslint-plugin-no-comment-slop` で、AI が書きがちな根拠の薄いコードとコメントを拒否する。

### コメントの制限（`src/` のみ）
意図は名前・型・テストで伝え、「なぜそうしたか」はコミットメッセージに書く。そのため `src/` ではコメントを原則禁止する。
- `@uinaf/oxlint-plugin-no-comments` を devDependencies に追加し、`jsPlugins` に登録する。`overrides` で `src/**` にだけ `"uinaf/no-comments": "error"` を適用する。
- 許可されるのは次のものだけ。
  - ツールへの指示（`oxlint-disable`、`@ts-expect-error`、`@__PURE__`、`@vite-ignore` など）
  - ライセンスの表記
  - export された宣言（`shared/ui` の部品の props など、公開 API）の直前の JSDoc。Storybook のドキュメントや、AI が部品を探すときの説明になるので、`shared/ui` の公開 API には JSDoc を書く
  - `SAFETY:` で始まる、安全性の説明（避けられない型アサーションなど）。`safetyMarkers` は anti-slop 由来のルールの `markers` と同じ値にする
- TODO、JSX の中のコメント、内部のコードへの JSDoc は禁止。TODO は Issue にする。
- knip の `@public` など、再 export に付ける指示は使わない。公開 API は knip の `entry` で示す（下の「knip」を参照）。`uinaf/no-comments` の `allow` を足して通さない。
- `oxlint --fix`（`vp check --fix`）で、違反したコメントを自動で削除できる。セットアップ時に既存のコードへ一度実行し、消えた内容に必要な情報がないかを確認する。
- 設定ファイル、`tools/`、`scripts/` は対象外。lint のルールを無効にした理由や、独自ルール・スクリプトの判定の説明は、そこにコメントで書く。
- このプラグインは小さいプロジェクトのため、更新が止まった、または最新の Oxlint で動かなくなった場合は、anti-slop と同じようにプロジェクトの `tools/oxlint/` にコピーして使う。
- 境界のモジュール（各スライスの `api` セグメント、Valibot のスキーマ、`src/shared/config/env.ts`）で、`unknown` の引数や `typeof` のチェックを禁止するルールが有効になっている場合は、そこだけ無効にする。「外から来るデータは `unknown` で受けて parse する」方針と衝突するため。
- 使われていない無効化コメントを報告する設定（`reportUnusedDisableDirectives`）を有効にする。無効化コメントに理由を必須にするルールが Oxlint で使えれば、それも有効にする。
- AGENTS.md に「lint エラーを無効化コメントや設定の変更で黙らせない。直せない場合は理由を報告する」と書く。

### Oxlint で追加するルール
- `as` による型アサーションを禁止する（`as const` と、branded type を作るモジュールだけ例外）。
- `any` を禁止する。type-aware lint で、`any` がほかの値に広がるのも検出する。
- `Date` の使用を禁止する（外部ライブラリとのやり取りに必要な境界だけ例外）。
- `import.meta.env` の直接参照を禁止する（`src/shared/config/env.ts` だけ例外）。
- headless UI ライブラリを `shared/ui` の外から import することを禁止する（`no-restricted-imports`）。
- アイコンは `~icons/tabler/*` だけを許可し、ほかのアイコン集（`~icons/<tabler 以外>/*`）と、アイコンのパッケージ（`@tabler/icons-solidjs`、`lucide-solid`、`@lucide/solid` など）の import を禁止する（`no-restricted-imports` の `patterns`）。
- `style` カテゴリはまとめて有効にせず、次のルールだけ個別に有効にする。
  - `no-nested-ternary`: 三項演算子の入れ子を禁止する
  - `typescript/consistent-type-definitions`: 型の定義を `type` にそろえる（Valibot の `InferOutput` などと書き方をそろえるため）。`src/app/router.ts` だけ例外（上の「最初から決めておく設定」）
  - `typescript/array-type`: 配列の型の書き方を `T[]` にそろえる（上の「最初から決めておく設定」）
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
- 例外は **`src/app/routes/` の中だけ**にし、設定ファイル内で理由をコメントする（上の「最初から決めておく設定」）。TanStack Router のルートファイル（`__root.tsx`、`$id.tsx` など）があるため。
- Oxlint の `unicorn/filename-case` は使わない（ディレクトリ名をチェックできず、上のルールと重複するため）。
- 制約: lint は TS/TSX ファイルを起点に動くため、コード以外のファイル（画像、フォント、翻訳ファイル、Markdown）と、それしか入っていないディレクトリの名前はチェックされない。アセットを置くときは、手作業で kebab-case にそろえる。

### knip
- `knip.json` の `entry` に、最初から `src/shared/ui/index.ts` を入れる。Vite・Vitest・Storybook などの入口は、knip のプラグインが見つけるので書かない。

```json
{
  "$schema": "https://unpkg.com/knip@latest/schema.json",
  "entry": ["src/shared/ui/index.ts"]
}
```

- 理由: 手順では、ページを作る前に「最初にそろえる部品」（`references/design-system.md`）をそろえる。アプリでまだ使っていない部品は、そのままでは使われていない export として報告される。
- `shared/ui` の公開 API は、この `entry` で示す。knip の `@public` などのタグは使わない（上の「コメントの制限」を参照）。
- `includeEntryExports` は有効にしない。有効にすると、entry にした `src/shared/ui/index.ts` の export も報告されるため。
- 欠点: `shared/ui` の部品がアプリで使われなくなっても、knip は報告しない。部品を使わなくなったら、その部品も消す。

### 自動生成物の除外
自動生成物は、すべてのツール（lint、fmt、knip、steiger、カバレッジ）の対象から外す。
例: Panda の `styled-system/`、Paraglide の生成コード、TanStack Router の `routeTree.gen.ts`、`coverage/`、`storybook-static/`、`reports/`（Stryker）

## 依存関係の安全性
- pnpm の `minimumReleaseAge` を設定し、公開されたばかりのバージョンをすぐには入れない（目安は1日）。
- インストール時にスクリプトを実行できるパッケージを、許可リストで限定する。
- Renovate にも同じ待機期間を設定する。patch と minor はまとめて PR にし、major は個別の PR にする。
- RC 版で固定しているもの（TanStack Router など）は、正式版が出たら Renovate で通知されるようにする。

## 似た JSX とスタイルの洗い出し
- スキルの `scripts/find-similar-jsx.ts`（入口）と `scripts/find-similar-jsx/`（入口が読むモジュール）を、プロジェクトの `scripts/` にそのままコピーする。依存として `oxc-parser` を devDependencies に追加する。
  - 上の lint の設定（pedantic のファイル300行・関数50行の上限、正規表現の `u` フラグ、コメントの書き方など）に、そのまま通る形にしてある。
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
