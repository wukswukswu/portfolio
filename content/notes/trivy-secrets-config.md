---
title: "鑰匙不要留在桌上"
topic: "監控與資安"
summary: "映像檔乾淨了，還要看專案資料夾，和 Dockerfile 的寫法。"
order: 43
---

## 三層都要看

| 看哪裡 | 指令 | 我掃到的 |
| --- | --- | --- |
| 映像檔 | `trivy image web` | 系統套件的漏洞 |
| 專案資料夾 | `trivy fs .` | 一把放在 `.env` 裡的練習用假金鑰 |
| Dockerfile 的寫法 | `trivy config web/` | 用 root 執行、沒有健康檢查 |

只掃映像檔，不會發現專案裡的金鑰。

## 刪掉檔案還不夠

1. 把金鑰移出專案。
2. 把 `.env` 寫進 `.gitignore`，之後才不會又被加進去。
3. 如果曾經提交過，舊的紀錄裡還找得到。真的外流，就要馬上作廢，再換一把新的。

像鑰匙掉了，撿回來沒有用，要換鎖。

## 補上健康檢查

```dockerfile
HEALTHCHECK CMD wget -qO- http://127.0.0.1/healthz || exit 1
```

我加完直接 `docker compose up -d`，跑的還是舊的容器。要用 `docker compose up -d --build`，才會照新的內容重建。

## 修不了的，要寫下理由

用 root 執行這一項，我試著換成不用 root 的映像檔，結果漏洞反而超過一百個。所以先不換，在 `.trivyignore` 寫下原因再放行。

這不是把問題藏起來，是讓之後的人知道為什麼，等情況改變再回來處理。

## 交出去之前，看一次清單

上傳前看 `git status`，發現多了一個 170 MB 的工具程式。`git add .` 會把所有東西都放進去，所以送出之前一定要看過。
