---
title: "上線前，先驗屋"
topic: "監控與資安"
summary: "66 個漏洞，大多不是自己寫的，是底座帶進來的。"
order: 42
---

## 第一次掃描

```bash
trivy image web
trivy image --severity HIGH,CRITICAL web
```

一個小小的部落格映像檔，掃出 66 個漏洞，其中 13 個是高風險以上。

看結果時，先看兩欄：Severity 是多嚴重，Fixed Version 是修好的版本。後面那欄有值，就代表現在修得掉。

## 換底座，再補零件

| 做了什麼 | HIGH | CRITICAL |
| --- | --- | --- |
| 一開始，舊版的 nginx | 11 | 2 |
| 換成新版的底座 | 9 | 0 |
| 再更新系統套件 | 0 | 0 |

```dockerfile
FROM nginx:1.30.9-alpine
RUN apk upgrade --no-cache
```

換了新底座還剩 9 個，是因為 Alpine 已經修好了，但 nginx 的映像檔還沒有重新打包，修補還沒傳過來。自己多更新一次就補上了。

版本要寫清楚，不要只寫 `nginx:alpine`，不然今天和下個月建出來的可能不一樣。

## 掃完歸零，還沒結束

- 改了 Dockerfile 要重建再掃，不然看到的還是舊的。
- 更新之後要打開網站，確認沒有改壞。
- 漏洞資料庫會一直更新，今天是零，下個月不一定是。所以掃描要固定做，不是做一次。
