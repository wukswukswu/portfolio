---
title: "慢，不一定要換大台的"
topic: "資料庫"
summary: "加一份目錄，同一台機器從等十二秒變成不到兩毫秒。"
order: 37
---

## 先量，再動手

一百萬筆評論，查最新的二十則很慢。先不換機器，模擬十個人同時查，記下數字。

```bash
pgbench -n -c 10 -j 2 -T 120 -f latest20.sql
```

## 找出慢在哪裡

```sql
EXPLAIN ANALYZE
SELECT * FROM reviews
WHERE course = 'aws-saa' AND status = '公開'
ORDER BY created_at DESC
LIMIT 20;
```

| 看到什麼 | 意思 |
| --- | --- |
| `Seq Scan` | 整張表從頭讀到尾 |
| `Index Scan` | 照著目錄直接翻到 |

`EXPLAIN ANALYZE` 會真的執行一次，所以不要隨便放在 `UPDATE` 或 `DELETE` 前面。

## 建一份目錄

```sql
CREATE INDEX CONCURRENTLY reviews_course_created_idx
ON reviews (course, created_at);
```

順序照著查詢來：先找課程，再照時間排。加上 `CONCURRENTLY`，建立時網站還能繼續寫入。

## 同一個測試，再量一次

| | 加索引前 | 加索引後 |
| --- | --- | --- |
| 平均等待 | 約 12.4 秒 | 約 1.5 毫秒 |
| 每秒完成 | 0.8 次 | 約 6,600 次 |

這是在 RDS 最小的規格上量的。機器沒有換，條件一樣，這個比較才算數。

## 索引不是萬靈丹

```sql
SELECT * FROM reviews WHERE content LIKE '%架構圖%';
```

這個查詢還是整張表讀完。目錄是照課程和時間做的，找內容中間的字幫不上忙。

索引也會佔空間，每次寫入都要一起更新，所以只替真的常用的查詢建立。
