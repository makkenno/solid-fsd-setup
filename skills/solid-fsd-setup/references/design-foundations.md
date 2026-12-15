# デザインの土台を決める手順

`references/design-system.md` は「決めたデザインをどう仕組みにするか」を扱う。このファイルは、その前の「何に決めるか」を扱う。トークンの値やデザイン原則は機械では決められないので、人が選ぶ。AI はこの手順で選択肢を出し、選ばれた結果を preset に反映する。

## 全体の流れ

1. 棚卸し（既存の UI があるとき）
2. デザイン原則を書く
3. 土台（文字・余白・色・角丸・影・浮くものの影）を選ぶ: **`assets/design-picker.html` を使う**
4. 選んだ結果を Panda の preset に反映する
5. 「最初にそろえる部品」を、Park UI のレシピを写して作る（`references/design-system.md`）
6. 画面を型の骨組みに沿って組み、原則の点検に通す（`references/screen-design.md`）

既存の UI がない新規プロジェクトでは、1 を飛ばして 2 から始める。手順を終えた後も続けることは、最後の「育て方」に書く。

土台の値だけでは、画面は洗練されない。値の使い方（文字の大小の差、ボタンの強弱、色の役割）と画面の組み立て（集中画面、PC の列）で差が開くので、6 の点検を飛ばさない。どの手順も、外部のサービスへのログインなしで最後まで進められる。

## 入口を選ぶ
ツールの選択肢に収まらないデザインを求められることもある。大事なのはツールではなく、**`docs/design-choices.json`（選んだ結果）→ Panda の preset という受け渡しの形**で、その後ろの仕組み（セマンティックトークン、レシピ、`shared/ui`、lint による強制）はどんなデザインでも同じ。入口だけを、状況に合わせて選ぶ。

| 入口 | 向いているとき | 流れ |
|---|---|---|
| ① 選ぶツール | こだわりが強くない、まず形にしたい | AI がアプリの見本を用意する → `assets/design-picker.html` で選ぶ → まとめてコピー |
| ② 参考から起こす | ブランドの色や書体が決まっている、「このサイトのようにしたい」 | 参考を受け取る → AI が `design-choices.json` とアプリの見本を書く → ツールに読み込んで、人が見ながら微調整する → まとめてコピー |
| ③ 既存のデザインデータを取り込む | Figma の変数、DTCG 形式のトークン、既存のデザインシステムがある | トークンを preset に直接変換する（ツールは使わない） |

**最初に、ユーザーにどの入口かを聞く**（「参考にしたいサイトや画像、ブランドの指定、Figma などのデザインデータはありますか？」）。何もなければ ①。

### ② 参考から起こす
1. ユーザーから参考を受け取る（URL、スクリーンショット、ブランドガイド、ロゴの色の指定など）。
2. 参考から、下の「`design-choices.json` の形式」に沿って `choices` を書く。
   - 選択肢の ID に近いものがあれば ID を使い、なければ自由な値（`{ "custom": ... }` など）を使う。
   - `mood` は `"custom"` にし、`source` に参考の出どころを 1 行で書く。
   - 参考から読み取れないもの（原則のトレードオフなど）は、ID のおすすめの値を入れておく。
   - 参考の色や文字サイズをそのまま使うと、コントラストや行の高さの基準を満たさないことがある。その場合も値は勝手に変えず、ツールに読み込んだときに表示される読みやすさの確認で、ユーザーに判断してもらう。
3. 下の「アプリの見本を用意する」に従って見本を作り、ツールを開く。最後のページ「確認と書き出し」の「読み込む」に、その JSON を貼り付けてもらう。読み込むと、サンプル画面で見ながら各ステップを微調整できる。
4. 決まったら「まとめてコピー」で貼り付けてもらい、① と同じようにファイルを作る。

