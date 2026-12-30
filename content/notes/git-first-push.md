---
title: "第一次把檔案推上 GitHub"
topic: "DevOps"
summary: "add 是挑選，commit 是存檔，push 才是上傳。"
order: 44
---

## 流程

1. `git init`：把資料夾變成 Git 管理的資料夾。
2. `git add`：選出這次要存的檔案。
3. `git commit`：存成一個版本，寫下做了什麼。
4. `git remote add`：告訴 Git 要上傳到哪裡，只要做一次。
5. `git push`：上傳。

```bash
git init
git add index.html style.css
git commit -m "第一次上傳"
git remote add origin https://github.com/帳號/repo名稱.git
git push -u origin main
```

用過 `-u` 之後，下次只要打 `git push`。最後到 GitHub 看一次，確認檔案真的上去了。

## 從寫程式到上線

| 階段 | 用什麼 |
| --- | --- |
| 大家的開發環境一樣 | GitHub Codespaces |
| 記錄每個版本 | Git |
| 放在同一個地方合作 | GitHub 或 GitLab |
| 自動測試和打包 | GitHub Actions |
| 存放做好的映像檔 | Docker Hub |

GitLab 把這些放在同一個平台裡，也可以架在自己的伺服器上。
