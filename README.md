# github-copilot-cloud-dotfiles-sync-demo

Qiita 記事「Copilot のクラウドセッションに、自分の skills / custom agents を持ち込む」の検証用リポジトリです。**中身はすべてダミー**で、public です。
記事と手順書は、[shahin99991/Qiita-github](https://github.com/shahin99991/Qiita-github) の `github-copilot-cloud-dotfiles-sync/` にあります。

## このリポジトリの役割

Copilot in the cloud の**クラウドセッションで開く、題材のリポジトリ**です。dotfiles の `.copilot` は、**ここには置いていません**（別の dotfiles リポジトリから届けます）。

- このリポジトリには、skills・custom agents・instructions を、**意図的に置いていません**（`.github/skills`・`AGENTS.md` なども無し）。クラウドセッションで見える個人用のカスタマイズは、dotfiles から届いたものだけになります
- 中身は、小さな「Task Board」です。リポジトリの構成を説明してもらうときの題材として使います

## 中身

- `web/`: タスクの一覧と追加フォーム（静的ファイルと nginx の設定）
- `api/`: タスクの API（Node.js、依存パッケージなし）と、そのテスト
- `worker/`: 期限を過ぎたタスクを見つけて、リマインドをログに出すワーカー
- `docker-compose.yml`: `web`・`api`・`worker` を動かす構成

`npm test` で、テストを動かせます（Node.js 22 以降）。

## 注意

- トークンや API キーは、このリポジトリに入れないでください
- このリポジトリは public です。何をコミットしても、世界中から見えます
