# solid-fsd-setup

Solid.js 2.0 + Feature-Sliced Design 2.1 + Panda CSS のフロントエンドプロジェクトを、AI エージェントにセットアップさせるためのスキルです。

## 含まれる構成

- **フレームワーク**: Solid.js 2.0、TanStack Router、TanStack Query
- **ツールチェーン**: Vite+、mise（Node.js LTS）、pnpm
- **スタイリング**: Panda CSS（strict 設定 + 公式 lint）によるデザインシステム
- **ディレクトリ構成**: Feature-Sliced Design 2.1（Pages First）を steiger で強制
- **品質**: Oxlint（@cloudflare/oxlint-config + eslint-plugin-solid）、Oxfmt、@uinaf/oxlint-plugin-no-comments（src のコメントを原則禁止）、eslint-plugin-no-comment-slop、eslint-plugin-check-file（kebab-case）、knip、size-limit、Renovate
- **型安全**: Valibot（境界では `unknown` で受けて parse、branded type）、t3-env
- **日付 / i18n**: Temporal API、Paraglide JS
- **テスト**: Vitest、Storybook（play 関数を Vitest で実行）、MSW、fast-check（PBT）、Stryker（Mutation Testing）

UI ライブラリは固定せず、Solid 2.0 に対応した headless ライブラリをエージェントに調べさせ、承認を得てから導入する手順になっています。

## 構成

```
skills/solid-fsd-setup/
├── SKILL.md                     # 手順の本体
├── references/
│   ├── tooling.md               # ツールチェーン、品質ツール、CI
│   ├── architecture.md          # FSD、Pages First、ルーティング、データ取得の置き場所
│   ├── coding-policies.md       # Valibot、データ取得、t3-env、Temporal、Paraglide
│   ├── design-foundations.md    # デザインの土台（原則・文字・色など）を決める手順
│   ├── design-system.md         # トークン、レシピ、部品、モーション、独自 lint ルール
│   ├── testing.md               # Vitest、Storybook、PBT、Mutation Testing
│   └── deploy-cloudflare.md     # 公開（任意）: Cloudflare Workers と cf
├── assets/
│   ├── design-picker.html       # デザインの土台を順番に選ぶツール
│   └── design-sample.example.js # ツールの右側に出すアプリの見本の例
├── scripts/
│   ├── find-similar-jsx.ts      # 似た JSX とスタイルの洗い出し（入口）
│   └── find-similar-jsx/        # 入口が読むモジュール
└── templates/
    └── tools/oxlint/ui-rules/   # UI の独自 lint ルール（実装とテスト）
```

## インストール

### npx（おすすめ）

[skills CLI](https://github.com/vercel-labs/skills) を使うと、Claude Code、Codex、Cursor などのエージェントにまとめてインストールできます。

```sh
# 対話形式でインストール先のエージェントを選ぶ
npx skills add makkenno/solid-fsd-setup

# Claude Code に、ユーザー単位（全プロジェクト共通）でインストールする
npx skills add makkenno/solid-fsd-setup -g -a claude-code

# 確認なしでインストールする
npx skills add makkenno/solid-fsd-setup -g -a claude-code -y
```

`-g` を付けないと、今いるプロジェクトのディレクトリにインストールされます（チームで共有する場合はこちら）。

### 手動でコピーする

`skills/solid-fsd-setup/` を、プロジェクトの `.claude/skills/` か、ユーザー単位の `~/.claude/skills/` にコピーします。

```sh
git clone https://github.com/makkenno/solid-fsd-setup.git
cp -r solid-fsd-setup/skills/solid-fsd-setup ~/.claude/skills/
```

## 使い方

インストール後、エージェントに「Solid 2.0 + FSD でプロジェクトをセットアップして」のように依頼すると、スキルが使われます。

スキルに対応していないエージェントでも、`SKILL.md` と `references/` をそのまま指示として渡せば使えます。

## 注意

- 内容は 2026年12月時点の情報に基づいています。Solid 2.0 は正式版が出たばかりで、周辺ライブラリの対応状況が変わりやすいため、スキルの最初の手順で互換性を確認させるようにしています。
- タイムゾーン（デフォルトは `Asia/Tokyo`）や i18n の対応言語（`ja` / `en`）は、プロジェクトに合わせて変更してください。

## ライセンス

[MIT](./LICENSE)
