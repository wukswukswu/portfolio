---
title: "從 1.53 GB 瘦到 105 MB"
topic: "容器與 K8s"
summary: "烤麵包需要烤箱，但送到客人手上的只有麵包。"
order: 20
---

## 為什麼一開始這麼大

第一版的部落格映像檔有 1.53 GB，裡面卻只有三篇文章。佔位子的是整套 Node.js、Git，還有幾百 MB 的套件。

這些只有建置網站時用得到，讀者看的只是建好的網頁。

## 兩段式建置

```dockerfile
FROM node:22-slim AS build
WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx quartz build

FROM nginx:alpine
COPY --from=build /usr/src/app/public /usr/share/nginx/html
```

第一段把網站做出來，第二段從乾淨的 nginx 開始，只把成品搬過來。最後的映像檔只留第二段。

| 版本 | 裡面有什麼 | 大小 |
| --- | --- | --- |
| 寫作版 | Node、套件、文章 | 1.53 GB |
| 正式版 | nginx、建好的網頁 | 105 MB |

## 順序會影響速度

Dockerfile 一行一行往上疊。某一行變了，它後面的都要重做。

所以很少變的放前面，例如裝套件；每天都改的文章放最後。第一次建置花了 171 秒，改一篇文章再建，大約 40 秒。

## 不要把整個資料夾都送進去

`.dockerignore` 放在最外層，列出不用送給 Docker 的東西：

```txt
node_modules
public
.git
```

加上之後，送進去的材料從 436 MB 變成 15 KB。

## 卡住的地方

- **`npm ci` 失敗**：它要求 `package.json` 和 `package-lock.json` 完全對得上，當時的專案剛好對不上。我先改用 `npm install` 讓它過，比較好的做法是把 lock 檔更新好。
- **找不到檔案**：我站在子資料夾裡執行 `docker build`。最後那個 `.` 是材料的位置，`COPY` 的路徑都從那裡算起。
- **改完網站沒變**：只重建映像檔不夠，舊容器用的還是舊的，要刪掉重開。
