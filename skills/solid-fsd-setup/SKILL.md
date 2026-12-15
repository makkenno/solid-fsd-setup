---
name: solid-fsd-setup
description: Solid.js 2.0 + Feature-Sliced Design 2.1 + Panda CSS のフロントエンドプロジェクトを、Vite+・Oxlint（Cloudflare preset + eslint-plugin-solid）・steiger・Valibot・Temporal・Paraglide・Storybook/Vitest まで含めてセットアップする。新規 FE プロジェクトの立ち上げ、または既存プロジェクトをこの構成に寄せるときに使う。
---

# Solid 2.0 + FSD フロントエンド プロジェクトセットアップ

Solid.js 2.0、Feature-Sliced Design 2.1（Pages First）、Panda CSS を軸に、型安全・デザインシステム・テストまで含めたフロントエンドの基盤を作るためのスキル。

この構成は 2026年12月時点の情報に基づく。Solid 2.0 は正式版が出たばかりで、周辺ライブラリの対応状況は流動的なので、**必ず「手順1」の互換性確認から始めること。**

## 参照ファイル

作業中、必要になった時点で読むこと。

| ファイル | 内容 |
|---|---|
| `references/tooling.md` | ツールチェーン、品質ツール、steiger・命名規則・knip・Renovate の設定方針、CI |
| `references/architecture.md` | FSD 2.1 の構成、Pages First の原則、import ルール、ルーティング、データ取得の置き場所 |
| `references/coding-policies.md` | 型安全（Valibot）、データ取得、環境変数、日付（Temporal）、i18n（Paraglide）の方針 |
| `references/design-foundations.md` | デザインの土台（原則、書体、本文、見出し、余白、色、角丸、影、浮くものの影）を決める手順 |
| `references/screen-design.md` | デザインの手順の最後の段階。画面の型（ホーム、一覧、詳細、読む画面、集中画面、設定、空の状態）ごとの骨組みと、各画面を通す「原則の点検」（全 12 項目）。外部のサービスへのログインは要らない |
| `assets/design-picker.html` | 土台を順番にビジュアルで選び、JSON・Panda の preset・原則の下書きを書き出すツール。ユーザーに開いてもらって使う |
| `assets/design-sample.example.js` | design-picker.html の右側に出す「作るアプリの見本」の例（架空のアプリ）。書き方は `references/design-foundations.md` の「アプリの見本を用意する」 |
| `references/design-system.md` | トークン、レシピ、部品（Park UI のレシピを Kobalte に付け替える手順と対応表を含む）、読み込み中の表示、モーション（動きを付ける場所の表を含む）、UI 品質の基準、Panda の strict 設定と独自 lint ルール |
| `references/testing.md` | Vitest、Storybook、動きのあるテストと録画、PBT、Mutation Testing |
| `references/deploy-cloudflare.md` | 公開（任意）。Cloudflare Workers の静的アセットに、`cf` で公開する手順 |
| `templates/src/shared/lib/motion/`、`templates/src/shared/ui/motion/`、`templates/src/shared/ui/auto-height/` | 状態の変化に動きを付ける部品（FLIP の `createLayoutAnimation` と `Motion`、高さを追う `AutoHeight` など）の実装とテスト。プロジェクトの `src/shared/` の同じ場所にコピーして使う（`references/design-system.md` の「動きを付ける道具」を参照） |
| `templates/src/shared/design-system/park-ui/` | Park UI のレシピを Kobalte に付け替えるための preset（条件、Kobalte の CSS 変数、トークン名の当てはめ、`textStyles`、動き）と、Dialog・Menu のレシピ、Park UI のライセンス。プロジェクトの `src/shared/design-system/park-ui/` にコピーして使う（`references/design-system.md` の「部品の見た目は Park UI のレシピから作る」を参照） |
| `templates/tools/oxlint/ui-rules/` | UI の独自 lint ルール 5 つの実装とテスト。プロジェクトの `tools/oxlint/ui-rules/` にコピーして使う（`references/design-system.md` を参照） |
| `scripts/find-similar-jsx.ts` と `scripts/find-similar-jsx/` | 似た JSX とスタイルを洗い出すスクリプト（入口のファイルと、それが読むモジュールのフォルダ）。両方をプロジェクトの `scripts/` にコピーして使う（`references/tooling.md` を参照） |

