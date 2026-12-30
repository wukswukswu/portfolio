# 網工學習歷程

從網路開始，走向系統整合與雲端的學習歷程網站。

## 平常只需要動兩個資料夾

- `content/projects/`：專題與實作
- `content/journey/`：學習歷程
- `content/notes/`：技術筆記
- `content/about.md`：關於我
- `images/`：圖片，文章裡用 `![說明](../../images/檔名.png)` 引用

檔名用小寫英文、數字和連字號，例如 `cisco-nat.md`。

## 寫一則新筆記

在 `content/notes/` 新增檔案：

```md
---
title: "標題"
topic: "網路"
summary: "一兩句重點"
order: 23
---

內文寫在這裡。沒有內文時，只會出現在列表。
```

`topic` 可以是：網路、Linux、虛擬化、容器與 K8s、AWS 雲端、資料庫、監控與資安、DevOps。加上 `draft: true` 就不會出現在網站上。但檔案一樣會公開在 GitHub，所以不想公開的內容不要放進來。

## 放短片

把 `檔名.mp4` 和同名的封面 `檔名.jpg` 放進 `public/videos/`，再到筆記開頭加上 `video: "檔名"`，短片就會出現在內文前面。

## 上線流程

1. 開新分支，寫好後推上去，開 Pull Request。
2. 自動檢查欄位、圖片、連結、機密、個人資訊，並試著建置網站。
3. 檢查通過後合併到 `main`，網站自動更新。

檢查沒過就不會上線，舊版網站照常運作。上線後要還原，就 revert 那次合併。

## 在自己電腦預覽

```
npm install
npm run dev
```

上傳前可以先跑 `npm test`，會做一樣的檢查。
