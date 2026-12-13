# デザインシステム

後からデザインを簡単にカスタマイズできるよう、「見た目を決める場所」を1か所に集め、それ以外の場所では見た目を決められないようにする。

トークンの値（色、文字、余白、角丸、影）とデザイン原則の決め方は、`references/design-foundations.md` を参照する。

## 構成
- デザインシステムの定義（トークン、レシピ、グローバルスタイル）は、Panda の preset（`definePreset`）として1か所にまとめる。置き場所を決めて報告すること（例: `src/shared/design-system/`。将来は別パッケージに切り出せる形にする）。
- **トークン**は2段階にする。
  - プリミティブ: 色のパレット、余白のスケールなど、生の値
  - セマンティック: `bg.surface`、`fg.default`、`fg.muted`、`border.default`、`accent.default`、`danger.default` など役割の名前。プリミティブを参照する
  - ライトモードとダークモードは、セマンティックトークンの条件で切り替えられるようにしておく（最初はライトだけでよい）
- **レシピ**: 部品の見た目のバリエーション（`variant`、`size` など）は、Panda 設定の recipe / slot recipe として定義する。部品のファイルの中で `cva` / `sva` を書かない。
- **部品**: headless ライブラリとレシピを組み合わせたラッパーを `shared/ui/<component-name>/` に置く。
  - ページ側には、レシピのバリエーションの props だけを公開する。見た目を上書きするための `class` や `css` の props は、基本的に公開しない。
  - UI は選んだライブラリのコンポーネントを優先して使う。ライブラリにないものだけ自前で作り、そのときは理由をコメントに書く。
- **レイアウト**: ページ側で書いてよいスタイルは、Panda のパターン（`stack`、`grid`、`flex` など）と、セマンティックトークンを使った配置・余白の指定だけにする（独自ルール `no-visual-styles-outside-design-system` で強制）。
- インライン style や別の CSS ファイルは使わない。

## 最初にそろえる部品
見た目は「デザインシステムが先」。ページを作り始める前に、少なくとも次の部品とレシピを `shared/ui` と preset に用意する。業務の処理と違い、「重複したら切り出す」を待たない（待つと、各ページが `css()` で同じ見た目を書き始め、デザインシステムが使われなくなる）。

| 部品 | 内容 |
|---|---|
| `Heading` / `Text` | 見出し・本文・補足の文字。Panda の `textStyles` で文字の大きさ・太さ・行の高さをトークン化し、色は `tone`（`default`、`muted`、`danger` など）で選ぶ |
| `Link` | リンクの見た目（TanStack Router の `Link` を包む） |
| `Card` | 背景・枠線・角丸・余白をまとめた入れ物 |
| `PageLayout` | ページの外枠（中央寄せ、最大幅、余白）と見出しの位置 |
| `ErrorState` | エラーの文言と「再試行」ボタン。`<Errored>` の fallback で使う |
| `EmptyState` | 0 件のときの表示 |
| `Skeleton` | 読み込み中の表示（下の「読み込み中の表示」を参照） |
| `Icon` | アイコンの表示。サイズは variant で選ぶ（下の「アイコン」を参照） |
| `Button`、`TextField` などの操作部品 | 選んだ headless ライブラリを包んだもの |

- 新しい見た目が必要になったら、ページに書かずに、ここに部品とレシピを足す。足した部品はストーリーを用意する。
- `shared/ui/index.ts` の公開一覧を見れば、使える部品が分かるようにしておく。

## アイコン
- **unplugin-icons** を Vite のプラグインとして使い、`compiler: 'solid'` を指定する。アイコンのデータは Iconify の **Tabler**（`@iconify-json/tabler`）だけを入れる。
  - unplugin-icons は SVG を JSX として出力し、Solid のコンパイラが変換するため、Solid のバージョンに左右されない。
  - Tabler 公式の Solid 版（`@tabler/icons-solidjs`）は、2026年12月時点で Solid 2.0 に非対応のため使わない（対応状況はセットアップ時に確認する）。
  - 型は `tsconfig.json` の `types` に `unplugin-icons/types/solid` を追加する。
- アイコンは `import IconHome from "~icons/tabler/home";` のように読み込む。**Tabler 以外のアイコン集は使わない**（線の太さや絵柄がばらつくため。lint で強制）。
- アイコンは、`shared/ui` の `Icon` 部品を通して表示する。
  - `Icon` は、アイコンの部品と、サイズの variant（`sm` / `md` / `lg` など）を受け取る。サイズはトークンで定義し、レシピで指定する。
  - 色は指定せず、周りの文字の色（`currentColor`）を受け継ぐ。色を変えたいときは、`Text` や `Button` など親の部品の `tone` で変える。
  - アイコン側の `width` / `height` / `color` などの props を、ページから直接使わない。
  - 意味のあるアイコン（ボタンの中のアイコンだけ、など）には `label` を必須にし、`aria-label` を付ける。飾りのアイコンには `aria-hidden` を付ける。
