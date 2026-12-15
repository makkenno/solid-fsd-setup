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
  - 部品の形（スロット、大きさ、余白、種類、状態の見せ方）は、Park UI のレシピを写して作る。部品ごとに AI がその場で見た目を考えない（下の「部品の見た目は Park UI のレシピから作る」を参照）。
  - 色・書体・角丸・影などの値は、手順 0 の design-picker で選んだ土台のトークンを使う。Park UI の既定のテーマの値は持ち込まない。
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
| `Card` | 背景・枠線・角丸・余白をまとめた入れ物。押せるものと、その画面の主役だけに使う。一覧は箱を並べず、1 つの面の中を区切り線で分ける部品にする（`references/screen-design.md` の原則 4） |
| `PageLayout` | ページの外枠（中央寄せ、最大幅、余白）と見出しの位置。PC の幅でサイドバー・中央の列・右の列を持つ形と、ナビゲーションを消す集中画面の形を variant で用意する（`references/screen-design.md` の原則 6 と 11） |
| `ErrorState` | エラーの文言と「再試行」ボタン。`<Errored>` の fallback で使う |
| `EmptyState` | 0 件のときの表示。理由の 1 文と、次にすることのボタン 1 つを必ず受け取る（`references/screen-design.md` の原則 10） |
| `Skeleton` | 読み込み中の表示（下の「読み込み中の表示」を参照） |
| `Icon` | アイコンの表示。サイズは variant で選ぶ（下の「アイコン」を参照） |
| `Motion` / `AutoHeight` | 状態の変化に動きを付ける入れ物。位置の変化（FLIP）と高さの変化を追う。スキルの `templates/` のひな形をコピーする（下の「モーション」の「動きを付ける道具」を参照） |
| `Button`、`TextField` などの操作部品 | 選んだ headless ライブラリを包んだもの。`Button` の variant は「塗り」「薄い色か枠」「文字だけ」の 3 段と「危険」にする（`references/screen-design.md` の原則 2） |
| `Dialog` / `ConfirmDialog`、`Menu`（使う画面があるとき） | Kobalte の `Dialog`・`AlertDialog`・`DropdownMenu` を包んだもの。レシピはスキルの `templates/src/shared/design-system/park-ui/` のひな形をコピーする |

- Park UI に同じ部品のレシピがあるもの（`Heading`・`Text`、`Link`、`Card`、`Skeleton`、`Icon`、`Button`、`TextField`、`Dialog`、`Menu` など）は、下の「部品の見た目は Park UI のレシピから作る」の手順で作る。Park UI にない部品（`PageLayout`、`ErrorState`、`EmptyState` など）は、Park UI のレシピを組み合わせて作り、使ったレシピを `docs/park-ui-mapping.md` に書く。
- 新しい見た目が必要になったら、ページに書かずに、ここに部品とレシピを足す。足した部品はストーリーを用意する。
- `shared/ui/index.ts` の公開一覧を見れば、使える部品が分かるようにしておく。

## 部品の見た目は Park UI のレシピから作る
`shared/ui` の部品の見た目は、Park UI（https://github.com/chakra-ui/park-ui 、MIT）の Panda のレシピ（`packages/preset/src/recipes/`）を写し、Kobalte の部品に付け替えて作る。部品ごとに AI がその場で見た目を考えると、部品ごとに大きさや余白の決め方がばらつくためである。Park UI は Ark UI 向けのレシピなので、Ark UI と Kobalte の違い（部品の名前、状態を示す属性、CSS 変数）を埋めてから使う。

分担は次のとおりにする。

| 何を | どこから |
|---|---|
| 部品の形（スロット、大きさ、余白、種類、状態の見せ方） | Park UI のレシピ |
| 色・書体・文字の大きさ・角丸・影 | 手順 0 の design-picker で選んだ土台（`src/shared/design-system/preset.ts`） |
| 余白と大きさの数の目盛り、ブレークポイント | Panda の `@pandacss/preset-panda` の値（design-picker の書き出しに入っている） |
| 動き（時間、イージング、出る・消える） | このファイルの「モーション」 |

Park UI の既定のテーマ（色の段階、影、時間、イージング、keyframes）は持ち込まない。Park UI のレシピが参照するトークンの名前は、下の「トークン名の当てはめ」で土台のトークンにつなぐ。

### 用意するもの
スキルの `templates/src/shared/design-system/park-ui/` を、プロジェクトの `src/shared/design-system/park-ui/` にそのままコピーする。中身は次のとおりである。

| ファイル | 内容 |
|---|---|
| `preset.ts` | `parkUiPreset`。下のファイルをまとめた Panda の preset。`panda.config.ts` の `presets` で、design-picker の preset の後ろに置く |
| `conditions.ts` | Park UI の条件に、Kobalte の属性（`data-expanded`、`data-indeterminate`、`data-pressed`）を足したもの |
| `kobalte-vars.ts` | Ark UI が付ける CSS 変数を、Kobalte の変数から作り直すスタイル |
| `tokens.ts` | Park UI のトークン名を、土台のトークンに向けた別名。値は持たない。重なりの順番（`zIndex`）だけは Park UI の値を使う（見た目ではなく、どの層が上に来るかを決める値のため） |
| `text-styles.ts` | Park UI の `textStyles`（`xs`〜`3xl`、`label`）を、土台の文字の大きさと行の高さに当てはめたもの。`layerStyles` の `disabled` |
| `global-css.ts` | 枠線・プレースホルダー・選択・フォーカスの輪の色を、土台のトークンから決める変数 |
| `motion.ts` | Park UI の開閉の keyframes を transition に置き換える `openCloseFrom()` |
| `recipes/dialog.ts`、`recipes/menu.ts` | Kobalte の `Dialog`・`AlertDialog`・`DropdownMenu` に付け替えた、Park UI の `dialog` と `menu` のレシピ |
| `park-ui.LICENSE` | Park UI の MIT ライセンスの全文 |

