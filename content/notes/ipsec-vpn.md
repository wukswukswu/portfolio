---
title: "兩間辦公室，中間挖一條隧道"
topic: "網路"
summary: "IPsec 分兩次談。第一次確認對方是誰，第二次才談怎麼保護資料。"
order: 10
---

兩間辦公室都用私有 IP，中間隔著網際網路。IPsec VPN 會把封包加密，再用雙方的公有 IP 包起來送過去，兩邊就像接在同一個內網。

## 要談兩次

| 階段 | 在談什麼 | 用什麼看 |
| --- | --- | --- |
| Phase 1 | 對方是不是本人，之後用什麼方法交換鑰匙 | `show crypto isakmp sa` |
| Phase 2 | 真正的資料要怎麼加密、怎麼檢查有沒有被改過 | `show crypto ipsec sa` |

Phase 1 要對得起來的有加密、雜湊、認證方式和 DH group。有一項不同，就談不成。

## 設定的順序

1. 用 ACL 寫清楚哪些流量要進隧道。
2. 設定 Phase 1 的規則，還有雙方共用的金鑰。
3. 設定 Phase 2 的加密組合，叫 transform set。
4. 用 crypto map 把上面三樣綁在一起。
5. 套用在對外的介面上。

```txt
crypto map 名稱 10 ipsec-isakmp
 match address 110
 set peer 對方的公有IP
 set transform-set 組合名稱
interface 對外介面
 crypto map 名稱
```

crypto map 不用寫 in 或 out。出去的封包會加密，進來的會解密，兩個方向都算在內。

## 最容易錯的地方

- **ACL 要像照鏡子**：這邊的來源，是對面的目的。
- **共用金鑰要完全一樣**，大小寫也算。
- **沒有流量就不會建立**：設定好先從一端的電腦 ping 另一端，再看狀態。
- **同一個介面有做 NAT 時**，要把走隧道的流量排除，不然來源 IP 被換掉，就對不上 ACL。

Phase 1 出現 `QM_IDLE`，Phase 2 的加密和解密封包數都有增加，才算真的通。

## 練習和正式環境不同

課堂練習用過 3DES、MD5 和 DH group 2，這些現在都太弱了。正式環境應該選 AES、SHA-256 以上，和 group 14 以上，設備支援的話就用 IKEv2。