- unplugin-icons の標準のサイズ（`1.2em`）は使わず、`Icon` のレシピのサイズに統一する（`scale: 0` などで標準のサイズを外せるかをセットアップ時に確認する）。

## 読み込み中の表示
- 読み込み中の表示は**スケルトン**にする。スピナーや「読み込み中…」の文字は使わない。
- スケルトンは、読み込み後の内容と同じ大きさ・同じレイアウトにする（切り替わるときに周りがずれないように）。
- `shared/ui` には `Skeleton` だけを置き、スピナーの部品は作らない。画面ごとのスケルトンは `<名前>Skeleton`（例: `UserCardSkeleton`）という名前にする。
- 読み込み中に何も表示しない状態を作らない。Solid 2.0 の `<Loading>` には必ず `fallback` にスケルトンを渡す（独自ルール `loading-requires-skeleton` で強制）。
- 再取得中は画面をスケルトンに戻さず、`isPending` で控えめに示す（`<Loading>` が最初の読み込みのときだけ fallback を出すのを活かす）。

## モーション
参考: usagimaru「UIアニメーションを心地よくするための匙加減」（https://clickandmagic.com/notes/the_art_of_ui_animation ）。値はこの記事を基準にし、実機で触って微調整する。

### 原則
- アニメーションは、ユーザーの操作への反応として使う。例外は、機能の存在を知らせるときと、システムの処理の進み具合を示すときだけ。
- 動きは「A から B に状態が変わった」ことを補うためのもの。どこから来て、何が起きて、次に何があるかが伝わるようにする。
- ホバーは強調表示だけに使う。ホバーでメニューを開いたり、項目を選択したりしない（タッチ操作やキーボードにはホバーがないため。独自ルール `no-hover-interaction` で強制）。

### 時間（`durations` トークン）
- ほとんどの遷移は 0.35 秒以内に大部分が終わるようにする。
- 調整は 10〜100ms 刻みで行う。
- 大きな要素の移動だけ、イージングを工夫したうえで約 1.0 秒まで許す。
- 出るときと消えるときで時間を変えてよい（例: 拡大して出る 0.35 秒、縮んで消える 0.25 秒）。
- トークンの例（名前と値は調整してよい）: `instant`（0ms）、`exit`（250ms）、`base`（350ms）、`modal`（500〜700ms）、`large`（1000ms）。**1000ms を超えるトークンは作らない。**

### イージング（`easings` トークン）
- 標準の `ease`、`ease-in-out`、`ease-out` は使わない。**トークンとして定義しないことで、使えなくする**（`strictTokens` により、トークン以外の値はエラーになる）。
- 既定は EaseOutQuint（`cubic-bezier(0.22, 1, 0.36, 1)`）。代わりの候補は EaseOutQuart（`cubic-bezier(0.25, 1, 0.5, 1)`）と EaseOutExpo（`cubic-bezier(0.16, 1, 0.3, 1)`）。
- 動き出しにもカーブが必要なときだけ、EaseInOutQuint（`cubic-bezier(0.83, 0, 0.17, 1)`）を使う。
- `linear` は、流れる文字（マーキー）のように一定速度で動かすときだけに使う。
- モーダルは、EaseOutQuint で 0.5〜0.7 秒前後にすると、iOS のモーダルの出方に近くなる。
- バネのような動きが必要な場合は、行き過ぎない（減衰比 1.0）設定にする。

### 跳ね返り
- クリックのような軽い操作に、跳ね返る動きを付けない。
- 跳ね返りは、フリックのように目に見える力が加わった動きにだけ使う。
- 自動で現れる要素（通知のバナーなど）も、跳ね返りではなく EaseOutQuint でなめらかに出す。
- 行き過ぎるイージング（back 系など）はトークンとして定義しない。

### 出る・消える
- ボタンやメニューは、現れるときは即座に表示し（入力が受け付けられたことがすぐ伝わるため）、消えるときはなめらかにフェードアウトする。レシピで出る側を `instant`、消える側を `exit` にする。
- ダイアログやシートは、条件付きで描画せず `open` で開閉する。閉じるアニメーションが終わる前に中身が消えないようにする（独自ルール `no-conditional-overlay` で強制）。