```ts
// panda.config.ts（抜粋）
import { parkUiPreset } from "./src/shared/design-system/park-ui/preset.ts";
import { designPreset } from "./src/shared/design-system/preset.ts";

export default defineConfig({
  presets: ["@pandacss/preset-base", designPreset, parkUiPreset],
  // strictTokens、strictPropertyValues などはそのまま
});
```

- `@pandacss/preset-panda` は `presets` に入れない。入れると、Panda の既定の色・影・時間・イージングが入り、土台の値やモーションの決まりとぶつかるため。Park UI が前提にする数の目盛りは、design-picker の書き出しに入っている。
- design-picker を開き直して preset を書き出し直しても、`park-ui/` は消えない。レシピは `park-ui/` 側に足していく。
- 部品のラッパー（`shared/ui/dialog/` など）は、ひな形にしていない。下の手順で作る。
- ひな形の `dialog` と `menu` は、Park UI のコミット `102769cc91a9d36753dbc5893c74b7954b495efe` から写し、次の所を書き換えてある。コピーしたら、この内容を `docs/park-ui-mapping.md` に写す。
  - 両方: `@ark-ui/react/anatomy` の読み込みを、同じスロット名の文字列の配列にした。書き出す名前を `dialogRecipe`・`menuRecipe` にした。`_open`・`_closed` の keyframes を transition にし、閉じる途中の要素に `pointerEvents: "none"` を足した。`content` に `border: "float"`（浮くものの枠線。土台の「影と枠線」の選び方にかかわらず必ず引く）を足した。
  - `dialog`: 幕は開く `base`・閉じる `exit` のフェードにした。`motionPreset` の5つの keyframes を、同じ移動量の `openCloseFrom()` にし、既定を `scale` から `slide-in-top` にした（「動きを付ける場所」の表の「少し上から下りる」に合わせるため）。`body` の `alignItems` を `flex-start` から `stretch` にした（フォームの入力欄が中身の幅に縮まないようにするため）。幕に `kobalteVars.dialogBackdrop` を広げた。
  - `menu`: `slide-fade-in` の移動をやめ、現れるときは `instant`、消えるときは `exit` のフェードだけにした。`content` に `kobalteVars.popperContent` を広げた。

### 手順
部品を1つ足すたびに、次の順に進める。

1. **レシピを写す。** Park UI の main の `packages/preset/src/recipes/<部品>.ts` を、`src/shared/design-system/park-ui/recipes/` にコピーする。写した時点のコミットの SHA を控える。
   - Park UI の `components/solid/src/components/ui/<部品>.tsx` も読み、どのスロットを Ark UI のどの部品に当てているかを確かめる。
   - レシピが `@ark-ui/react/anatomy` を読み込んでいる場合は、同じスロット名を文字列の配列で並べて置き換える（`slots: ["backdrop", "positioner", ...]`）。スロット名は `@zag-js/<部品>` の anatomy と同じにする。
2. **スロットを Kobalte の部品に当てはめる。** 下の「Ark UI と Kobalte の対応」の表で、スロットごとに Kobalte の部品を決める。Kobalte に同じ部品がないスロット（Dialog の `positioner` など）は `div` で代えるか、使わない。
3. **開閉などの条件を足す。** `parkUiConditions` が入っていれば、`_open`、`_checked`、`_on` は Kobalte の属性にも当たる。表の「状態の属性」の列で、ほかに足りない条件がないかを確かめる。
4. **トークン名を土台に当てはめる。** レシピが参照するトークンが、下の「トークン名の当てはめ」にあるかを確かめる。ない名前は `tokens.ts` に別名を足す。値は書かず、土台のトークン（`{colors.bg.muted}` など）か、preset-panda の目盛りを指す。土台にない色（`danger` など）が必要なら、AI が値を決めずにユーザーに聞き、design-picker で決めてもらう。
5. **動きをスキルのトークンに置き換える。** 下の「動きの置き換え」に従い、keyframes（`animationName`、`animationStyle`）と Park UI の時間・イージングを、transition と `durations`・`easings` のトークンに書き換える。
6. **Ark UI の CSS 変数をつなぐ。** レシピが `var(--available-height)` などを読んでいたら、`kobalteVars` を広げる（表の「CSS 変数」の列）。
7. **部品を `shared/ui` に作る。** Kobalte の部品に、スロットのクラスを渡す。ページ側に出す props は、レシピの variant だけにする。
8. **見比べる。** Park UI のデモ（公式サイトの部品のページ）と Storybook の部品を、同じ variant と size で並べて見比べる。形（大きさ、余白、並び、状態ごとの見せ方）が合っていること、色と角丸が土台のものになっていることを確かめる。開閉のある部品は、`pnpm motion:record` で録画して動きも確かめる。
9. **記録する。** 下の「`docs/park-ui-mapping.md`」に、写した元、スロットの対応、書き換えた所を書く。

