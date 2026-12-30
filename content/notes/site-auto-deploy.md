---
title: "讓網站自己上線"
topic: "DevOps"
summary: "文章推上去後，GitHub Actions 會接手檢查、建置和發佈。"
order: 22
---

## GitHub Actions 的組成

| 名稱 | 意思 |
| --- | --- |
| Event | 什麼時候要跑，例如 push 或開 Pull Request |
| Workflow | 整個自動化流程 |
| Job | 流程裡的一組工作，預設會同時跑 |
| Step | 工作裡的一個步驟 |
| Action | 別人寫好、可以直接用的步驟 |
| Runner | 實際執行的機器 |

設定檔用 YAML 寫，放在 `.github/workflows/`。

## 這個網站的流程

1. 開一個分支寫文章，再開 Pull Request。
2. 自動檢查欄位、圖片、連結，還有不小心寫進去的密碼和信箱。
3. 試著把網站建置一次。
4. 都通過了，合併到 main，再發佈到 GitHub Pages。

任何一步沒過就不會上線，原本的網站也不受影響。
