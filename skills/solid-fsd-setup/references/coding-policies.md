# コーディング方針

## 型安全（Valibot）

### 必須
1. **外から来るデータは、必ず `unknown` として受け取り、Valibot で parse する。**
   対象: API レスポンス、URL のパスパラメータと search params、localStorage / sessionStorage、フォーム入力、環境変数、postMessage、Cookie
2. **ID と単位を持つ値は branded type にする。**
   例: `UserId`、`Email`、`Price`。`v.brand()` で作り、作る方法はスキーマを通すことだけに限定する。
3. **`entities` の公開型（`index.ts` から export する型）では、素の `string` / `number` / `bigint` を使わない。** branded type か、リテラル型の union を使う。

### 強制の方法
- `as` と `any` の禁止は lint で強制する（`references/tooling.md` を参照）。
- 「必須3」は、最初は AGENTS.md のルールとレビューで守る。lint で強制するのは、必要になってからでよい（Oxlint の JS プラグインで独自ルールを作る）。
- branded type の範囲を `pages` 内の UI 状態や表示用ラベルにまで広げない（コストに見合わないため）。

## データ取得
Solid 2.0 は非同期処理を本体の機能として持っている。キャッシュが必要な場面だけ TanStack Query（`@tanstack/solid-query`）を使う。

### 使い分け
| 場面 | やり方 |
|---|---|
| ページを開いたときに必要なデータ | TanStack Router の `loader` で、TanStack Query に先読みさせる（下の「loader での先読み」） |
| 画面の中で読むデータ（キャッシュを共有したい） | TanStack Query のクエリ |
| その部品の中だけで使う、使い捨てのデータ | Solid 本体の非同期 `createMemo` |
| 更新 | TanStack Query の mutation か、Solid 本体の `action` + `createOptimistic` / `createOptimisticStore` |

### ルール
- Solid 1.x の `createResource`、`<Suspense>`、`refetch()` は使わない。Solid 2.0 では、Promise を返す `createMemo`、`<Loading>`、`<Errored>`、`isPending`、`refresh` を使う。
- 読み込み中の表示は、最初の読み込みは `<Loading>`、再取得中は `isPending` で示す。再取得のたびに画面全体をスピナーに切り替えない。
- `queryFn` の中で、レスポンスを `unknown` として受け取り Valibot で parse する。キャッシュには、検証済みで branded type になったデータだけを入れる。
- クエリのキーと `queryFn` は `queryOptions` としてまとめ、置き場所は `references/architecture.md` の「データ取得の置き場所」に従う。
- API は MSW でモックし、Storybook とテストで同じハンドラーを使う。
- TanStack Query の Solid 2.0 対応版が RC の場合は、バージョンを完全に固定する。

### loader での先読み
2026年12月時点の `@tanstack/solid-query` の Solid 2.0 用 RC（6.0.0-rc.6）では、`prefetchQuery` と `ensureQueryData` が非推奨になっている。代わりに `queryClient.query()` を使い、次の形で先読みする。
- loader は先読みを**待たない**（`await` も `return` もしない）。画面はすぐに切り替わり、ページの `<Loading>` がスケルトンを出す。
- 失敗は `.catch(noop)` で loader の中では握りつぶす。同じクエリをページの `useQuery` が読むので、失敗はルーターのエラー画面ではなく、ページの `<Errored>`（`ErrorState` と再試行のボタン）に出る。

```tsx
// src/app/routes/users/index.tsx
import { noop } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { usersQuery, UsersPage } from "@/pages/users";

export const Route = createFileRoute("/users/")({
  component: UsersPage,
  loader: ({ context }) => {
    context.queryClient.query(usersQuery).catch(noop);
  },
});
```

- `queryClient` は、ルートのルート（`__root.tsx`）で `createRootRouteWithContext<{ queryClient: QueryClient }>()` を使い、ルーターの context として渡す。
- インストールした版で、非推奨の API と推奨の書き方を型定義（`@deprecated` のコメント）で確かめる。

## 環境変数（t3-env）
- t3-env（`@t3-oss/env-core`）+ Valibot で `src/shared/config/env.ts` に定義し、起動時に検証する。
- `import.meta.env` の直接参照を禁止する（`env.ts` の中だけ例外）。
- `.env.example` を用意する。

## 日付と時刻（Temporal）
- **`Date` を使わず、Temporal API を使う。** `Date` は lint で禁止する（外部ライブラリとのやり取りに必要な境界だけ例外）。
- Safari が Temporal に対応するまでは、`temporal-polyfill` を読み込む。ネイティブ実装があるときはそちらを使う形にする。Safari の対応状況を確認し、対応済みなら polyfill の要否を報告する。
- 型の使い分け:
  - `Temporal.Instant`: 特定の時点。API とのやり取りに使う
  - `Temporal.ZonedDateTime`: タイムゾーン付きで表示・計算するとき
  - `Temporal.PlainDate`: 時刻を持たない日付（期日、誕生日など）
- **タイムゾーンは定数として `src/shared/config` に置く**（デフォルトは `Asia/Tokyo`。プロジェクトに合わせて変更する）。ブラウザのタイムゾーン（`Temporal.Now.timeZoneId()`）には頼らない。
- API とは ISO 8601 文字列でやり取りし、Valibot のスキーマで Temporal の型に変換する。
- 表示には、`Intl.DateTimeFormat`（`timeZone` を指定）と、i18n のロケールを組み合わせる。
  - `Intl.DateTimeFormat` の `format()` には、Temporal の値ではなく、**エポックからのミリ秒（`instant.epochMilliseconds`）を渡す**。`Date` は使わない。
  - 2026年12月時点の Node（26.15）の Temporal では、Temporal の値を `format()` に渡したり `toLocaleString()` を使ったりすると、`dateStyle` が無視された（`dateStyle: "long"` でも `2026/12/13` の形になる）。ミリ秒を渡すと、指定どおりに整形される。

```ts
const formatDate = (instant: Temporal.Instant, locale: string): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: appTimeZone })
    .format(instant.epochMilliseconds);
```
- 「現在時刻」は `Temporal.Now` を直接呼ばず、`shared/lib` に置いた時計関数を通して取得する。テストで時刻を固定できるようにするため。
- テストはタイムゾーンを `UTC` にして実行し、システムのタイムゾーンに依存したコードを検出できるようにする。

## i18n（Paraglide JS）
- Paraglide JS を Vite プラグインとして使う。
- 対応言語は `ja`（デフォルト）と `en` から始める（プロジェクトに合わせて変更する）。
- 画面に出す文字列はすべてメッセージファイルに書き、コンポーネントに直接書かない。
- 文章を文字列の連結で組み立てない。変数はメッセージのパラメータで渡す。
- 日付・数値・通貨は `Intl` で整形する。
- ロケールを Solid のシグナルで持ち、切り替えると画面が更新されるようにする。