## 技術スタック

| 領域 | 採用 |
|---|---|
| ランタイムの管理 | mise（Node.js は最新の LTS。2026年12月時点では 26） |
| パッケージマネージャ | pnpm |
| ツールチェーン | Vite+（`vp`） |
| 言語 | TypeScript 6.x（strict を強化） |
| フレームワーク | Solid.js 2.0（`solid-js@^2` / `@solidjs/web@^2`） |
| ルーティング | TanStack Router（`@tanstack/solid-router`。RC の場合はバージョンを完全固定） |
| データ取得 | Solid 2.0 本体の非同期機能 + TanStack Query（`@tanstack/solid-query`。RC の場合はバージョンを完全固定） |
| スタイリング | Panda CSS（`strictTokens` / `strictPropertyValues`） |
| UI ライブラリ | Solid 2.0 対応の headless ライブラリを調べて選ぶ（手順2） |
| バリデーション | Valibot |
| 環境変数 | t3-env（`@t3-oss/env-core`）+ Valibot |
| 日付 | Temporal API + `temporal-polyfill` |
| i18n | Paraglide JS |
| アイコン | unplugin-icons（`compiler: 'solid'`）+ Iconify の Tabler（`@iconify-json/tabler`） |
| Lint | Oxlint: `@cloudflare/oxlint-config`（React 向けルールは除外）+ カテゴリ（correctness / suspicious / perf / pedantic）+ `eslint-plugin-solid`（v2）+ jsx-a11y + `@pandacss/eslint-plugin` + `@uinaf/oxlint-plugin-no-comments`（`src/` のみ）+ `eslint-plugin-no-comment-slop`（`src/` 以外）+ `eslint-plugin-check-file` + UI の独自ルール（`tools/oxlint/ui-rules/`） |
| Format | Oxfmt（Vite+ の `fmt`） |
| 構成チェック | steiger、knip、`eslint-plugin-check-file`（命名規則） |
| テスト | Vitest（unit + Storybook のブラウザモード）、fast-check、Stryker |
| API モック | MSW |
| その他 | size-limit、Renovate、GitHub Actions |

## 手順

### 0. デザインの土台を選んでもらう（最初に案内する）
セットアップには時間がかかるので、最初にユーザーにデザインの土台を選んでもらい、その間に AI は手順 1 以降を進める。
- まず、`references/design-foundations.md` の「入口を選ぶ」に従って、参考にしたいサイトや画像、ブランドの指定、Figma などのデザインデータがあるかを聞く。なければ ① 選ぶツール、参考があれば ② 参考から起こす（AI が JSON を書いてからツールで微調整してもらう）、デザインデータがあれば ③ 取り込む。
- ① と ② では、ツールを開く前に、作ろうとしているアプリの代表的な画面（1〜2 画面。例: 一覧と詳細、主要な操作の画面）の見本を用意する。見本は `references/design-foundations.md` の「アプリの見本を用意する」の形式で `design-sample.js` に書く。既存のプロジェクトに寄せるときは、今ある画面を見て見本を作る。何を作るかがまだ分からなければ、ユーザーに 1〜2 文で聞く。
- 見本を用意したら、`assets/design-picker.html`（このスキルのフォルダの中）を、ユーザーが開ける形で出す。出し方は `references/design-foundations.md` の「ツールの出し方」に従う（作業用のフォルダに、ツールと見本を並べて置いて開く）。ローカルで動いているなら、ブラウザで開いたうえで、ファイルの絶対パスも伝える。
- 次のように伝える: 「デザインの土台を選ぶツールを開きました。右側に、これから作るアプリの見本の画面を出しています。上から順に選び、最後のページの『まとめてコピー』を押して、ここに貼り付けてください。その間に、ほかのセットアップを進めておきます。」
- 貼り付けを待つ間も、手順 1〜3 と、手順 4 のうちデザインシステム以外の作業は進めてよい。
- **貼り付けられるまで、preset・`shared/ui` の部品・ページの作成には進まない。仮の値やおすすめの値で先に作らない。** ほかの作業が終わっても貼り付けがなければ、作業を止めて、もう一度ツールの場所を伝えて待つ。