### ③ 既存のデザインデータを取り込む
- Figma の変数や DTCG 形式のトークンは、変換ツール（Terrazzo など）か、変換スクリプトで Panda の preset にする。プリミティブ（色の段階など）とセマンティック（役割の名前）の対応は、`references/design-system.md` の構成に合わせる。
- 元のデータに役割の名前（`bg.surface` など）がない場合は、対応表を作ってユーザーに確認してから preset にする。
- `docs/design-choices.json` は作らなくてよい。代わりに、元のデータの場所と、変換の手順を `docs/design-principles.md` に書いておく。
- デザイン原則がまだなければ、ツールの「原則」のステップだけ使ってもよい。

### `design-choices.json` の形式
② で AI が書くときの形式。ツールが書き出すものと同じで、ツールの「読み込む」で読み込める（`choices` の中身だけでも読み込める）。

```json
{
  "version": 2,
  "choices": {
    "mood": "calm | friendly | precise | bright | night | custom",
    "source": "参考の出どころ（任意、300 文字まで）",
    "pairs": { "density": "dense | calm", "defaults": "flexible | defaults", "novelty": "unique | familiar" },
    "tiebreak": "a11y | simple | fast",
    "theme": "light | dark",
    "font": "noto | bizud | zen | mplus | plex | system、または { \"custom\": \"Google Fonts の書体名\" }",
    "body": "16-1.5 | 16-1.6 | 16-1.7 | 17-1.7 | 17-1.8 | 18-1.8、または { \"size\": 14〜24, \"lh\": 1.5〜2.2 }",
    "scale": "1.125 | 1.2 | 1.25 | 1.333、または { \"ratio\": 1.05〜1.618 }",
    "density": "compact | comfortable | spacious",
    "key": "#rrggbb（メインの色）",
    "neutral": "neutral | cool | warm | key、または { \"hue\": 0〜360, \"chroma\": 0〜0.04 }",
    "radius": "sharp | subtle | standard | soft | round、または { \"sm\": 0〜40, \"md\": 0〜40, \"lg\": 0〜48, \"pill\": false }",
    "elev": "border | both | shadow",
    "float": "crisp | soft | deep"
  }
}
```

- 範囲の外の値は、範囲の端に丸めて読み込まれる。形式に合わない項目は無視され、今の値のまま残る。
- `float`（浮くものの影）がない以前の JSON も、そのまま読み込める。そのときは `float` だけがツールの今の値のまま残るので、「浮くもの」のステップを開いて選ぶ。
- `tokens` は書き出し専用で、読み込むときは使わない（`choices` から作り直す）。

### 選択肢に収まらない表現
グラデーション、イラストや写真の使い方、独自の動き、ブランド専用の装飾など、ツールの項目にない表現もある。
- それでもページに直接書かない。preset にトークンの種類を足す（`gradients`、`assets`、独自の `durations` など）か、レシピの variant を足して、`shared/ui` の部品を通して使う。
- 足したトークンやレシピは、Storybook のトークン一覧とストーリーに載せる。
- lint（`no-visual-styles-outside-design-system` など）の許可リストを広げて対応しない。

## 1. 棚卸し
- 既存の画面があるときは、`scripts/find-similar-jsx.ts` で重複した見た目を洗い出す。
- あわせて、使われている文字サイズ・色・余白・角丸の値の種類を数える。種類が多いほど、土台で絞る効果が大きい。
- 結果は「よく使われているもの」から順に、最初に作る部品の候補にする。

## 2. デザイン原則を書く
迷ったときの決め手になるものなので、土台より先に決める。
- 数は 3〜5 個。
- それぞれ「A より B」の形で、トレードオフのどちらを取るかを書く（例: 「情報量より、ゆとり」「自由度より、良い既定値」「独自性より、なじみ深さ」）。
- それぞれに「なぜなら」を 1〜2 文と、良い例・悪い例を 1 つずつ付ける。
- 迷ったときの最終的な決め手を 1 つ決めておく（例: 「よりアクセシブルなものを選ぶ」）。
- `docs/design-principles.md` に書き、AGENTS.md から参照する。