### レシピ本体はなるべく書き換えない
- 書き換えるのは、Ark UI の anatomy の読み込み、keyframes の動き、Ark UI の CSS 変数、土台のトークンとぶつかる所だけにする。大きさ・余白・並びの値は変えない。
- トークンの名前が合わないときは、レシピを書き換えずに `tokens.ts` に別名を足す。
- 書き出す名前は `<部品>Recipe`（`dialogRecipe` など）にし、`preset.ts` の `slotRecipes`（または `recipes`）に足す。
- `staticCss: ["*"]` は付けない。使わない variant の CSS まですべて出て、CSS が大きくなるため。
- 書き換えた所は、すべて `docs/park-ui-mapping.md` に書く。Park UI を新しいコミットに上げるときに、差分を見比べられるようにするため。

### Ark UI と Kobalte の対応
Kobalte 2.1.0 と、Park UI のコミット 102769c が使う `@zag-js/*` 1.49.2 の、配布物の中身で確かめた。Kobalte のバージョンを上げたら、属性と CSS 変数が変わっていないかを確かめる。

共通の違い:

| 何を | Ark UI | Kobalte | 対応 |
|---|---|---|---|
| 開いている | `data-state="open"` | `data-expanded` | `parkUiConditions` の `open` に足してある。Kobalte は開いた部品のトリガーにも `data-expanded` を付ける |
| 閉じている、閉じる途中 | `data-state="closed"` | `data-closed` | Panda の既定の `closed` に入っている |
| チェックされている | `data-state="checked"` | `data-checked` | Panda の既定の `checked` に入っている |
| どちらでもない（チェックボックス） | `data-state="indeterminate"` | `data-indeterminate` | `parkUiConditions` の `checked` に足してある。Panda の `_indeterminate` にも当たる |
| 押されている（トグル） | `data-state="on"` | `data-pressed` | `parkUiConditions` の `on` に足してある |
| 選ばれている（タブ、選択肢） | `data-selected`、選択肢は `data-state="checked"` | `data-selected` | Panda の既定の `selected` に当たる。Select の選択肢は `_checked` ではなく `_selected` に書き換える |
| 強調されている（キーボードで移った項目） | `data-highlighted` | `data-highlighted` | 同じ |
| 使えない、不正な値、読み取り専用 | `data-disabled`、`data-invalid`、`data-readonly` | `data-disabled`、`data-invalid`、`data-readonly` | 同じ。Panda の既定の `_readOnly` は `data-readonly` に当たらないので、入力欄は `:read-only` で当たる |
| キーボードのフォーカス | 部品に `data-focus-visible` | 付けない。隠した `input` に `:focus-visible` が付く | チェックボックスとスイッチは、下の個別の注意を参照 |
| 重なりの順番 | 部品に `--z-index`、`--layer-index` | 付けない | `zIndex` のトークンを直接使う。`--layer-index` は既定の 0 のままでよい |
| ポップアップの位置 | positioner に `--available-height`、`--available-width`、`--reference-width`、`--transform-origin` | positioner に `--kb-popper-content-available-height`、`--kb-popper-content-available-width`、`--kb-popper-anchor-width`、`--kb-popper-content-transform-origin` | 中身のスロットで `kobalteVars.popperContent` を広げる |
| positioner | クラスを渡せる | DropdownMenu などの positioner にはクラスを渡せない。Dialog には positioner がない | Park UI の positioner のスタイルは、中身のスロットに移すか、`div` で代える |
| 矢印 | `arrow` と `arrowTip` に `--arrow-size`、`--arrow-background` | `Arrow`（SVG。中身の背景色を自分で読む） | `arrow`・`arrowTip` のスロットは使わない |

部品ごとの対応:

| Park UI のレシピ | Kobalte の部品 | スロットと部品 | 個別の注意 |
|---|---|---|---|
| `dialog` | `Dialog` | `backdrop` → `Overlay`、`positioner` → `div`、`content` → `Content`、`title` → `Title`、`description` → `Description`、`closeTrigger` → `CloseButton`、`trigger` → `Trigger`、`header`・`body`・`footer` → `div` | ひな形あり。`closeTrigger` は位置だけを決めるので、見た目はボタンのレシピを重ねる |
| `dialog` | `AlertDialog` | `Dialog` と同じ。`description` で問いかけを伝える | ひな形の `dialogRecipe` を使う |
| `menu` | `DropdownMenu` | `content` → `Content`、`item` → `Item`、`itemText` → `ItemLabel`、`itemIndicator` → `ItemIndicator`、`itemGroup` → `Group`、`itemGroupLabel` → `GroupLabel`、`separator` → `Separator`、`indicator` → `Icon`、`trigger` → `Trigger`、`positioner` → 当てられない | ひな形あり。チェックの付く項目は `CheckboxItem`・`RadioItem` に `item` を当てる |
| `popover` | `Popover` | `content` → `Content`、`title` → `Title`、`description` → `Description`、`closeTrigger` → `CloseButton`、`trigger` → `Trigger`、`anchor` → `Anchor`、`header`・`body`・`footer` → `div`、`positioner` → 当てられない | `content` で `kobalteVars.popperContent` を広げる（`--available-height`、`--transform-origin` を読むため） |
| `tooltip` | `Tooltip` | `content` → `Content`、`trigger` → `Trigger`、`arrow`・`arrowTip` → 使わない（矢印は `Arrow`） | `content` で `kobalteVars.popperContent` を広げる。ホバーとフォーカスで出す処理は Kobalte が持つので、部品に `onMouseEnter` などを書かない |
| `select` | `Select` | `trigger` → `Trigger`、`valueText` → `Value`、`indicator` → `Icon`、`content` → `Content` と `Listbox`、`item` → `Item`、`itemText` → `ItemLabel`、`itemIndicator` → `ItemIndicator`、`itemGroup` → `Section`、`label` → `Label`、`control`・`indicatorGroup` → `div`、`positioner` → 当てられない | Kobalte は項目を `Listbox` の中に並べる。`content` の枠と背景は `Content` に、項目の並び（`display`、`flexDirection`、`gap`、`p`、`maxH`、`overflowY`）は `listbox` のスロットを足して `Listbox` に移す。選ばれた項目は `_selected` |
| `tabs` | `Tabs` | `root` → `Root`、`list` → `List`、`trigger` → `Trigger`、`content` → `Content`、`indicator` → `Indicator` | Kobalte は `Indicator` の `width`・`height`・`transform` を style で直接付ける。`width: var(--width)`・`height: var(--height)` を消し、`position: absolute` と `top`・`left` の 0 を足す。リサイズ中は `data-resizing` が付くので、そのときは transition を止める |
| `field` と `input`（`textarea`） | `TextField` | `root` → `Root`、`label` → `Label`、`helperText` → `Description`、`errorText` → `ErrorMessage`、`requiredIndicator` → `Label` の中の `span`、`input` のレシピ → `Input`（`TextArea`） | Kobalte の `ErrorMessage` は、`validationState="invalid"` のときだけ描かれる |
| `checkbox` | `Checkbox` | `root` → `Root`、`control` → `Control`、`indicator` → `Indicator`、`label` → `Label`、`input` → `Input` | フォーカスは隠した `Input` に付く。`Input` を `Control` の前に置いて `peer` のクラスを付け、`control` の `focusVisibleRing` を `_peerFocusVisible` の輪に書き換える（推論。試していない） |
| `switch` | `Switch` | `root` → `Root`、`control` → `Control`、`thumb` → `Thumb`、`label` → `Label`、`input` → `Input` | フォーカスはチェックボックスと同じ。`thumb` の `transition: 'inset-inline-start 0.12s ease'` は、下の「動きの置き換え」で書き換える |

### 足す条件
`conditions.ts` の `parkUiConditions` を、preset の `conditions.extend` に入れる（`parkUiPreset` に入っている）。

| 条件 | 中身 | 理由 |
|---|---|---|
| `open` | Panda の既定に `[data-expanded]` を足す | Kobalte は開いた部品に `data-expanded` を付ける |
| `checked` | Park UI の条件に `[data-indeterminate]` を足す | Kobalte はどちらでもないチェックボックスに `data-indeterminate` を付ける |
| `on` | Park UI の条件に `[data-pressed]` を足す | Kobalte のトグルは `data-pressed` を付ける |
| `hover`、`active`、`invalid` | Park UI のまま | 使えない部品にホバーと押した見た目を出さない。`invalid` は `:user-invalid` も見る |

Park UI の `light`（`:root &, .light &`）は写さない。design-picker の preset は、選んだ基調を `base` に、もう一方を `_dark` か `_light` に入れるので、`:root` に当たる `light` があると、基調が暗いときも明るい色が出てしまう。

### トークン名の当てはめ
Park UI のレシピが参照する名前と、つなぐ先の土台のトークンである。`tokens.ts` と `text-styles.ts` に入っている。つなぐ先はすべて design-picker の書き出しにあるトークンで、新しい値は作らない。