### 1. 互換性を確認する（最初に必ず実施）
- 上の表の各ライブラリについて、最新版が Solid 2.0、Vite+、使用する Node のバージョンに対応しているかを、インストールする前に確認する。
- **非対応のものがあった場合、勝手にダウングレードしたり、別のライブラリに置き換えたり、自前で実装したりしないこと。** 何が問題で、どんな選択肢があるかをユーザーに報告し、指示を待つ。
- Solid 2.0 は 1.x と API が大きく違う。必ず Solid 2.0 の公式ドキュメントと移行ガイドに沿って書き、1.x の書き方（`createResource`、`<Suspense>`、`solid-js/web` からの import など）を使わない。

### 2. UI ライブラリを選ぶ
Solid 2.0 で使えて、Panda CSS でスタイルを付けられるものを調べ、比較表と推奨案を報告する。**ユーザーの承認を得てからインストールする。**

必須条件:
- npm の最新版の peerDependencies で `solid-js@^2` に対応している（1.x 専用、アルファ版のみのものは除く）
- WAI-ARIA とキーボード操作に対応している
- headless／unstyled で、Panda CSS でスタイルを付けられる
- Tailwind などほかの CSS ライブラリを前提にしていない

比較項目: Solid 2.0 対応版のバージョンと公開日、主要部品（Dialog、Popover、Menu、Select、Combobox、Tabs、Toast、Tooltip、フォーム系、DatePicker）の有無、メンテナンス状況、スタイル用のフック（`data-*` 属性など）、既知の制約、Temporal との組み合わせやすさ。

補足:
- 2026年12月時点で、Solid 2.0 に対応し、上の主要部品がそろう headless のライブラリは Kobalte 2 だった。現時点の状況を確認して報告に含める。
  - Ark UI と corvu は、Solid 2.0 に対応していなかった。そのため、Ark UI 向けの Park UI の部品（`components/solid`）は使えない。
  - Terracotta は Solid 2.0 に対応していたが、部品がどこまでそろうかは確認していない。候補に入れる場合は、主要部品の有無を調べる。
- 部品の見た目は、どのライブラリを選んでも、Park UI の Panda のレシピ（`packages/preset/src/recipes/`）を写して作る。Park UI の preset 全体は入れず、レシピだけを写して、選んだライブラリの部品に付け替える。手順と Kobalte との対応表は `references/design-system.md` の「部品の見た目は Park UI のレシピから作る」にある。
  - Kobalte 以外を選ぶ場合は、その対応表と同じ形で、Ark UI との違い（部品の名前、状態を示す属性、CSS 変数）を調べて報告に含める。
  - 比較表に「Park UI のレシピを当てはめやすいか」（スロットに当たる部品があるか、状態を `data-*` 属性で示すか、ポップアップの位置を CSS 変数で渡すか）を足す。

### 3. 基盤をセットアップする
`references/tooling.md` と `references/architecture.md` に従って、ツールチェーン、TypeScript、ディレクトリ構成、品質ツール、Git フック、CI を整える。
- Git フックを有効にする前に、`references/tooling.md` の「Git フックを有効にする前の確認」を確かめ、有効にするかをユーザーに聞く。

