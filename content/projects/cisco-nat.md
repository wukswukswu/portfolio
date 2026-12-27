---
title: "讓總公司連得出去，外面連得進來"
kind: "Cisco Packet Tracer 實作"
summary: "兩個 VLAN 要上網，DMZ 的伺服器要對外服務。在同一台 Cisco 路由器上設定三種 NAT，並逐項測試。"
order: 3
diagram: "nat"
---

## 要解決的問題

總公司有兩個 VLAN 要上網，DMZ 裡有一台伺服器要讓外部連進來。私有 IP 在外部網路行不通，所以由 R1 負責轉換。

## 怎麼做

| 需求 | 做法 | 轉換後 |
| --- | --- | --- |
| VLAN 12 上網 | PAT，大家共用一個 IP | 193.16.1.254 |
| VLAN 13 上網 | Dynamic NAT，從位址池拿 | 171.69.233.210 到 222 |
| DMZ 對外服務 | Static NAT，固定一對一 | 171.69.233.209 |

```txt
access-list 10 permit 10.1.12.16 0.0.0.15
ip nat inside source list 10 interface serial 0/1/1 overload

access-list 20 permit 10.1.13.24 0.0.0.7
ip nat pool natpool 171.69.233.210 171.69.233.222 netmask 255.255.255.240
ip nat inside source list 20 pool natpool

ip nat inside source static 172.16.100.102 171.69.233.209
```

## 怎麼確認它會通

兩個 VLAN 都 ping 得到外面的 200.200.200.200，外部使用者也 ping 得到 171.69.233.209。R1 的轉換表裡，三種紀錄同時都在，最後一行的 Static NAT 不用先有流量就存在。

![R1 的 NAT 轉換表，有 PAT、Dynamic NAT 與 Static NAT 三種紀錄](../../images/nat-table.png)

## 卡在哪裡

Dynamic NAT 用的公有 IP，外面的路由器原本不知道該往哪裡送，封包會有去無回。補上一筆回程路由就通了。

```txt
ip route 171.69.233.208 255.255.255.240 193.16.1.254
```

另外，R1 有兩筆預設路由把 193.16 打成 192.16，用 `no ip route` 清掉。
