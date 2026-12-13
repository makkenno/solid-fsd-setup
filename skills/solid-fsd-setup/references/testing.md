# テスト

## 共通
- テスト（`*.test.ts(x)`）とストーリー（`*.stories.tsx`）は、対象ファイルと同じディレクトリに置く（コロケーション）。
- `__tests__/` のようなテスト専用ディレクトリは作らない。
- API のモックは MSW のハンドラーを1か所にまとめ、Vitest・Storybook・開発サーバーで同じものを使う。
- テストはタイムゾーンを `UTC` にして実行する（`references/coding-policies.md` の日付の方針を参照）。

## Vitest（projects 機能で分ける）
| project | 対象 | 環境 |
|---|---|---|
| `unit` | ロジック、スキーマ、hooks など | Node（必要な場合だけ DOM 環境） |
| `storybook` | すべてのストーリー | ブラウザモード（Playwright の Chromium） |

- Solid 2.0 に対応したテスト用ライブラリ（`@solidjs/testing-library` など）を使う。
- カバレッジを測る（provider: v8、レポートは text と html）。2つの project の結果をまとめて計測する。
- カバレッジの閾値は、最初は記録するだけにして、ある程度コードが書けた段階で決める。

## Storybook
- Solid 2.0 に対応した Storybook のフレームワーク（`storybook-solidjs-vite` など）を使う。
- `@storybook/addon-vitest` で、すべてのストーリーを Vitest のテストとして実行する。描画の確認に加えて、play 関数があれば実行する。
- `@storybook/addon-a11y` を入れ、アクセシビリティ違反があればテストを失敗させる。
- Panda CSS のスタイル、i18n、MSW を decorator で有効にする。

## 動きのあるテスト
### 動きの終わりを待つ
- Storybook の `preview.tsx` の `afterEach` で、ストーリーが始めた動き（CSS の transition と animation、Web Animations API）が終わるのを待つ。途中のフェードのままだと、a11y アドオンがコントラスト不足と誤って判定するため。スケルトンの点滅のように終わらない動きは待たない。

```tsx
// .storybook/preview.tsx
const settleMotion = async () => {
  const ending = document
    .getAnimations()
    .filter(
      (animation) =>
        animation.effect?.getComputedTiming().iterations !==
        Number.POSITIVE_INFINITY
    )
    .map((animation) => animation.finished);
  await Promise.allSettled(ending);
};

const preview: Preview = {
  afterEach: settleMotion,
  parameters: { a11y: { test: "error" } },
};
```

- play 関数の途中で、動きの後の状態（位置や表示）を確かめるときも、同じように `document.getAnimations()` の `finished` を待ってから確かめる。動きの時間を `setTimeout` で待たない（トークンの値を変えるとテストが壊れるため）。
- 動きを減らす設定の場合は、Storybook のストーリーやテストで `prefers-reduced-motion: reduce` を指定して確かめる（Playwright なら `page.emulateMedia({ reducedMotion: "reduce" })`）。

### 単体テスト
- happy-dom などの DOM 環境には、`element.animate` や `ResizeObserver` がないことがある。ひな形の `play()` は、`element.animate` がないときは何もしない。
- 動きの値（どこから動くか、どの時間か）を確かめるテストでは、`Element.prototype.animate`、`getBoundingClientRect`、`ResizeObserver` を差し替え、`matchMedia` を `vi.stubGlobal` で差し替えて、動きを減らす設定の場合も確かめる。`styled-system/tokens` は `vi.mock` で差し替える。書き方は、スキルの `templates/src/shared/lib/motion/*.test.ts` を参照する。
- 各テストの後（`afterEach`）で、`vi.restoreAllMocks()` と `vi.unstubAllGlobals()` を呼び、`document.body` を空にする（FLIP が消えた要素の複製を `body` に残すため）。

### 動きを録画して確かめる
動きは静止画では分からないので、主な操作を Playwright で録画して確かめる。E2E テストではなく、手で確かめるための記録なので、`pnpm check` には含めない。

- 録画のスクリプト（例: `scripts/record-motion.ts`）を用意し、`pnpm motion:record` で、開発サーバーを動かした状態で実行する。`playwright` を devDependencies に入れ、Vitest のブラウザモードが使う版にそろえる。
- 撮る操作は、`docs/motion-inventory.md` の一覧の主な行（オーバーレイの開閉、項目の追加・削除・並べ替え、ドラッグ、フォームの開閉、言語の切り替えなど）にする。操作の間は、動きが見えるように少し（`base` より長く）待つ。
- 動きを減らす設定（`reducedMotion: "reduce"`）でも、1回録画する。
- 録画は `docs/motion/` に置く。人が見て確かめる。AI が確かめるときは、録画からコマを切り出し（ffmpeg などで 1 秒に 20 コマ程度）、動きの途中のコマに中間の位置が写っていること（一瞬で切り替わっていないこと）を見る。

```ts
// scripts/record-motion.ts（例。操作は画面に合わせて書く）
import { chromium } from "playwright";

const browser = await chromium.launch();
for (const reducedMotion of ["no-preference", "reduce"] as const) {
  const size = { width: 1280, height: 800 };
  const context = await browser.newContext({
    reducedMotion,
    recordVideo: { dir: "docs/motion/raw", size },
    viewport: size,
  });
  const page = await context.newPage();
  await page.goto("http://localhost:5173/");
  await page.getByRole("button", { name: "項目を追加" }).click();
  await page.waitForTimeout(600);
  // ……ほかの操作
  await context.close();
  const video = page.video();
  await video?.saveAs(`docs/motion/add-item-${reducedMotion}.webm`);
  await video?.delete();
}
await browser.close();
```

## Property-Based Testing（fast-check + `@fast-check/vitest`）
- 普通のテスト（`unit` project）の一部として書く。
- 主な対象: Valibot のスキーマ、branded type を作る関数、`entities` と `shared/lib` の純粋なロジック、日付の計算。
- 試行回数は環境変数で切り替える（ローカルでは少なく、CI では多く）。

## Mutation Testing（Stryker + Vitest runner）
- 普段のチェック（`pnpm check`）には含めない。
- 対象はロジック層（`entities/*/model`、`entities/*/lib`、`shared/lib` など）だけにし、UI は外す。
- PR では、変更したファイルだけを差分（incremental）で実行する。
- 全体の実行は、CI で夜間に定期実行する。
- スコアの閾値は、最初は警告だけにする（失敗扱いにしない）。