### 4. 方針を実装に落とす
`references/coding-policies.md` と `references/design-system.md` に従って、Valibot、TanStack Query、t3-env、Temporal、Paraglide、デザインシステム（preset、トークン、レシピ、`shared/ui`）を用意する。
- **デザインシステムは、手順 0 でユーザーが貼り付けた内容から作る。** 貼り付けられた内容のとおりに 3 つのファイル（選んだ結果の JSON、preset、原則の下書き）を作り、preset を `panda.config.ts` に追加する。値を AI が勝手に決めない。まだ貼り付けられていなければ、ここで止めて待つ。
- **ページを作る前に、`references/design-system.md` の「最初にそろえる部品」（`Heading` / `Text`、`Link`、`Card`、`PageLayout`、`ErrorState`、`EmptyState`、`Skeleton`、操作部品）をすべて用意する。**
- **部品の見た目は、Park UI のレシピを写して Kobalte の部品に付け替えて作る。AI がその場で見た目を考えない。** スキルの `templates/src/shared/design-system/park-ui/` を `src/shared/design-system/park-ui/` にコピーし、`parkUiPreset` を `panda.config.ts` の `presets` で design-picker の preset の後ろに置く。部品ごとの手順は `references/design-system.md` の「部品の見た目は Park UI のレシピから作る」に従い、写した元と書き換えた所を `docs/park-ui-mapping.md` に書く。色・書体・角丸・影は design-picker の土台を使い、Park UI の既定のテーマは持ち込まない。
- UI の独自 lint ルールも、ページを作る前に用意し、テストを通しておく。スキルの `templates/tools/oxlint/ui-rules/` をコピーして使い、新しく書き直さない。
- 動きを付ける部品（`Motion`、`AutoHeight` と `shared/lib/motion`）も、ページを作る前に用意し、テストを通しておく。スキルの `templates/src/shared/` のひな形をコピーして使い、新しく書き直さない。
- **ページを作るときは、`references/screen-design.md` に従って画面の型を決め、骨組みに沿って組み、スマホと PC の幅で撮って「原則の点検」に通す。** 結果を `docs/design-review.md` に書き、外れた所は部品・レシピ・トークンの側で直す。見本のサイトを見るのは任意で、ログインが要るサービスが使えなくても点検だけで進める。
- **ページを作るときは、画面で状態が変わる場所（オーバーレイの開閉、項目の追加・削除・並べ替え、ドラッグ、高さが変わる所、空の表示との入れ替わり、数の変化、言語の切り替えなど）を洗い出し、`docs/motion-inventory.md` に一覧を作って、すべてに動きを付ける。** どの変化にどの動きを付けるかは、`references/design-system.md` の「動きを付ける場所」の表に従う。表示を一瞬で切り替えたままにしない。

### 5. テスト環境を整える
`references/testing.md` に従って、Vitest の projects、Storybook、MSW、fast-check、Stryker を用意する。

### 6. AI エージェント向けのドキュメントを作る
- `AGENTS.md` に次のことを簡潔に書く。
  - 技術スタックと、Solid 2.0 の書き方の注意点
  - FSD のルール、Pages First の原則（業務の処理だけに適用し、見た目の部品はデザインシステムが先）、import のルール
  - ページを作る前に `shared/ui` の部品の一覧を確認し、必要な見た目の部品がなければ、ページに書かずに `shared/ui` に部品とレシピを足すこと
  - ページを作り終えたら `pnpm ui:duplicates` を実行し、報告された重複を `shared/ui` の部品やレシピに置き換えること
  - 型安全、データ取得、日付、i18n の方針
  - 「アプリのコードではセマンティックトークンだけを使う」「部品の見た目は `shared/ui` のレシピで決める」
  - 部品の見た目は Park UI のレシピを写して作り、AI がその場で考えないこと。部品を足すときは `references/design-system.md` の手順（レシピを写す → スロットを Kobalte の部品に当てはめる → 条件を足す → トークン名を土台に当てはめる → 動きをスキルのトークンに置き換える → Park UI のデモと Storybook で見比べる）に従い、`docs/park-ui-mapping.md` に写した元のコミットと書き換えた所を書くこと。レシピ本体はなるべく書き換えず、名前が合わないときは `park-ui/tokens.ts` に別名を足すこと。写したファイルの先頭にはライセンスの見出しを付けること
  - ページを作ったり大きく変えたりしたら、`references/screen-design.md` の画面の型の骨組みに沿って組み、「原則の点検」（主ボタンは 1 つ、ボタンは 3 段の強弱、文字の大小の差を大きく、枠でなく面と余白、色は中立の土台＋強調 1 色＋意味の色、集中画面はほかの物を消す、判定はその場で大きく意味の色、進み具合の形をそろえる、読む画面は本文が主役、空・鍵の状態は理由と次の行動、PC はサイドバー・中央の列・右の列、文言は短く）に通して `docs/design-review.md` を更新すること。プロジェクトにスキルがない人でも読めるよう、点検の 12 項目と画面の型の骨組みは `docs/design-review.md` の先頭に写しておく
  - 読み込み中はスケルトン（読み込み後と同じ大きさ）にし、スピナーを使わないこと
  - モーションの原則（操作への反応として使う、既定は EaseOutQuint で 0.35 秒以内、軽い操作に跳ね返りを付けない、ボタンやメニューは出るときは即座・消えるときはフェード、途中で中断できる、ホバーは強調だけ）
  - 状態の変化を一瞬で切り替えないこと。`docs/motion-inventory.md` に状態の変化と付けた動きの一覧を置き、表示が変わる場所を足したら、一覧と動きも足すこと。位置の変わる要素は `Motion` と `createLayoutAnimation()` の `animate()`、高さの変わる所は `AutoHeight` で動かし、ページに時間や keyframes を書かないこと
  - 主な操作を変えたら `pnpm motion:record` で録画し直し、動きを確かめること
  - テストの書き方と置き場所
  - 作業後に `pnpm check` を実行すること
  - lint エラーを無効化コメントや設定の変更で黙らせないこと（直せない場合は理由を報告する）
  - `src/` にはコメントを書かないこと（意図は名前・型・テストで伝え、理由はコミットメッセージに書く。例外は公開 API の JSDoc と `SAFETY:` の説明だけ）
  - `shared/ui` の公開 API は knip の `entry`（`src/shared/ui/index.ts`）で示し、knip の `@public` などのタグを使わないこと。knip は使われなくなった `shared/ui` の部品を報告しないので、部品を使わなくなったら、その部品も消すこと
