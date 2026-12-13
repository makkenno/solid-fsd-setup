# ディレクトリ構成: Feature-Sliced Design 2.1

## 基本
- レイヤー: `app` / `pages` / `widgets` / `features` / `entities` / `shared`
- 各スライスは `index.ts` を公開 API にする。`export *` は使わず、公開するものを名前で export する。
- スライス名とセグメント名（`ui` / `model` / `api` / `lib` / `config`）も kebab-case にする。

## import のルール
- スライスをまたぐ import は、エイリアスを使った絶対パス（`@/entities/user`）にする。
- 同じスライス内の import は相対パスにする。
- steiger の `import-locality` で機械的にチェックする。

## Pages First の原則（最重要）
1. 新しい実装は、まずそれを使う **Page スライスの中** に書く。
2. 下位レイヤー（widgets / features / entities）へ切り出すのは、**2つ以上のスライスで同じ実装が実際に重複したときだけ**。
3. 「将来使い回すかもしれない」という理由で先に切り出さない。
4. 切り出すときは、責務に合う最も上位のレイヤーを選ぶ。汎用的で業務知識を持たないものだけを `shared` に置く。
5. 切り出したときは、コミットメッセージか PR 説明に、どこで重複したかを書く。

例外: デザインシステム（preset、`shared/ui` の部品）は全ページ共通の UI 基盤なので、最初から `shared` に置いてよい。

## ルーティング（TanStack Router）
- ルート定義は `src/app/routes/` に置く（ファイルベースルーティング）。
- ルートファイルは薄く保つ。中身は次のものだけにする。
  - `pages` のスライスを読み込むこと
  - search params とパスパラメータの Valibot スキーマ
  - loader の定義
- 画面の実装はすべて `pages` に書く。
- `src/app/routes/` だけは、TanStack Router の命名規則（`__root.tsx`、`$id.tsx` など）のため、命名規則（`eslint-plugin-check-file`）の対象から外す。

## データ取得の置き場所
- TanStack Query の `QueryClient` と Provider は `app` レイヤーに置く。
- クエリの定義（`queryOptions`）と mutation は、まずそれを使うページの `pages/<page>/api` に置く。
- ほかのページでも同じものを使い始めたら、`entities/<entity>/api` に切り出す（Pages First の原則のとおり）。
- ルートの `loader` は、`pages` のスライスの公開 API から `queryOptions` を読み込んで先読みする。