`assets/design-picker.html` の最初のステップで、原則の候補（トレードオフ）を選べる。選んだものを下書きとして使い、言葉は自分たちで直す。

## 3. 土台を選ぶ（`assets/design-picker.html`）
決める順番に意味がある。前の決定が、後の選択肢の見え方を決めるため。

| 順番 | 決めること | 理由 |
|---|---|---|
| 1 | 雰囲気とトレードオフ（原則の下書き） | 以降の選択の判断基準になる |
| 2 | 基調（ライト / ダーク） | 背景と文字の明暗が決まらないと、色の見え方が決まらない |
| 3 | 書体 | 文字はUIの大部分を占め、雰囲気をいちばん左右する |
| 4 | 本文の大きさと行の高さ | 余白や部品の高さの基準になる |
| 5 | 文字のスケール（見出しの段階） | 本文を基準に決まる |
| 6 | 余白の単位と密度 | 文字の大きさと行の高さに合わせる |
| 7 | メインの色 | 形と文字が決まってから色を見る方が、色に引きずられずに済む |
| 8 | グレーの色味 | メインの色に合わせて、冷たい・暖かい・中立を選ぶ |
| 9 | 角丸 | 雰囲気と密度に合わせる |
| 10 | 影と枠線 | 面の重なりの表し方を決める |
| 11 | 浮くもの | 最後に、メニュー・ポップオーバー・ダイアログ・トーストなど、ページの上に重なるものの影を決める。普段の面（10）と分けて、影を 2 段にする |

- 書体・本文・見出し・グレー・角丸は、選択肢のほかに「自由に指定」で任意の値を入れられる。メインの色は自由に選べる。
- 浮くものの影は、ライトでは土台のいちばん濃いグレーを薄く、ダークでは黒を濃くして作る。preset では `shadows.float` のセマンティックトークンになり、テーマで切り替わる。浮くものには、10 の選び方にかかわらず枠線（`borders.float`）も引く。
- 基調で選ばなかったほうのテーマの色も同時に作る。preset では、基調の値を `base`、もう一方を `_dark`（または `_light`）の条件に入れる。アプリで切り替えるときは、ルート要素に `data-theme` か `class`（`dark` / `light`）を付ける。

### いつ出すか
セットアップの最初（`SKILL.md` の手順 0）に出す。ユーザーが選んでいる間に、AI はツールチェーンなどのセットアップを進める。選び終わるまで、preset・部品・ページは作らない。

### アプリの見本を用意する
ツールの右側の「サンプル画面」には、標準では架空の学習アプリの画面が出る。選んだ値は自分のアプリの画面で見比べたほうが判断しやすいので、**ツールを開く前に、AI が作ろうとしているアプリの見本を用意する。**

何を作るか:
- アプリの代表的な画面を 1〜2 画面（多くても 4 画面まで）。例: 一覧と詳細、主要な操作の画面（入力フォーム、ダッシュボードなど）。
- 画面の組み立ては、`references/screen-design.md` の「画面の型と骨組み」に沿わせる（主ボタンは 1 つ、文字の大小の差を大きく、何でも `pv-card` で囲まない）。見本の組み立てが悪いと、土台の値の良し悪しを見分けにくい。
- 中身（画面の名前、項目、文言、数字）は、そのアプリで実際に出そうなものにする。数字や日付も入れると、書体の見え方を比べやすい。
- 新規のアプリでは、ユーザーから聞いた目的と、最初に作る画面から考える。分からなければ「どんな画面から作りますか？」と 1〜2 文で聞く。
- 既存のプロジェクトに寄せるときは、今ある画面（ルーティング、ページのコンポーネント、スクリーンショット）を見て、よく使われている画面を見本にする。見た目の値（色や角丸）は写さず、画面の構成と文言だけを写す。

渡し方:

| 方法 | 使うとき | やり方 |
|---|---|---|
| 同じフォルダの `design-sample.js` | ローカルのシェルがある（標準） | 作業用のフォルダ（例: `mktemp -d` で作ったフォルダ）に `assets/design-picker.html` をコピーし、同じフォルダに `design-sample.js` を書いて、コピーした HTML を開く。`file://` で直接開いても読み込まれる |
| URL の `?sample=` | ツールを Web サーバーで配っている | `design-picker.html?sample=<見本の .js の URL>` で開く |
| ページ内の貼り付け欄 | ファイルを置けない環境（リモートの環境など） | 右側の下にある「作るアプリの見本を貼り付ける」に、`design-sample.js` の中身か、見本の HTML を貼り付けてもらう |

- スキルのフォルダの中（`assets/`）には `design-sample.js` を書かない。ほかのプロジェクトでツールを開いたときにも出てしまうため。
- 見本があるときは、同じフォルダのファイル（または `?sample=`）が、以前に貼り付けた見本より優先される。貼り付けた見本はブラウザに保存され、「標準の見本に戻す」で消せる。
- 見本がないときや、読み込めなかったときは、標準の見本が出る。見本の有無で「まとめてコピー」の中身は変わらない。

#### 見本の書き方
`design-sample.js` は、`window.designPickerSample` に、アプリの名前（`app`）と見本の HTML（`html`）を入れるだけのファイルにする。例は `assets/design-sample.example.js`（架空のアプリ「旅のしおり」）。

```js
window.designPickerSample = {
  app: "旅のしおり",
  html: `
<section data-screen="一覧">
  <div class="pv-bar"><span class="pv-dot"></span><b>旅のしおり</b></div>
  <div class="pv-body">
    <h1 class="pv-h1">旅の一覧</h1>
    <ul class="pv-list"><li><span>海辺の町</span><span class="pv-num">3月14日〜16日</span></li></ul>
    <button class="pv-b1">旅を作る</button>
  </div>
</section>
<section data-screen="詳細">
  ...
</section>
`,
};
```

- 画面ごとに `<section data-screen="画面の名前">` で囲む。画面が 2 つ以上あると、ツールに画面を切り替えるボタンが出る。
- 見た目は、下の表のクラスだけで作る。クラスはすべて CSS 変数（デザイントークン）で見た目が決まるので、ツールで選んだ値がすぐに反映される。
- 色・書体・文字サイズ・角丸を `style` 属性に直接書かない（`#333`、`rgb()`、`font-family` など）。書いた場所には選んだ値が反映されず、ツールに警告が出る。どうしても配置を調整したいときだけ、`style` 属性か `<style>` に、下の CSS 変数を使って書く（例: `style="gap: var(--gap-lg)"`）。`<style>` の中身は `#pv` の中だけに効く。
- 画像（`img`、`picture`、`video` など）、スクリプト、`iframe`、外部のファイル（`url()`、`@import`、`link`）は使わない。ツールが取り除く。アイコンが必要なら、文字か、`pv-dot` のような図形で代わりにする。
- `on〜` 属性は取り除かれ、リンク・ボタン・フォームは押しても何も起きない。見本は動く画面ではなく、見た目を比べるための絵として作る。
- 本文と UI の文言は日本語で書く。個人の名前や実在の会社名は使わず、架空のものにする。

使ってよいクラス:

| クラス | 用途 |
|---|---|
| `pv-bar`、`pv-dot` | 画面の上のバー（アプリ名を `<b>` で入れる）と、ロゴの代わりの丸 |
| `pv-body` | 画面の本体（内側の余白と、要素どうしの間隔） |
| `pv-stack`、`pv-row`、`pv-split`、`pv-grid` | 縦に並べる、横に並べる、両端に分ける、カードを格子に並べる |
| `pv-h1`、`pv-h2`、`pv-h3` | 見出し（大・中・小） |
| `pv-p`、`pv-muted`、`pv-num` | 本文、補足の文字、数字（等幅の数字で、補足の色） |
| `pv-card`、`pv-panel` | 面（枠線と影はツールの「影と枠線」に従う）、薄い背景の囲み |
| `pv-badge`、`pv-tag` | メインの色の薄い背景のバッジ、灰色のタグ |
| `pv-b1`、`pv-b2`、`pv-b3` | 主なボタン、2 番目のボタン、文字だけのボタン |
| `pv-lab`、`pv-in`、`pv-check` | ラベル（中に入力欄を入れる）、入力欄（`input`・`select`・`textarea`）、チェックボックスのラベル |
| `pv-list` | 行の一覧（`ul` の中の `li` に、左と右の 2 つの `span` を入れる） |
| `pv-table` | 表（`tr` の中に `th` と `td`） |
| `pv-tabs` | タブ（中の `a` か `button` のうち、選ばれているものに `aria-current` か `aria-selected="true"` を付ける） |
| `pv-dl` | 項目と値の組（`dt` と `dd`） |
| `pv-divider` | 区切り線（`hr`） |
| `pv-link` | リンク |
| `pv-float` | 浮くもの（メニュー、ポップオーバー、トースト）。浮くものの影と枠線が付き、右に寄る |

使ってよい CSS 変数（名前は preset のトークンに合わせてある。例: `bg.surface` → `--bg-surface`）:

| 種類 | CSS 変数 |
|---|---|
| 色 | `--bg-canvas`、`--bg-surface`、`--bg-muted`、`--fg-default`、`--fg-muted`、`--border-default`、`--border-strong`、`--accent-default`、`--accent-hover`、`--accent-fg`、`--accent-subtle`、`--accent-subtle-fg`、`--accent-text` |
| 文字 | `--font-body`、`--fs-sm`、`--fs-md`、`--fs-lg`、`--fs-xl`、`--fs-2xl`、`--fs-3xl`、`--lh-body`、`--lh-heading`、`--lh-caption` |
| 余白と大きさ | `--inset-sm`、`--inset-md`、`--gap-sm`、`--gap-md`、`--gap-lg`、`--size-control` |
| 角丸 | `--radius-control`、`--radius-card`、`--radius-badge` |
| 面 | `--border-card`、`--shadow-card`、`--shadow-float`（浮くものの影） |

書いたら、ツールを開いて、見本の上に警告が出ていないこと、画面の切り替えで各画面が出ることを確かめてから、ユーザーに渡す。

### ツールの出し方
`assets/design-picker.html` は、CSS と JavaScript を含む 1 つの HTML ファイルで、ブラウザで直接開ける。動いている環境に合わせて出す。

| 環境 | 出し方 |
|---|---|
| ローカルのシェルがある（Claude Code など） | 作業用のフォルダに `assets/design-picker.html` をコピーし、同じフォルダに見本の `design-sample.js` を書く。コピーした HTML の絶対パスを、macOS なら `open <パス>`、Linux なら `xdg-open <パス>`、Windows なら `start "" <パス>` でブラウザで開く。開けたかどうかにかかわらず、絶対パスも伝える |
| ブラウザで開けない（リモートの環境など） | ファイルとしてユーザーに渡すか、ページとして公開できるならページにして、開き方を伝える。見本は `design-sample.js` を同じフォルダに置いて渡すか、中身を「作るアプリの見本を貼り付ける」に貼り付けてもらう |

- 書体の見本は Google Fonts から読み込むので、オフラインではすべてシステムフォントで表示される。そのことも一言添える。
- 見本を置かずに開くと、ブラウザの開発者ツールに `design-sample.js` が見つからないというエラーが出るが、動作には影響しない。
- 前回の結果（`docs/design-choices.json`）がある場合は、「最後のページの『以前の結果を読み込む』に、その中身を貼り付けると続きから見直せる」と伝える。

