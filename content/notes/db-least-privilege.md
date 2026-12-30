---
title: "網站不該拿著萬能鑰匙"
topic: "資料庫"
summary: "只給用得到的權限，然後用那把鑰匙親自試一次。"
order: 35
---

## 為什麼不能用管理員帳號

網站用管理員帳號連資料庫，平常不會有事。但程式出一次錯，或密碼外流一次，整張表都可能不見。

所以替網站另外開一個帳號，只給它需要的三種權限：

```sql
CREATE ROLE app LOGIN;
GRANT SELECT, INSERT, UPDATE ON reviews TO app;
```

沒有給 `DELETE`，它就刪不了評論。沒有擁有這張表，它也不能把表刪掉。

設定密碼時用 `\password app`，讓它一步一步問，不要直接寫在指令裡，不然會留在歷史紀錄。

## 兩邊都要測

| 用 app 帳號做 | 應該看到 |
| --- | --- |
| 授權之前新增一筆 | `permission denied` |
| 授權之後新增一筆 | 成功 |
| 刪掉整張表 | `must be owner of table` |

用管理員測試，什麼都會成功，等於沒有測。

## 執行刪除之前，先問自己是誰

```sql
SELECT current_user;
```

測試時同時開著好幾個視窗，很容易貼錯地方。如果那個視窗登入的是管理員，表就真的被刪掉了。

## DELETE 和 DROP 不一樣

`DELETE` 是清掉裡面的資料，表還在。`DROP TABLE` 是連表一起拆掉。