- `CLAUDE.md` は `AGENTS.md` を参照するだけにし、内容を重複させない。
- Vite+ がエージェント向けファイルを生成する場合は、それと矛盾しないようにまとめる。

### 7. 完了を確認する
`package.json` に次のスクリプトを用意する（Vite+ で動かせるものは `vp` 経由）。

```
pnpm dev / build / lint / format / typecheck
pnpm test            # unit + storybook
pnpm test:coverage
pnpm test:mutation   # stryker（差分）
pnpm knip / steiger / size / storybook
pnpm motion:record   # 主な操作の録画（開発サーバーを動かして手で実行。check には含めない）
pnpm check           # lint（命名規則を含む） / format チェック / typecheck / test / knip / steiger
```

完了条件:
1. `pnpm check` と `pnpm size` がエラーなしで通る。
2. Git フックを有効にするとユーザーが決めた場合は、コミット時に `vp staged` が動く。有効にしない場合も、`vp staged` を手で実行できる。
3. サンプルとして次を作る。
   - Page を1つ（選んだ UI ライブラリ、Panda CSS、i18n、TanStack Query と MSW のモック API、Temporal の日付表示、読み込み中のスケルトンを使う）。見た目はすべて `shared/ui` の部品で作り、ページの `css()` には配置と余白しか書かない
   - その Page のテストと、play 関数つきのストーリーをコロケーションして置く
   - PBT を使ったテストを1つ（branded type か日付のロジック）
   - その Page の `docs/design-review.md`。スマホと PC の幅で撮り、`references/screen-design.md` の「原則の点検」の 12 項目がすべて「はい」か「対象外」になっている
   - その Page の `docs/motion-inventory.md`。画面で状態が変わる場所をすべて載せ、すべてに動きを付ける
   - `docs/park-ui-mapping.md`。Park UI から写した部品ごとに、写した元のコミットとパス、スロットと Kobalte の部品の対応、書き換えた所を書く。`src/shared/design-system/park-ui/park-ui.LICENSE` があり、写したファイルの先頭にライセンスの見出しがある。部品ごとに、Park UI のデモと Storybook を同じ variant で見比べた結果（形が合っているか、違う所とその理由）も書く
4. 主な操作を Playwright で録画して `docs/motion/` に置き、一瞬で切り替わる所がないことを確かめる（静止画では動きが分からないため）。動きを減らす設定でも1回録画する。やり方は `references/testing.md` の「動きを録画して確かめる」に従う。
5. ライブラリの互換性の確認結果と、RC 版などで固定したバージョンの一覧を報告する。

### 8. 公開する（任意）
公開先を Cloudflare Workers にする場合は、`references/deploy-cloudflare.md` に従う。ほかの公開先を使う場合や、まだ公開しない場合は、この手順を飛ばしてよい。

## この構成に含めないもの
Playwright による E2E テスト、ビジュアルリグレッションテスト、エラー監視。
（Vitest のブラウザモードで Playwright を使うことと、動きを確かめるために Playwright で録画することは問題ない）
