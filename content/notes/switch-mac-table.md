---
title: "Switch 怎麼知道要送去哪個孔"
topic: "網路"
summary: "先記住誰從哪個孔進來，再查表送出去。查不到，就每個孔都送。"
order: 3
video: "switch-mac-table"
---

## 三種設備的差別

| | Hub | Bridge | Switch |
| --- | --- | --- | --- |
| 在第幾層 | 第一層 | 第二層 | 第二層 |
| 怎麼送 | 複製到所有其他端口 | 把網路分段，減少碰撞 | 查 MAC table 再送 |
| 靠什麼處理 | 訊號直接複製 | CPU 和韌體 | CPU 和 ASIC |

Hub 是半雙工，不能同時收送。Switch 可以全雙工。

## Switch 做兩件事

1. **學習**：封包進來時，記下來源 MAC 和它從哪個端口進來。
2. **比對**：查 MAC table，決定從哪個端口送出去。

廣播，或是表裡查不到的目的地，就送到所有其他端口。紀錄 300 秒沒有更新就會消失。

```txt
S1#show mac-address-table
```

## MAC 位址長什麼樣子

一共 48 bits，寫成十六進位。前半是廠商向 IEEE 申請的代碼，後半是廠商自己編的流水號。

## 給 Switch 一個管理用的 IP

L2 Switch 的端口不能設 IP，要設在 VLAN 介面上。也要設 default gateway，不然跨網段連得進來，回應卻送不出去。

```txt
S1(config)#interface vlan 1
S1(config-if)#ip address 10.1.1.101 255.255.255.0
S1(config-if)#no shutdown
S1(config-if)#exit
S1(config)#ip default-gateway 10.1.1.254
```

設備對接的兩端，速度和雙工模式要一致，不然會出現雙工不匹配。