| Park UI の名前 | つなぐ先 |
|---|---|
| `fg.default`、`fg.muted` | 土台の同じ名前 |
| `fg.subtle` | `fg.muted`（土台で、背景とのコントラストを確かめてある色） |
| `canvas` | `bg.canvas` |
| `border`（`border.DEFAULT`） | `border.default` |
| `black.a7`（Dialog の幕） | `bg.backdrop` |
| `gray.1`、`gray.2`、`gray.4` | `bg.canvas`、`bg.muted`、`border.default` |
| `gray.surface.bg`、`gray.surface.bg.hover` | `bg.surface`、`bg.muted` |
| `gray.solid.bg`、`gray.solid.fg`（Tooltip など） | `fg.default`、`bg.surface` |
| `gray.surface.border`、`gray.outline.border` | `border.strong`（入力欄の境目として、コントラスト 3 以上を確かめてある色） |
| `colorPalette.solid.bg`、`.solid.bg.hover`、`.solid.fg` | `accent` の段階では `accent.default`、`accent.hover`、`accent.fg` |
| `colorPalette.subtle.bg`、`.subtle.bg.hover`・`.active`、`.subtle.fg` | `accent.subtle`、`accent.subtleHover`、`accent.subtleFg` |
| `colorPalette.surface.*`、`.outline.*`、`.plain.*` | `accent.subtle`、`accent.subtleHover`、`accent.default`、`accent.text` の組み合わせ（`tokens.ts` の `palette()`） |
| `radii.l1`、`l2`、`l3` | 土台の `radii.sm`、`radii.md`、`radii.lg` |
| `shadows.xs`、`sm` | 土台の `shadows.card`（ページの上に置く面の影。「枠線だけ」を選んだ土台では影が出ない） |
| `shadows.md`、`lg`、`xl` | 土台の `shadows.float`（浮くものの影。design-picker の「浮くもの」で選ぶ）。浮かぶ部品（Dialog、Menu、Popover、Select の一覧、Toast など）の中身には、あわせて `border: "float"` を足す |
| `spacing` と `sizes` の数（`0.5`〜`96`）、`sizes.xs`〜`8xl`・`full`、ブレークポイント | preset-panda の値（design-picker の書き出しに入っている） |
| `fontWeights`（`medium`、`semibold` など） | preset-panda の値（design-picker の書き出しに入っている） |
| `textStyles` の `xs`・`sm`・`label` | 土台の `fontSizes.sm` と `lineHeights.caption`（土台に 14px 未満の文字はないので、`xs` も `sm` にする） |
| `textStyles` の `md` | `fontSizes.md` と `lineHeights.body` |
| `textStyles` の `lg`〜`3xl` | 同じ名前の `fontSizes` と `lineHeights.heading` |
| `zIndex.dropdown`、`modal`、`tooltip` など | Park UI の重なりの順番（`tokens.ts`） |
| `--global-color-focus-ring` | `accent.default`（Park UI は灰色の `solid.bg` だが、フォーカスの輪は土台のメインの色にする） |
| `colors.error`、`colorPalette.contrast`、ほかの色の段階（`red` など） | つないでいない。使う部品を写すときに、ユーザーに色を決めてもらい、design-picker に足してからつなぐ |

- `colorPalette` は `gray`（`html` の既定）と `accent` の2つにする。レシピの `colorPalette` の variant は、この2つだけを選べるようにする。
- 色の名前でレシピを書き換えたくなったら、先に `tokens.ts` に別名を足せないかを考える。

### 動きの置き換え
Park UI のレシピは、開閉を keyframes（`animationName`、`animationStyle`）と Park UI の時間（`fast`、`normal`、`slowest` など）・イージング（`emphasized-in` など）で動かす。スキルの「モーション」の決まりに合わせて、すべて書き換える。

| Park UI の書き方 | 書き換え先 |
|---|---|
| `_open` の `animationName: 'fade-in'` など（幕） | `transitionProperty: "opacity"`、`transitionTimingFunction: "outQuint"`。`_open` で `transitionDuration: "base"` と `_starting: { opacity: "0" }`、`_closed` で `opacity: "0"`・`pointerEvents: "none"`・`transitionDuration: "exit"` |
| Dialog の `motionPreset`（`scale`、`slide-in-*`） | `openCloseFrom({ opacity: "0", translate: "0 -0.5rem" })` など、同じ移動量の transition。既定は `slide-in-top`（少し上から下りる）。開く `base`、閉じる `exit` |
| Menu・Popover・Select・Tooltip の `slide-fade-in`・`scale-fade-in` | 移動も拡大もやめ、`opacity` のフェードだけにする。現れるときは `instant`、消えるときは `exit` |
| Drawer の `slide-from-*` | 画面の端からの transition（`translate`）。開く `modal`、閉じる `exit` |
| Accordion・Collapsible の `expand-height`・`collapse-height` | `AutoHeight` で包む。レシピに高さの keyframes を書かない |
| Tabs の `indicator` | `transitionProperty: "transform, width, height"`、`base`、`outQuint`。`data-resizing` のときは `transitionDuration: "instant"` |
| `transition: 'colors'`、`transition: 'common'`、`transition: 'backgrounds'` | Panda の既定のイージング（ease 系）が入るので使わない。`transitionProperty` を書き、ホバーで色が変わる所は `_hover` で `instant`・戻るときは `exit`、ドラッグの受け先などの色の変化は `fast` にする |
| `'inset-inline-start 0.12s ease'` のような生の値 | `transitionProperty` と `durations`・`easings` のトークンに分ける |
| 閉じる途中の要素 | `pointerEvents: "none"` を付ける |
| 動きを減らす設定 | `openCloseFrom()` は `_motionReduce` で移動と拡大をやめる。ほかの移動も `_motionReduce` で止める |

- Kobalte は閉じた部品をすぐに外すので、消えるフェードを見せるには、`exit` の時間だけ `forceMount` で残す（「動きを付ける道具」の 4 を参照）。
- 開閉は transition で書くので、閉じる途中で開き直すと、その位置から戻る。
- 繰り返す動き（Skeleton の点滅）だけは keyframes を使ってよい。名前は preset に自分で定義し、時間とイージングはスキルのトークンを使う。

### `docs/park-ui-mapping.md`
Park UI から写した部品ごとに、次の形で記録する。

````md
## dialog

- 写した元: chakra-ui/park-ui の `packages/preset/src/recipes/dialog.ts`、コミット `<SHA>`（<日付>）
- 写した先: `src/shared/design-system/park-ui/recipes/dialog.ts`、`src/shared/ui/dialog/`
- Kobalte: `@kobalte/core` <バージョン> の `Dialog`、`AlertDialog`

