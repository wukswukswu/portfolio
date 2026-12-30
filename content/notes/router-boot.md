---
title: "路由器開機時在做什麼"
topic: "網路"
summary: "先找 IOS，再找設定檔。看它停在哪裡，就知道少了什麼。"
order: 4
---

## 開機的五個階段

1. **POST**：檢查 CPU、記憶體和介面。
2. **載入 Bootstrap**：從 ROM 啟動，決定去哪裡找 IOS。
3. **載入 IOS**：先找 Flash，再找 TFTP，都沒有就停在 `rommon>`。
4. **載入設定檔**：把 NVRAM 裡的 startup-config 放進記憶體，變成 running-config。
5. **開始工作**：介面、IP、路由和 ACL 都套用好，開始轉送封包。

所以看停在哪裡，就知道缺什麼：

- 停在 `rommon>`，是找不到 IOS。
- 停在 `Router>`、什麼設定都沒有，是找不到設定檔，沒那麼嚴重。

## 設定完一定要存

設定改的是記憶體裡的 running-config，沒存的話，重開機就不見了。

```txt
S1#copy running-config startup-config
```

## 常用的操作

| 想做什麼 | 怎麼打 |
| --- | --- |
| 不確定指令怎麼接 | 空格加 `?`，例如 `clock ?` |
| 取消一個設定 | 指令前面加 `no` |
| 直接回到特權模式 | `Ctrl + Z` |
| 在設定模式裡看結果 | 指令前面加 `do`，例如 `do show run` |
| 看版本和 IOS 檔名 | `show version` |
| 看 Flash 裡的檔案 | `show flash` |

## 兩種 enable 密碼

`enable password` 會以明碼存在設定檔裡，`enable secret` 存的是雜湊值，所以要用後者。設完用 `show running-config` 看一次，確認真的有寫進去。
