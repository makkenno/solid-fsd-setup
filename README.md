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

UI ライブラリは固定せず、Solid 2.0 に対応した headless ライブラリをエージェントに調べさせ、承認を得てから導入する手順になっています。部品の見た目は、[Park UI](https://github.com/chakra-ui/park-ui) の Panda のレシピを写し、選んだライブラリ（2026年12月時点では Kobalte）の部品に付け替えて作ります。

## 構成

```
skills/solid-fsd-setup/
├── SKILL.md                     # 手順の本体
├── references/
│   ├── tooling.md               # ツールチェーン、品質ツール、CI
│   ├── architecture.md          # FSD、Pages First、ルーティング、データ取得の置き場所
│   ├── coding-policies.md       # Valibot、データ取得、t3-env、Temporal、Paraglide
│   ├── design-foundations.md    # デザインの土台（原則・文字・色など）を決める手順
│   ├── screen-design.md         # 画面の型ごとの骨組みと、各画面を通す原則の点検（全 12 項目）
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
    ├── src/shared/design-system/park-ui/ # Park UI のレシピを Kobalte に付け替える preset と、Dialog・Menu のレシピ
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

### 2026-12-15: 画面の組み立てと原則の点検を足す
- 土台の値がよくても、値の使い方と画面の組み立て方で見た目の差が大きく開くため、デザインの手順の最後に「原則の点検」を置きました。`references/screen-design.md` に、全 12 項目の原則（主ボタンは 1 つ、ボタンは 3 段の強弱、文字の大小の差を大きく、枠でなく面と余白、色の役割、集中画面、判定の返し方、進み具合の形、読む画面、空・鍵の状態、PC の 3 列、文言）と、画面の型（ホーム、一覧、詳細、読む画面、集中画面、設定、空の状態）ごとの骨組みを書いています。
- ページを作ったら、スマホと PC の幅で撮って点検に通し、結果を `docs/design-review.md` に書く手順を、`SKILL.md` の手順 4・6・7 に足しました。
- 見本のサイトを見る手順は任意にしました。ログインが要るサービスを使えなくても、点検だけで最後まで進められます。
- design-picker に「浮くもの」のステップを足しました。メニュー、ポップオーバー、ダイアログ、トーストの影を選び、preset に `shadows.float`（ライトとダークで切り替わる）と `borders.float` として書き出します。Park UI のひな形の `shadows.md`〜`xl` と、Dialog・Menu の枠線を、これにつなぎ直しました。

### 2026-12-13: 部品の見た目を Park UI のレシピから作る
- `shared/ui` の部品の見た目は、Park UI（MIT）の Panda のレシピを写し、Kobalte の部品に付け替えて作ることにしました。部品ごとにエージェントがその場で見た目を考えません。
- `references/design-system.md` に「部品の見た目は Park UI のレシピから作る」を足しました。手順、Ark UI と Kobalte の対応表（Dialog、AlertDialog、DropdownMenu、Popover、Tooltip、Select、Tabs、TextField、Checkbox、Switch）、足す条件、トークン名の当てはめ、動きの置き換え、`docs/park-ui-mapping.md` の書き方、ライセンスの扱いを書いています。
- 色・書体・角丸・影は design-picker で選んだ土台を使い、Park UI からは部品の形（スロット、大きさ、余白、種類、状態の見せ方）だけを写します。動きは、keyframes ではなく transition にし、スキルの時間とイージングのトークンを使います。
- `templates/src/shared/design-system/park-ui/` に、Park UI のレシピを Kobalte に付け替えるための preset（条件、Kobalte の CSS 変数、トークン名の当てはめ、`textStyles`）と、Dialog・Menu のレシピ、Park UI のライセンスを入れました。
- design-picker の書き出しに、preset-panda の余白・大きさ・ブレークポイント・文字の太さの目盛り、幕の色（`bg.backdrop`）、`accent.subtleHover`、`fast` の時間を足しました。イージングの名前を `outQuint` などにそろえ、書き出した preset のコメントを JSDoc にしました（`src/` のコメントの制限に通すため）。
- `SKILL.md` の手順 2（UI ライブラリを選ぶ）、手順 4、手順 6（AGENTS.md）、手順 7（完了の確認）を、この作り方に合わせました。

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
