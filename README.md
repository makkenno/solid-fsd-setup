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
│   ├── design-system.md         # トークン、レシピ、部品、モーション（動きを付ける場所）、独自 lint ルール
│   ├── testing.md               # Vitest、Storybook、動きのテストと録画、PBT、Mutation Testing
│   └── deploy-cloudflare.md     # 公開（任意）: Cloudflare Workers と cf
├── assets/
│   ├── design-picker.html       # デザインの土台を順番に選ぶツール
│   └── design-sample.example.js # ツールの右側に出すアプリの見本の例
├── scripts/
│   ├── find-similar-jsx.ts      # 似た JSX とスタイルの洗い出し（入口）
│   └── find-similar-jsx/        # 入口が読むモジュール
└── templates/
    ├── src/shared/lib/motion/   # 状態の変化に動きを付ける処理（FLIP、高さ、数）と、そのテスト
    ├── src/shared/ui/motion/    # FLIP で追う要素の入れ物（Motion）
    ├── src/shared/ui/auto-height/ # 高さをなめらかに変える入れ物（AutoHeight）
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

## 変更点

### 2026-12-13: 状態の変化に最初から動きを付ける
- `references/design-system.md` の「モーション」に「動きを付ける場所」の表を足しました。オーバーレイの開閉、項目の追加・削除・並べ替え、ドラッグ、高さが変わる所、空の表示との入れ替わり、数の変化、言語の切り替えなどについて、付ける動き、時間のトークン、動きを減らす設定のときの動きを決めています。
- ページを作るときに、画面で状態が変わる場所を `docs/motion-inventory.md` に洗い出してすべてに動きを付けることと、主な操作を Playwright で録画して確かめることを、手順と完了条件に足しました。
- モーダルの時間を、動く距離で分けました。中央に出るモーダルは `base`（350ms）、画面の端から出るシートは `modal`（600ms 前後）です。`fast`（150ms）のトークンを足しました。
- `height` を動かしてよい条件を書きました。
- FLIP（`createLayoutAnimation`、`Motion`）と `AutoHeight` のひな形を `templates/src/shared/` に入れました。
- `references/testing.md` に、テストで動きの終わりを待つ書き方と、録画のやり方を足しました。
- ボタンやメニューを「出るときは即座、消えるときはフェード」にする決まりは変えていません。

## 注意

- 内容は 2026年12月時点の情報に基づいています。Solid 2.0 は正式版が出たばかりで、周辺ライブラリの対応状況が変わりやすいため、スキルの最初の手順で互換性を確認させるようにしています。
- タイムゾーン（デフォルトは `Asia/Tokyo`）や i18n の対応言語（`ja` / `en`）は、プロジェクトに合わせて変更してください。

## ライセンス

[MIT](./LICENSE)
