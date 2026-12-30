---
title: "把映像檔交給別人"
topic: "容器與 K8s"
summary: "對方不用裝任何環境，一行指令就能跑起來。"
order: 21
---

## 三個步驟

```bash
docker login
docker tag blog:v2 帳號/blog:v2
docker push 帳號/blog:v2
```

`tag` 不是複製，只是替同一包映像檔多貼一張名牌。名字前面的帳號，決定它會放到誰的倉庫。

推上去之後，別人只要執行 `docker run -d -p 8080:80 帳號/blog:v2`。本機沒有這個映像檔，Docker 會自己去下載。

## 開起來，看到的卻是自己的網站

我拿同學的映像檔來跑，畫面跟我的一模一樣。後來看到這行錯誤：

```txt
Bind for 0.0.0.0:8080 failed: port is already allocated
```

8080 已經被我自己的容器用走了，同學的那個根本沒有啟動。換一個主機 port，例如 `-p 8090:80`，就看到了。

## 首頁正常，點進文章卻是 404

產生網站的工具把文章存成 `文章.html`，連結卻沒有 `.html`。本來的預覽伺服器會自動補上，nginx 只會照字面找，所以找不到。

在 nginx 的設定裡加一行，讓它多找幾次：

```nginx
location / {
    try_files $uri $uri.html $uri/ =404;
}
```

這次學到，換了伺服器就要把每一種頁面都點過一次，不能只看首頁。

## 推之前要想的事

- 新建的倉庫預設是公開的，映像檔裡不能有密碼。
- 在共用或臨時的環境練習完，要記得 `docker logout`。
