# solid-fsd-setup

Solid.js 2.0 + Feature-Sliced Design 2.1 + Panda CSS のフロントエンドプロジェクトを、AI エージェントにセットアップさせるためのスキルです。

## 含まれる構成

- **フレームワーク**: Solid.js 2.0、TanStack Router
- **ツールチェーン**: Vite+、mise（Node.js LTS）、pnpm
- **スタイリング**: Panda CSS（strict 設定 + 公式 lint）によるデザインシステム
- **ディレクトリ構成**: Feature-Sliced Design 2.1（Pages First）を steiger で強制
- **品質**: Ultracite（Oxlint + Oxfmt）、knip、ls-lint（kebab-case）、size-limit、Renovate
- **型安全**: Valibot（境界では `unknown` で受けて parse、branded type）、t3-env
- **日付 / i18n**: Temporal API、Paraglide JS
- **テスト**: Vitest、Storybook（play 関数を Vitest で実行）、MSW、fast-check（PBT）、Stryker（Mutation Testing）

UI ライブラリは固定せず、Solid 2.0 に対応した headless ライブラリをエージェントに調べさせ、承認を得てから導入する手順になっています。

## 構成

```
skills/solid-fsd-setup/
├── SKILL.md                     # 手順の本体
└── references/
    ├── tooling.md               # ツールチェーン、品質ツール、CI
    ├── architecture.md          # FSD、Pages First、ルーティング
    ├── coding-policies.md       # Valibot、t3-env、Temporal、Paraglide
    ├── design-system.md         # トークン、レシピ、Panda の lint
    └── testing.md               # Vitest、Storybook、PBT、Mutation Testing
```

## 使い方

### Claude Code

`skills/solid-fsd-setup/` を、プロジェクトの `.claude/skills/` か、ユーザー単位の `~/.claude/skills/` にコピーします。

```sh
git clone https://github.com/makkenno/solid-fsd-setup.git
cp -r solid-fsd-setup/skills/solid-fsd-setup ~/.claude/skills/
```

そのうえで「Solid 2.0 + FSD でプロジェクトをセットアップして」のように依頼すると、スキルが使われます。

### そのほかのエージェント

`SKILL.md` と `references/` を、そのままエージェントへの指示として渡しても使えます。

## 注意

- 内容は 2026年12月時点の情報に基づいています。Solid 2.0 は正式版が出たばかりで、周辺ライブラリの対応状況が変わりやすいため、スキルの最初の手順で互換性を確認させるようにしています。
- タイムゾーン（デフォルトは `Asia/Tokyo`）や i18n の対応言語（`ja` / `en`）は、プロジェクトに合わせて変更してください。
