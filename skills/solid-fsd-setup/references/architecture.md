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

### Pages First の適用範囲
- Pages First は**業務の処理**（データの取得、状態、画面固有のロジック、業務の部品）の置き場所の原則。
- **見た目の部品には適用しない。** 見た目は「デザインシステムが先」で、ページを作る前に `shared/ui` に部品をひと通りそろえる（`references/design-system.md` の「最初にそろえる部品」を参照）。「重複したら切り出す」を待たない。
- ページで見た目（色、背景、枠線、角丸、影、文字の大きさや太さなど）を書くことはできない。独自ルール `no-visual-styles-outside-design-system` で強制する。ページで書けるのは配置と余白だけ。
- ページを作るときに必要な見た目の部品が `shared/ui` になければ、ページに書かずに、`shared/ui` に部品とレシピを追加してから使う。

## ルーティング（TanStack Router）
- ルート定義は `src/app/routes/` に置く（ファイルベースルーティング）。
- ファイルからルートを作る TanStack のプラグイン（`@tanstack/router-plugin/vite` の `tanstackRouter`、`target: "solid"`）は、Solid 2.0 用の Vite プラグイン（`@solidjs/vite-plugin`）と組み合わせても動いた（2026年12月時点）。`plugins` では `tanstackRouter` を Solid のプラグインより前に置く。
- 2026年12月時点の `@tanstack/solid-router` の Solid 2.0 用 RC（2.0.0-rc.12）は、Solid 1 用のパッケージ（`@solidjs/meta` など）への依存を宣言しているため、インストールのときに pnpm が peer の警告を出す。アプリからは読み込まないので、動きには影響しない。警告を消すために依存を足したり、版を下げたりしない。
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
- ルートの `loader` は、`pages` のスライスの公開 API から `queryOptions` を読み込んで先読みする。先読みは待たず、失敗はページの `<Errored>` に出す（`references/coding-policies.md` の「loader での先読み」を参照）。
