# LLC-Docs

[Light Limit Changer for MA](https://mochis-factory.booth.pm/items/4864776) の以前の公式ドキュメントサイトです。
[Docusaurus 3](https://docusaurus.io/) で構築しています。

**説明書は https://docs.mochisfactory.com/llc/ に移転しました。**
このリポジトリは、以前のURL（https://azukimochi.github.io/LLC-Docs/ ）から新しいサイトへ転送するために残しています。

> [!IMPORTANT]
> 配布済みのLight Limit Changerが以前のURLを開くため、リポジトリの削除・名前の変更・非公開化はしないでください。

## 転送のしくみ

- [redirects/pages.json](redirects/pages.json)：以前のURLと新しいURLの対応表。`aliases` は同じページに移動する別のURL、`anchors` は見出しへのリンクの行き先
- [redirects/build.mjs](redirects/build.mjs)：対応表から転送ページを `redirects/dist` に作る

```
node redirects/build.mjs
```

`docs` などの移転前の原稿も残していますが、公開はしていません。
次の「必要環境」から「ビルド」までは、移転前のサイトを手元で表示するときの手順です。

## 必要環境

- Node.js 20 以上（CI では [.nvmrc](.nvmrc) に書かれたバージョンを使用）

## セットアップ

```
npm install
```

## ローカル開発

```
npm start
```

ローカル開発サーバーが起動し、ブラウザが開きます。ほとんどの変更はサーバーを再起動せずに反映されます。

## ビルド

```
npm run build
```

`build` ディレクトリに静的ファイルが生成され、任意の静的ホスティングで配信できます。

## デプロイ

`main` ブランチへの push をトリガーに、GitHub Actions（[.github/workflows/deploy.yml](.github/workflows/deploy.yml)）が
自動で転送ページを作り GitHub Pages へデプロイします。