### 中断できること
- 動いている途中の要素を、ユーザーが逆向きに戻したり、別の方向に動かしたりできるようにする。
- アニメーションが終わるまで入力を止めない（もたつきを感じさせ、連打を招くため）。
- 途中で止められる必要のある動き（ドロワー、シート、アコーディオンの開閉）は、keyframes ではなく transition で書く（transition は途中から逆向きに戻れるため）。

### 動きを減らす設定
- （記事の範囲外の追加）OS の「視差効果を減らす」設定（`prefers-reduced-motion: reduce`）が有効なときは、移動や拡大縮小をやめてフェードだけにする。Panda のグローバルスタイルと各レシピの条件で対応する。

## UI 品質の基準
次の基準は、lint で後からチェックするのではなく、**トークンとレシピに最初から組み込み、`shared/ui` の部品を使えば自然に守られる**ようにする。

| 基準 | 組み込み方 |
|---|---|
| フォーカスの表示は、キーボード操作のときだけ出す | レシピでは `_focusVisible` を使う。`_focus` は使わない（独自ルール `prefer-focus-visible` で強制） |
| 小さい操作部品も、押しやすい広さにする | ボタンやアイコンボタンのレシピで、見た目より広いタップ領域を確保する |
| クリックできる要素のカーソルと選択の挙動をそろえる | 操作部品のレシピの基本スタイルで、カーソルを統一し、ダブルクリックでラベルが選択されないようにする |
| 入れ子の角丸の中心をそろえる | 内側の角丸 = 外側の角丸 − 内側の余白、になるようにトークンを組み合わせる |
| スクロールするメニューの端を隠さない | Select やメニューのレシピで、`scrollPaddingBlock` を余白と同じ値にする |
| 太い標準のスクロールバーを出さない | グローバルスタイルでスクロールバーを細くする |
| 数字だけの表示は等幅数字にする | 金額・件数などのテキストのレシピで `fontVariantNumeric: tabular-nums` を指定する（文字の切り替わりで幅がガタつかないように） |
| スマホで入力欄を 16px 未満にしない | 入力欄のレシピの文字サイズを 16px 以上にする（iOS Safari が拡大してしまうため） |
| 文字間隔を詰めすぎない | `letterSpacings` トークンを -2%〜0% の範囲だけにする |
| ぼかしを強くしすぎない | `blurs` トークンを 20px 以下だけにする |
| 画面の高さには `dvh` を使う | `sizes` トークンに `dvh` 単位の値だけを定義し、`100vh` を使えなくする |
| ポップオーバーやメニューは、トリガーの位置から拡大する | headless ライブラリが提供する transform-origin の CSS 変数をレシピで使う |
| アイコンやテキストの切り替えにも動きを付ける | 切り替わる部品（コピー → 完了 など）は、フェードやクロスフェードを付けたレシピにする |

## 強制する仕組み
- Panda の設定で `strictTokens: true` と `strictPropertyValues: true` を有効にする。
- `@pandacss/eslint-plugin` の Oxlint 用の入口（`@pandacss/eslint-plugin/oxlint`）を、Vite+ の `lint` 設定の `jsPlugins` に追加する。
  - recommended 相当のルール（`no-invalid-token-paths`、`prefer-token` など）をすべて有効にする。
  - オプションの `no-primitive-token` を有効にし、アプリのコードではセマンティックトークンだけを使わせる。デザインシステムの定義ファイルだけは例外にする。
  - エスケープハッチ（`[xxx]` 構文）を禁止するルールがあれば有効にする。なければ、使ってよい場所をデザインシステムの中だけに限定する方法を報告する。
  - Oxlint の JS プラグインがマルチスレッド実行で正しく動くかを確認する（過去に、警告が出なくなる不具合が報告されていた）。
- `no-restricted-imports` で、headless UI ライブラリを `shared/ui` の外から import することを禁止する。
- Panda のパッケージ（`@pandacss/*`）は、すべて同じバージョンにそろえる。
- UI の独自 lint ルール（下の「独自の lint ルール」）を用意する。

## 独自の lint ルール
既存の lint プラグイン（systomic など）は React と Tailwind が前提で、Solid 2.0 と Panda CSS では効かないため、プロジェクトの中に独自のルールを置く。**実装とテストはスキルの `templates/tools/oxlint/ui-rules/` に完成品があるので、それをコピーして使う**（新しく書き直さない）。

