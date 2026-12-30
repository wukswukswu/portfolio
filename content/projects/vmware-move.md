---
title: "替整座虛擬機房搬家"
kind: "VMware 實作"
summary: "把 AD、ESXi、vCenter 與 iSCSI 儲存一起移到新的網段，名稱、位址與權限都要跟著改，最後測試 vMotion。"
order: 4
---

## 要解決的問題

整套 vSphere 環境要搬到新的網段。AD、兩台 ESXi、vCenter 和 iSCSI 儲存彼此都有關聯，只改其中一個，其他的就會找不到它。

## 順序

1. **AD 和 DNS**：每台機器先加新網卡。DNS 建好新的正反向區域，刪掉舊的。
2. **ESXi**：改兩台主機的網卡、IP、DNS 和主機名稱。
3. **iSCSI 儲存**：在新網段建立 target，再加上 40 GB 和 1 GB 兩個 LUN。
4. **vCenter**：改網路設定，確認用新的位址連得進去。
5. **登入和權限**：把 AD 加進身分識別來源，再把系統管理員權限交給 AD 帳號。
6. **重新加入主機**：從清冊移除舊名稱，用新的完整網域名稱加回來。移除只會拿掉管理項目，不會刪除 VM。

DNS 放在最前面，因為後面每一步都靠名稱找到對方。

## 改 vCenter 的網路

vCenter 裝在 Linux 裡，直接改網路設定檔：

```bash
vim /etc/systemd/network/10-eth0.network
systemctl restart systemd-networkd
```

## 怎麼確認搬好了

- 清冊裡顯示的是新名稱，VM 都正常。
- 虛擬交換機的網卡都在新網段。
- 儲存區掛得上來。
- 用 AD 帳號登入得了 vCenter。
- vMotion 能把 VM 從一台主機移到另一台。

## 容易卡住的地方

- vCenter 改完網路要等一陣子，十分鐘內都算正常，超過再重開。
- 加入 AD 一直卡住，重開 vCenter。
- iSCSI 一直顯示未使用，檢查網卡是不是還留在舊的網段。
