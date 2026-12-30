# YUTAKEMO APP

[ご要望・不具合報告 / Feedback & bug reports](https://yutakemo-app.yutakemo.workers.dev/support) · 非公開 / Private

ダンス練習、ひとりでの撮影、Canon RAW 動画の整理に使えるツールをまとめています。

[日本語](https://yutakemo-app.yutakemo.workers.dev/) · [English](https://yutakemo-app.yutakemo.workers.dev/en)

![English app directory](preview.png)

| App | Guide | Platform |
| --- | --- | --- |
| [ゆカウント](https://yutakemo-app.yutakemo.workers.dev/yucount) | [Dance practice count-in for YouTube and Niconico](https://yutakemo-app.yutakemo.workers.dev/en-yucount) | Web |
| [ゆポジ](https://yutakemo-app.yutakemo.workers.dev/yuposi) | [Camera position guide for solo filming](https://yutakemo-app.yutakemo.workers.dev/en-yuposi) | Web |
| [CRM Thumbnail Provider](https://yutakemo-app.yutakemo.workers.dev/crm) | [Canon CRM thumbnails in Windows File Explorer](https://yutakemo-app.yutakemo.workers.dev/en-crm) | Windows |
| [CRM Stars](https://yutakemo-app.yutakemo.workers.dev/crm-stars) | [Canon CRM star ratings in Windows File Explorer](https://yutakemo-app.yutakemo.workers.dev/en-crm-stars) | Windows |

## Local preview / プレビュー

Use Node.js 24. Run node build.mjs --serve and open http://127.0.0.1:4178/ or http://127.0.0.1:4178/en.html.

アプリ情報と英訳は apps.json、画像は art/ で管理します。node build.mjs で dist に日英の HTML、サイトマップ、robots.txt を生成します。独自サイトで使う場合は build.mjs の base を変更してください。

このソースの再利用条件は作者にお問い合わせください。