| Park UI のスロット | Kobalte の部品 |
| --- | --- |
| `backdrop` | `Dialog.Overlay` |
| `positioner` | なし。`div` で代える |
| `content` | `Dialog.Content` |

### 書き換えた所
1. スロット名の読み込み: `dialogAnatomy` を、同じ名前の文字列の配列にした。
2. 動き: `_open`・`_closed` の keyframes を transition にした（開く `base`、閉じる `exit`、`outQuint`）。
3. 枠線: 浮かぶ部品なので、`content` に `border: "float"` を足した。

### 足したトークンと条件
- `tokens.ts` に `black.a7` → `bg.backdrop` を足した。
````

- 書き換えた所は、Park UI の元の行と比べて分かる粒度で書く（「動きを直した」ではなく、どのスロットのどのプロパティを何に変えたか）。
- Park UI を新しいコミットに上げるときは、元のコミットと新しいコミットのレシピの差分を見て、書き換えた所に当たらない変更だけを取り込む。

### ライセンス
- Park UI は MIT ライセンスである。`src/shared/design-system/park-ui/park-ui.LICENSE` に全文を置く（ひな形に入っている）。
- Park UI から写したファイルの先頭には、次の見出しを付ける。`/*!` で始まるコメントと `SPDX-License-Identifier` は、`uinaf/no-comments` が「ライセンスの表記」として残すので、`src/` のコメントの制限にかからない。

```ts
/*!
 * Copied from Park UI (https://github.com/chakra-ui/park-ui), packages/preset/src/recipes/dialog.ts
 * at commit <SHA>, and changed as docs/park-ui-mapping.md lists.
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2025 cschroeter. The license is in ../park-ui.LICENSE
 */
```

- 見出しの中身（パス、コミット、著作権の行）は、写した元に合わせる。Park UI のライセンスの著作権の行が変わったら、合わせて直す。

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
- 状態が変わるときに、表示を一瞬で切り替えない。前と後の2コマだけで切り替えると、A がなぜ B になったのかが分からない。どこに付けるかは、下の「動きを付ける場所」に従う。
- ユーザーが触れていないものを勝手に動かさない。動かすのは、操作した要素と、その操作の結果として位置や大きさが変わる周りの要素だけにする。
- ホバーは強調表示だけに使う。ホバーでメニューを開いたり、項目を選択したりしない（タッチ操作やキーボードにはホバーがないため。独自ルール `no-hover-interaction` で強制）。

### 時間（`durations` トークン）
- ほとんどの遷移は 0.35 秒以内に大部分が終わるようにする。これは「動きの大部分が目に見えて終わるまでの時間」で、トークンの値（動き全体の長さ）とは別のもの。EaseOutQuint は前半で大部分が進むので、350ms なら 150ms で約 9 割、600ms でも 350ms の時点で約 98% 進む。
- 調整は 10〜100ms 刻みで行う。
- 大きな要素の移動だけ、イージングを工夫したうえで約 1.0 秒まで許す。
- 出るときと消えるときで時間を変えてよい（例: 拡大して出る 0.35 秒、縮んで消える 0.25 秒）。
- トークンの例（名前と値は調整してよい）: `instant`（0ms）、`fast`（150ms）、`exit`（250ms）、`base`（350ms）、`modal`（600ms 前後。500〜700ms の範囲）、`large`（1000ms）。**1000ms を超えるトークンは作らない。**
  - `fast` は、色の変化（ドラッグの受け先の強調など）と、動きを減らす設定のときに移動の代わりに使うフェードに使う。
  - `modal` は、画面の端から大きく入ってくるシート（下から全面に出るシートなど）だけに使う。中央に出るモーダルやダイアログは `base` にする（下の「イージング」を参照）。

### イージング（`easings` トークン）
- 標準の `ease`、`ease-in-out`、`ease-out` は使わない。**トークンとして定義しないことで、使えなくする**（`strictTokens` により、トークン以外の値はエラーになる）。
- 既定は EaseOutQuint（`cubic-bezier(0.22, 1, 0.36, 1)`）。代わりの候補は EaseOutQuart（`cubic-bezier(0.25, 1, 0.5, 1)`）と EaseOutExpo（`cubic-bezier(0.16, 1, 0.3, 1)`）。
- 動き出しにもカーブが必要なときだけ、EaseInOutQuint（`cubic-bezier(0.83, 0, 0.17, 1)`）を使う。
- `linear` は、流れる文字（マーキー）のように一定速度で動かすときだけに使う。
- モーダルの時間は、動く距離で分ける。
  - 中央に出るモーダルやダイアログは、フェードと小さな移動（例: 30px 上から下りる）なので `base`（350ms）にする。動く距離が短いので、これより長くするともたついて見える。
  - 画面の端から大きく入ってくるシートは、EaseOutQuint で `modal`（0.5〜0.7 秒前後）にする。iOS のモーダルの出方に近くなる。EaseOutQuint なので 0.35 秒の時点で動きの大部分が終わり、上の「0.35 秒以内」と食い違わない。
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
- 高さの変化は、動きを減らす設定のときは動かさず、すぐに変える。