### 使い方
- ユーザーが各ステップで選び、最後のページの「まとめてコピー」で 1 回だけコピーして、AI に貼り付ける。
- 貼り付けられる内容には、次の 3 つのファイルが、パスと中身の組で入っている。AI はこの内容のとおりにファイルを作り（すでにあれば置き換え）、preset を `panda.config.ts` の `presets` に追加する。値は変えない。パスがプロジェクトの構成と合わない場合だけ合わせる。
  - `docs/design-choices.json`: 選んだ結果。あとで見直すときに、ツールの「以前の結果を読み込む」に貼り付ける
  - `src/shared/design-system/preset.ts`: Panda CSS の preset（`designPreset`）
  - `docs/design-principles.md`: デザイン原則の下書き
- 各ステップには、デジタル庁デザインシステムの値を基準にした「おすすめ」が付いている。迷ったらおすすめでよい。
- 選択肢はすべて、最終的に Panda のトークンになる値だけで作られている（後から 1 つ上・1 つ下の値を試せるように）。

### 基準にしている値
日本語の UI では、デジタル庁デザインシステム（DADS）を出発点にする。誰でも使えるよう公開されていて、「基本デザイン」を自分たちの値で上書きして使う（ローカルデザインシステム）ことが想定されている。
- 本文は 16px 以上（標準は 17px）。14px は補助的な用途だけ。
- 本文の行の高さは、文字サイズの 150% 以上（標準は 1.7）。
- 影だけでは面の境目のコントラストが足りないので、枠線で境目を示す。
- ボタンなど操作できる要素は、押せる大きさの下限を守る。
- 変えてよいのは、キーカラー、文字サイズ、行の高さ、余白、角丸。上の決まりはアクセシビリティのためなので、変えない。

### 色の作り方
- 色の段階は OKLCH で作る（明るさがそろい、中間の色が濁らない）。`assets/design-picker.html` は、選んだメインの色から 50〜950 の 11 段階を OKLCH で作る。
- グレーは純粋な灰色ではなく、メインの色か、冷たい・暖かい色味を少しだけ混ぜる。
- 文字と背景の組み合わせは、WCAG 2.2 のコントラスト比（本文 4.5 以上）を満たすものだけをセマンティックトークンにする。ツールはコントラスト比も表示する。

## 4. preset に反映する
- ツールが書き出した preset（`src/shared/design-system/preset.ts`）を、そのまま使う。値は変えない。
- 部品のレシピは、この preset には足さない。Park UI から写したレシピは、スキルの `templates/src/shared/design-system/park-ui/` をコピーした `parkUiPreset` に足す（`references/design-system.md` の「部品の見た目は Park UI のレシピから作る」）。ツールを開き直して preset を書き出し直しても、レシピが消えないようにするため。
- `panda.config.ts` の `presets` は、`["@pandacss/preset-base", designPreset, parkUiPreset]` の順にする。`@pandacss/preset-panda` は入れない（Panda の既定の色・影・時間・イージングが入り、土台やモーションの決まりとぶつかるため）。
- プリミティブトークン（色の段階、文字サイズのスケール、余白、角丸）と、セマンティックトークン（`bg.surface`、`fg.default`、`fg.muted`、`accent.default`、`border.default` など）の両方を作る。
- 見出し・本文・補足の文字は `textStyles` にする。
- 選んだ値と理由を `docs/design-principles.md` の末尾に記録する（後で「なぜこの値か」が分かるように）。

### Park UI のレシピとのつながり
Park UI のレシピは、`fg.muted`、`colorPalette.solid.bg`、`radii.l1`〜`l3`、`spacing.2.5`、`sizes.10`、`textStyle: "sm"` のような名前を参照する。ツールの書き出しは、これらを次のようにまかなう。

