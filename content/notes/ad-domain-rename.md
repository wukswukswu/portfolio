---
title: "替 AD 網域改名字"
topic: "虛擬化"
summary: "先在 DNS 建好新網域，再用 rendom 一步一步改，最後更新群組原則。"
order: 15
---

這是在練習環境做的，步驟參考了[這支教學影片](https://www.youtube.com/watch?v=YEy887PUxGU)。例子是把 `vmlabold.local` 改成 `vmlabnew.local`。

## 1. 先在 DNS 建好新網域

新增兩個區域：

- `vmlabnew.local`
- `_msdcs.vmlabnew.local`

## 2. 匯出清單，改成新名字

```txt
rendom /list
```

打開產生的 Domainlist 檔，把舊網域全部換成新的。NetBIOS 名稱在另一行，很容易漏掉。

## 3. 一步一步執行

```txt
rendom /showforest
rendom /upload
rendom /prepare
rendom /execute
```

每一步都要看到 0 個錯誤，再往下走。

## 4. 重開機，修好群組原則

用新網域的管理員登入，再執行：

```txt
gpfixup /olddns:vmlabold.local /newdns:vmlabnew.local
gpfixup /oldnb:vmlabold /newnb:vmlabnew
rendom /end
```

## 5. 確認

打開 Group Policy Management，加入新的樹系，讀得到就是成功了。最後再改伺服器自己的名稱，重開一次。