### 動かすプロパティと高さ
- 動かすのは、原則として `transform` と `opacity` だけにする（レイアウトの計算をやり直さないので、なめらかに動く）。位置の変化も、`top` や `left` ではなく、FLIP（下の「動きを付ける道具」）で `transform` を動かす。
- 次の条件をすべて満たすときだけ、`height` を動かしてよい。
  - 中身の高さが変わり、その下にある要素の位置が跳ねる所（フォームや折りたたみの開閉、項目の追加と削除で長さが変わるリスト、空の表示との入れ替わり、言語の切り替えで文字の長さが変わる所）である。
  - ひな形の `AutoHeight` を使う。CSS の `height` の transition や `height: auto` への keyframes を、部品やページに書かない。
  - 動かすのは、中身を包む外側の箱1つだけにする。高さの変わる箱を入れ子にしない（内側と外側が同時に動いて、下の要素の動きがぶれるため）。
  - 動きの途中で中身が変わったら、画面上の今の高さから始め直す（`AutoHeight` はそうなっている）。
  - 動きを減らす設定のときは、高さをすぐに変える。

### 動きを付ける場所
状態の変化ごとに、付ける動きを次の表で決める。イージングはすべて EaseOutQuint。値は上のトークンだけを使い、ページに時間や keyframes を書かない。

| 状態の変化 | 付ける動き | 時間（トークン） | 動きを減らす設定のとき | 道具 |
|---|---|---|---|---|
| モーダル・ダイアログの開閉 | 背景の幕はフェード。本体はフェードしながら少し上から下りる。閉じるときは逆。閉じる途中も中身（対象の名前など）を残す | 開く `base`、閉じる `exit` | フェードだけ | レシピ、`createLastDefined` |
| 画面の端から出るシートの開閉 | 画面の端から滑って入り、同じ端へ滑って出る | 開く `modal`、閉じる `exit` | フェードだけ | レシピ |
| メニュー・ポップオーバー・ツールチップ（クリックやフォーカスの結果、ホバーで出る名前） | 出るときは即座に表示する。消えるときはフェードする（トリガーの位置へ少し縮んでもよい） | 出る `instant`、消える `exit` | 消えるときもフェードだけ | レシピ |
| ホバーやフォーカスで現れるボタン（項目の中の操作ボタンなど） | 出るときは即座に表示し、消えるときはフェードする | 出る `instant`、消える `exit` | 同じ | レシピ |
| 項目の追加 | 少し小さい大きさ（0.95）から拡大しながらフェードで入る。周りの項目は新しい位置へ滑り、リストの高さはなめらかに伸びる | `base` | フェードだけ。周りの項目と高さはすぐ変わる | `Motion`、`AutoHeight` |
| 項目の削除 | 元の位置で少し縮みながら（0.95）消え、後ろの項目が滑って詰まる。リストの高さもなめらかに縮む | 消える `exit`、詰まる `base` | 消える項目はフェードだけ。詰まる項目は新しい位置でフェードして現れる | `Motion`、`AutoHeight` |
| 並べ替え・移動（ボタン、キーボード、別のリストへの移動） | 元の位置から新しい位置へ滑る。リストをまたいでも滑る。速く続けて操作しても入力を止めず、画面上の今の位置から次の位置へ向かう | `base` | 新しい位置でフェードして現れる | `Motion` |
| ドラッグの持ち上げ | 元の場所を「抜けた跡」（破線の枠と面の色）にする。キーボードで持ち上げたときは、枠と影を付けて少し（2px 程度）浮かせる | 持ち上げる `fast`、戻す `exit` | 浮かせない（枠と影だけ） | レシピ |
| ドラッグ中の落とす位置 | 落とす位置の印（線など）が新しい位置へ滑り、前後の項目も滑って隙間を空ける | `base` | フェード | `Motion` |
| ドラッグの受け先 | 受け先の面と枠の色を変える | 来る `fast`、離れる `exit` | 同じ | レシピ |
| ドラッグの着地 | ポインターを離した位置から、置かれた位置へ滑って収まる | `base` | 新しい位置でフェード | `Motion`（`placeFrom`） |
| フォームや折りたたみの開閉（高さが変わる所） | 開くボタンとフォームがクロスフェードし、高さがなめらかに変わる。下の要素も一緒に滑る | 現れる `base`、消える `exit`、高さ `base` | フェードだけ。高さはすぐ変わる | `Motion`（`kind="swap"`）、`AutoHeight` |
| 空の表示との入れ替わり（最初の項目が入る、最後の項目が出る） | 空の表示と項目がクロスフェードし、高さがなめらかに変わる | 現れる `base`、消える `exit`、高さ `base` | フェードだけ。高さはすぐ変わる | `Motion`（`kind="swap"`）、`AutoHeight` |
| 数の変化（件数のバッジ、合計など） | 新しい数字が、増えたときは下から、減ったときは上から少し動いて入る | `base` | フェードだけ | `showCountChange` |
| アイコンやテキストの切り替え（コピー → 完了 など） | クロスフェードする | `base` | 同じ | レシピ |
| 言語の切り替えなどで文字の長さが変わり、レイアウトが跳ねる所 | 高さの変わる所はなめらかに変わり、位置の変わる要素は新しい位置へ滑る | `base` | すぐ変わる | `AutoHeight`、`Motion`（切り替える関数を `animate()` で包む） |
| ボタンなどのホバー・押したとき | 色を変える。押したときは少し沈む | ホバーは `instant`、戻るのは `exit` | 同じ | レシピ |

