# 公開（Cloudflare Workers、任意）

この章は任意。公開先を Cloudflare Workers の静的アセットにする場合だけ使う。ほかの公開先を使う場合や、まだ公開しない場合は、この章を飛ばしてよい。

内容は 2026年12月時点の情報に基づく（`cf` 1.1.0、`@cloudflare/vite-plugin` 2.0.3 で確認）。始める前に、使う版のドキュメントで変わっていないかを確かめる。

## 方針
- ビルドした SPA を、Cloudflare Workers の静的アセットとして配る。Worker のスクリプトは置かない（静的アセットだけなら無料の範囲で動く）。
- CLI は Cloudflare の `cf`（npm の `cf`）を使う。`wrangler` は使わない。`cf` は devDependencies に入れ、版を完全に固定する。
- 設定は `cloudflare.config.ts` に書く（`wrangler.jsonc` / `wrangler.toml` は作らない）。
- 公開の URL は `workers.dev` の1つだけにする。

## 設定

### `cloudflare.config.ts`

```ts
import { defineConfig } from "cf/config";

/**
 * Cloudflare Workers: static assets only, no Worker script. Unknown URLs get index.html, so the
 * app's router decides what to show. Only the workers.dev URL serves the app: preview URLs are
 * off, so an old build cannot be opened at its own address.
 */
export default defineConfig({
  worker: {
    assets: { notFoundHandling: "single-page-application" },
    compatibilityDate: "2026-12-01",
    name: "my-app",
    previewUrls: false,
    workersDev: true,
  },
});
```

- `assets.notFoundHandling` を `"single-page-application"` にする。知らない URL に `index.html` を返し、表示するページはアプリのルーター（TanStack Router）に決めさせる。
- Worker のスクリプト（`main` など）は書かない。
- **`workersDev` と `previewUrls` を明示する。** `previewUrls` を書かないと、既定で Preview URL が有効になり、版ごとの別の URL で古い版が開けてしまう。
- `name` は、Cloudflare のダッシュボードで作る Workers のプロジェクト名と同じにする。
- `compatibilityDate` は、設定を作った日に近い日付にする。

### `vite.config.ts`
`@cloudflare/vite-plugin` を devDependencies に足し、`plugins` に加える。

```ts
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [
    tanstackRouter({ target: "solid" /* ... */ }),
    solid(),
    cloudflare(),
    // paraglideVitePlugin(...) など
  ],
});
```

### `package.json` のスクリプト
- `cf build` は、中で Vite+ のビルド（`vp build`）を動かし、`.cloudflare/output` に出力する。
- 公開は `cf deploy --prebuilt` で、その出力を送る（もう一度ビルドしない）。
- `cf` は利用状況（テレメトリ）を送る。`cf` にはプロジェクトごとの設定がないので、スクリプトで `CF_SEND_TELEMETRY=false` を付けて止める。

```json
{
  "scripts": {
    "build": "pnpm codegen && CF_SEND_TELEMETRY=false cf build",
    "deploy": "CF_SEND_TELEMETRY=false cf deploy --prebuilt"
  }
}
```

- `pnpm deploy` は pnpm の組み込みのコマンドと名前がぶつかるので、`pnpm run deploy` で呼ぶ。
- ビルドの出力が `dist/` ではなく `.cloudflare/output` になるので、size-limit の `path` も合わせる（2026年12月時点では `.cloudflare/output/v1/workers/default/assets/assets/*.js` と `*.css`）。
- `.cloudflare/` は自動生成物として、`.gitignore` と、すべてのツール（lint、fmt、knip、カバレッジ）の対象から外す（`references/tooling.md` の「自動生成物の除外」）。

### Node の版（`.node-version`）
Workers Builds は、ルートディレクトリの `.node-version` から Node の版を読む。作成画面には変数の欄がないので、`NODE_VERSION` の変数ではなく `.node-version` で指定する。
- `.node-version` に、`mise.toml` と同じ Node の版を書く。版を変えるときは両方を変える（AGENTS.md にも書く）。
- pnpm は、`package.json` の `packageManager` の版が Corepack で使われる。

## Workers Builds（ダッシュボードの Git 連携）
リポジトリへの push でビルドと公開をさせる場合の手順。**ダッシュボードの操作はユーザーが行う。** エージェントは、入力する値を表にして渡す。

- 2026年12月時点では、「Workers & Pages」→「作成」の入口が Workers にまとまっていて、Pages の作成画面が出ないことがある。そのまま Workers のプロジェクトとして作ればよい。
- GitHub のリポジトリを読み込む入口から、対象のリポジトリを選ぶ。

| 項目 | 値 |
|---|---|
| プロジェクト名 | `cloudflare.config.ts` の `name` と同じ（例: `my-app`） |
| 本番のブランチ | `main` |
| ビルドコマンド | `pnpm build` |
| デプロイコマンド | `pnpm run deploy` |
| 詳細設定のパス（ルートディレクトリ） | アプリがサブディレクトリにある場合はそのパス（例: `web`）。リポジトリの直下なら空のまま |
| プレビューのビルド | オフ（本番以外のブランチはビルドしない） |
| API トークン | 既定のまま（Workers Builds が作るビルド用のトークン）。`cf` の認証は、このトークンで通った |

- 最初のビルドの記録で、`Detected the following tools from environment` の行に出る Node と pnpm の版が、`.node-version` と `packageManager` に合っているかを確かめる。
- 記録に「More than one account available」と出たときは、ビルドの変数に `CLOUDFLARE_ACCOUNT_ID` を足す。
- デプロイコマンドを、スクリプトを通さない形（`npx cf deploy` など）にする場合は、ビルドの変数に `CF_SEND_TELEMETRY` = `false` を足す。

## 完了の確認
- `pnpm build` で `.cloudflare/output` ができ、`pnpm size` が通る。
- 公開後、`workers.dev` の URL でトップと、直接開いた下の階層のページ（例: `/users`）が 200 を返し、アプリの画面が出る。
- AGENTS.md に、公開先、`cf` の版を固定していること、`pnpm build` と `pnpm run deploy` の中身、`CF_SEND_TELEMETRY=false`、`.node-version` と `mise.toml` の版をそろえることを書く。