| Park UI が参照するもの | ツールの書き出し | つなぎ方 |
|---|---|---|
| 余白と大きさの数の目盛り（`0`〜`96`、`0.5` 刻みの `0.5`〜`5.5`）、`sizes` の `xs`〜`8xl`・`prose`・`full`・`min`・`max`・`fit` | `tokens.spacing`、`tokens.sizes`（preset-panda と同じ値） | そのまま使う |
| ブレークポイント（`sm`〜`2xl`） | `theme.breakpoints`（preset-panda と同じ値） | そのまま使う |
| 文字の太さ（`normal`、`medium`、`semibold`、`bold`） | `tokens.fontWeights`（preset-panda と同じ値） | そのまま使う |
| 時間とイージング | `durations`（`instant`、`fast`、`exit`、`base`、`modal`、`large`）、`easings`（`outQuint` など） | Park UI の時間とイージングは使わず、レシピを書き換えてこのトークンを使う |
| `fg.default`、`fg.muted` | 同じ名前のセマンティックトークン | そのまま使う |
| `fg.subtle`、`canvas`、`border`、`gray.*`、`black.a7` | `fg.muted`、`bg.canvas`、`bg.surface`、`bg.muted`、`bg.backdrop`、`border.default`、`border.strong` | `park-ui/tokens.ts` の別名 |
| `colorPalette` の段階（`solid`、`subtle`、`surface`、`outline`、`plain`） | `accent.default`、`accent.hover`、`accent.fg`、`accent.subtle`、`accent.subtleHover`、`accent.subtleFg`、`accent.text` | `park-ui/tokens.ts` の別名（`accent` と `gray` の2つの段階） |
| `radii.l1`、`l2`、`l3` | `radii.sm`、`radii.md`、`radii.lg` | `park-ui/tokens.ts` の別名 |
| `shadows.xs`、`sm` | `shadows.card`（と `borders.card`） | `park-ui/tokens.ts` の別名 |
| `shadows.md`、`lg`、`xl` | `shadows.float`（と `borders.float`） | `park-ui/tokens.ts` の別名。浮かぶ部品の中身には `border: "float"` を足す |
| `textStyles` の `xs`〜`3xl`、`label` | `fontSizes`（`sm`〜`3xl`）と `lineHeights`（`body`、`heading`、`caption`） | `park-ui/text-styles.ts` |

- 足りない目盛りがあったら、値を AI が決めない。preset-panda の目盛りなら、その値をツールの書き出し（`assets/design-picker.html` の `SCALE_STEPS`、`SIZE_NAMES`、`BREAKPOINTS`）か `park-ui/tokens.ts` に足す。色や影のように人が選ぶ値なら、ツールに選ぶ項目を足してから使う。
- ツールの書き出しにない色（`danger` など、エラーや削除を示す色）は、まだつないでいない。必要になったら、ユーザーに色を決めてもらう。

## 5. 部品を作る
`references/design-system.md` の「最初にそろえる部品」から作る。棚卸しがある場合は、よく使われているものから。

## 6. 画面を組み立て、原則の点検に通す
デザインの手順の最後の段階。`references/screen-design.md` に従う。
- 画面ごとに型（ホーム、一覧、詳細、読む画面、集中画面、設定、空の状態）を決め、骨組みに沿って組む。
- スマホの幅と PC の幅で撮り、原則の点検（全 12 項目）に通す。外れた所は部品・レシピ・トークンの側で直し、結果を `docs/design-review.md` に書く。
- 見本のサイトを見るのは任意。ログインが要るサービスが使えなくても、点検だけで進める。

## 育て方（手順の後も続けること）
- 部品を足すときは「提案（必要性と使う場面、似た部品がないか） → 確認（採用、既存の部品と統合、却下） → 作成（レシピ、ストーリー、使い方）」の順にする。
- 週 1 回の `pnpm ui:duplicates --fail` で、部品になっていない重複を見つける。
- 画面を足したり大きく変えたりしたら、その画面を原則の点検に通し、`docs/design-review.md` を更新する。
- トークンや原則を変えるときは、`assets/design-picker.html` を開き直し、「以前の結果を読み込む」に `docs/design-choices.json` の中身を貼り付けて、今の値から 1 つずつ見直す。