- 表にない状態の変化があったら、近い行に合わせて決め、表に足す。
- 動きを付けない所:
  - ページを開いたときの最初の表示で、項目を順に出すような演出はしない（操作への反応ではないため）。
  - ユーザーの操作と関係なく内容が変わる所（自動の再取得、ほかの人の更新）では、項目を滑らせたり拡大したりしない。変わったことを示す必要があれば、フェードだけにする。
  - ブラウザーが描く部分（HTML のドラッグ＆ドロップで、ポインターに付いてくる像など）。
- ページを作るときは、画面で状態が変わる場所を洗い出し、プロジェクトの `docs/motion-inventory.md` に一覧を作る。列は「場所」「変化」「付けた動き」「時間とイージング」「動きを減らす設定のとき」にする。一覧のすべての行に動きを付ける。付けない行には理由を書く。表示が変わる場所を足したら、一覧と動きも足す。
- 主な操作は Playwright で録画して確かめる（静止画では動きが分からないため）。やり方は `references/testing.md` の「動きを録画して確かめる」を参照。

### 動きを付ける道具
スキルの `templates/src/shared/` に、動きを付ける部品のひな形（実装とテスト）がある。プロジェクトの `src/shared/` の同じ場所にコピーして使い、新しく書き直さない。

| ひな形 | 内容 |
|---|---|
| `lib/motion/layout-animation.ts` | `createLayoutAnimation()`。位置の変化を FLIP で動かす。`animate(change)` で包んだ関数を呼ぶと、変化の前に `data-motion-id` の付いた要素の位置を測り、変化を反映して（Solid 2.0 の `flush()`）、新しい位置との差を `transform` で戻してから 0 へ動かす（Web Animations API）。新しく現れた要素は拡大とフェードで入れ、消えた要素は複製を元の位置に置いて縮めながら消す。動いている途中に次の変化が来たら、画面上の今の位置から始め直す。入力は止めない。`placeFrom(id, point)` で、次の変化の出発点（ドロップした位置など）を指定できる |
| `ui/motion/` | `Motion`。FLIP で追う要素に名前（`name`、画面の中で一意。項目の id など）を付ける入れ物。`kind="item"`（標準）は滑って拡大・縮小し、`kind="swap"`（ボタンとそれが開くフォームのように、交互に出るもの）はその場でフェードだけする |
| `lib/motion/follow-height.ts` と `ui/auto-height/` | `AutoHeight`。中身の高さが変わったら、外側の高さを前の値から新しい値へ動かす（ResizeObserver と Web Animations API）。`clip` を付けると、動いている間だけはみ出した部分を隠す |
| `lib/motion/count-change.ts` | `showCountChange()`。数字が変わったときに、新しい数字を下（増えたとき）か上（減ったとき）から入れる |
| `lib/motion/keep-last.ts` | `createLastDefined()`。対象が消えたために閉じるダイアログ（対象を削除したときなど）が、フェードで消える間も中身を表示し続けるための値 |
| `lib/motion/timing.ts` | 時間とイージングをトークンから読み、Web Animations API で動かす。トークンの `durations.base`、`durations.exit`、`durations.fast`、`easings.outQuint` を使う。名前が違うときは、このファイルだけを直す |

導入と使い方:
1. `templates/src/shared/lib/motion/` を `src/shared/lib/motion/` に、`templates/src/shared/ui/motion/` と `templates/src/shared/ui/auto-height/` を `src/shared/ui/` にコピーし、`shared/ui/index.ts` から `Motion` と `AutoHeight` を公開する。ストーリーも用意する（項目を足す・消す・並べ替えるボタンと、高さが変わるボタンを置き、動きを確かめられるようにする）。
2. ひな形のテスト（`lib/motion/*.test.ts`）は DOM を使うので、Vitest の DOM 環境（happy-dom など）の project で実行する。
3. ページでは、位置の変わる要素を `Motion` で包み、状態を変える関数（ストアの更新など）を `createLayoutAnimation()` の `animate()` で包む。高さの変わる所は `AutoHeight` で包む。
4. 出る・消える（オーバーレイ、メニュー、ボタン）は CSS の transition でレシピに書く。出る側は `@starting-style`（Panda の `_starting`）から、消える側は headless ライブラリが閉じた要素に付ける属性（`data-closed` など）へ transition する。ライブラリが閉じた瞬間に要素を外す場合は、`exit` の時間だけ残す（`forceMount` などを使う）。keyframes ではなく transition にするので、閉じる途中で開き直すと、その位置から戻る。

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
| ポップオーバーやメニューの拡大・縮小の中心を、トリガーの位置にする | headless ライブラリが提供する transform-origin の CSS 変数をレシピで使う |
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
- `Motion` と `AutoHeight` のストーリーで、項目の追加・削除・並べ替えと高さの変化を、ボタンを押して確かめられるようにする。
- `shared/ui` の各部品は、すべてのバリエーションをストーリーとして用意する。
- a11y アドオンで、コントラスト不足をテストで検出する。

## 将来の拡張（最初は実装しない）
- デザイナーと Figma で連携する段階になったら、トークンの正本を DTCG 形式の JSON に移し、Terrazzo などで Panda の preset を生成する。
- トークンの名前と構造は、その移行がしやすいように「プリミティブ / セマンティック」で整理しておく。
