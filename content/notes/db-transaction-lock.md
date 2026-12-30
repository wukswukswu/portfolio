---
title: "有人改到一半，就走開了"
topic: "資料庫"
summary: "評論送不出去，資料庫沒有壞，只是有人占著那一筆。"
order: 38
---

## 交易：還沒說確定之前，都可以反悔

```sql
BEGIN;
DELETE FROM reviews;
ROLLBACK;
```

我故意不寫 `WHERE`，把整張表清空，再用 `ROLLBACK` 救回來。如果打的是 `COMMIT`，就回不去了。

沒有先打 `BEGIN` 的話，每一行都會馬上算數，也沒有反悔的機會。

## 但是開了就要結束

第一個人開了交易，改了一筆，沒有 `COMMIT` 就離開。第二個人想改同一筆，畫面就停在那裡，一直等。

網站上看到的，就是評論怎麼都送不出去。

## 找出是誰擋住的

RDS 的 Database Insights 會顯示有人在等 `Lock:transactionid`，但沒有直接說是誰。要自己查：

```sql
SELECT w.pid AS waiting, b.pid AS blocking, b.usename, b.state
FROM pg_stat_activity w
JOIN pg_stat_activity b ON b.pid = ANY(pg_blocking_pids(w.pid));
```

擋住別人的那一條，狀態是 `idle in transaction`，意思是交易開著，卻沒有在做事。

## 只請那一個人離開

```sql
SELECT pg_terminate_backend(擋住別人的 pid);
```

中斷之後，等待的那一筆馬上就完成了，不用重開整座資料庫。

要先想清楚，被中斷的人還沒確定的修改會全部取消。

想預防的話，可以設定 `idle_in_transaction_session_timeout`，讓發呆太久的交易自動結束。