### 導入
1. スキルの `templates/tools/oxlint/ui-rules/` を、プロジェクトの `tools/oxlint/ui-rules/` にそのままコピーする。
2. devDependencies に `@oxlint/plugins`（ルールの型と `defineRule`）と `oxlint`（テストで使う `oxlint/plugins-dev` の RuleTester）を追加する。Vite+ が同梱する Oxlint と、追加する `oxlint` のバージョンをそろえる。
3. Vitest の `unit` project の対象に `tools/**/*.test.ts` を含め、`pnpm test` でルールのテストも実行する。`unit` project では `globals: true` にする。RuleTester は、グローバルの `describe` と `it` を見つけて Vitest のテストとして動く（`vite-plus/test` から読み込んで RuleTester に代入する書き方は、型を使う lint に通らないため）。
4. Vite+ の `lint` 設定に登録する。

```ts
// vite.config.ts の lint 内
jsPlugins: [{ name: "ui", specifier: "./tools/oxlint/ui-rules/index.ts" }],
rules: {
  "ui/loading-requires-skeleton": "error",
  "ui/no-conditional-overlay": "error",
  "ui/no-hover-interaction": "error",
  "ui/prefer-focus-visible": "error",
},
overrides: [
  {
    // デザインシステムを使う側のレイヤーだけ、見た目のスタイルを禁止する
    files: ["src/{pages,widgets,features,entities}/**"],
    rules: { "ui/no-visual-styles-outside-design-system": "error" },
  },
  {
    // ホバーで動く処理が本当に必要な部品だけ、理由を書いて個別に許可する
    // 例: files: ["src/shared/ui/tooltip/**"], rules: { "ui/no-hover-interaction": "off" }
  },
],
```

### ルール

| ルール | 内容 | オプション |
|---|---|---|
| `loading-requires-skeleton` | `<Loading>` には `fallback` が必須。`fallback` に渡す要素（フラグメントの中も含む）は、すべて名前が `Skeleton` で終わること。文字、スピナー、`null`、変数は不可 | `components`（標準 `["Loading"]`）、`skeletonPattern`（標準 `"Skeleton$"`） |
| `no-conditional-overlay` | ダイアログ、シート、ドロワー、ポップオーバーなどを、`<Show>`・`<Match>` の中や `&&`・`\|\|`・`??`・三項演算子で条件付きで描画しない。`open` で開閉する。常に描画している overlay の中身の条件分岐や、別の部品の関数の中は対象外 | `components`（標準 `AlertDialog`、`Dialog`、`Drawer`、`Modal`、`Popover`、`Sheet`）、`conditionals`（標準 `["Match", "Show"]`） |
| `prefer-focus-visible` | Panda のスタイルやレシピで `_focus` や `&:focus` を使わない。`_focusVisible` を使う（`_focusWithin`、`&:focus-within` は可） | なし |
| `no-hover-interaction` | `onMouseEnter`、`onMouseOver`、`onPointerEnter`（`onmouseenter`、`on:mouseenter` も）を使わない。ホバーは見た目の強調（Panda の `_hover`）だけに使う。必要な部品だけ、lint 設定の `overrides` で理由を書いて無効にする | `events`（標準 `["mouseenter", "mouseover", "pointerenter"]`） |
| `no-visual-styles-outside-design-system` | `css()` と Panda のパターン（`stack`、`flex`、`grid` など）に渡すスタイルで、配置と余白のプロパティだけを許可する。ブレークポイント（`md` など）や条件（`_hover` など）の中も同じく検査する。それ以外（色、背景、枠線、角丸、影、文字の大きさ・太さ・行の高さ、`textStyle`、`transition` など）はエラーにし、`shared/ui` の部品を使うよう案内する。`overrides` で `pages`、`widgets`、`features`、`entities` にだけ適用する | `allowed`（許可するプロパティの一覧を置き換える）、`callees`（検査する関数。`styled.div` なども追加できる） |

- ルールを変えたり足したりするときは、同じディレクトリのテスト（`*.test.ts`）に、正しいコードと違反するコードの両方を足す。
- 時間、イージング、ぼかし、文字間隔、画面の高さなどの「値」の制限は、lint ではなくトークンの定義で行う（`strictTokens` により、トークン以外の値はエラーになる）。

## カタログ
- Storybook に、トークンの一覧ページ（色、タイポグラフィ、余白、角丸、影、時間、イージング）を作る。時間とイージングは、実際に動きを確かめられるページにする。
- `shared/ui` の各部品は、すべてのバリエーションをストーリーとして用意する。
- a11y アドオンで、コントラスト不足をテストで検出する。

## 将来の拡張（最初は実装しない）
- デザイナーと Figma で連携する段階になったら、トークンの正本を DTCG 形式の JSON に移し、Terrazzo などで Panda の preset を生成する。
- トークンの名前と構造は、その移行がしやすいように「プリミティブ / セマンティック」で整理しておく。
