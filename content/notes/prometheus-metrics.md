---
title: "讓網站自己報出數字"
topic: "監控與資安"
summary: "網站說原始數字，exporter 翻譯，Prometheus 定時來抄。"
order: 40
---

## 三個角色

| 誰 | 做什麼 |
| --- | --- |
| nginx | 用狀態頁交出目前的連線數和累計請求數 |
| exporter | 把狀態頁翻譯成 Prometheus 看得懂的格式 |
| Prometheus | 定時來抓，連同時間存下來，提供查詢和告警 |

狀態頁開在另一個 port，不和訪客共用。正式環境也不要對外開放。

```yaml
global:
  scrape_interval: 5s
scrape_configs:
  - job_name: web
    static_configs:
      - targets: ["exporter:9113"]
```

Prometheus 是自己去抓，不是等別人送來。設定好之後，先到 Target health 看是不是 `UP`，後面查到的數字才可信。

## 總數看不出忙不忙

`nginx_http_requests_total` 是從啟動到現在的累計，只會一直增加。想知道現在忙不忙，要看速度：

```txt
rate(nginx_http_requests_total[1m])
```

這是最近一分鐘，平均每秒有幾個請求。

## 沒有人逛，為什麼還有 0.2

因為 exporter 每五秒會來讀一次狀態頁，也算一次請求。一分鐘 12 次，除以 60 秒，剛好是 0.2。

看圖之前要先知道平常的樣子，才看得出什麼叫不正常。

## 卡住的地方

- 查詢名稱中間是底線，打成空格會出現 `parse error`。
- YAML 的清單是減號加一個空格，少了空格就不算清單。
- `evaluation_interval` 少打一個字母，Prometheus 就讀不了設定。
