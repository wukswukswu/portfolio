---
title: "三種 NAT，各自用在哪"
topic: "網路"
summary: "使用者上網用 PAT，對外的伺服器用 Static NAT。Dynamic NAT 要先準備一池公有 IP。"
order: 9
---

## 為什麼需要 NAT

私有 IP 在外面的網路行不通，出去之前要換成公有 IP。

| 類型 | 怎麼對應 | 用在哪裡 |
| --- | --- | --- |
| Dynamic NAT | 多對多，從位址池裡拿 | 使用者上網 |
| PAT | 多對一，連 port 一起換 | 使用者上網，最實用 |
| Static NAT | 固定一對一 | 對外服務的伺服器 |

NAT 也有代價：會消耗路由器的 CPU，也會讓某些 VPN 比較難設定。

## 出去和回來

- 第一個封包從 inside 出去時，查不到紀錄，就建立一筆。
- 回來的封包到 outside，查得到就換回私有 IP，查不到就丟掉。

這也是為什麼 Dynamic NAT 和 PAT 只能由裡面先開始連線。

## Dynamic NAT

```txt
access-list 10 permit 192.168.1.0 0.0.0.255
ip nat pool NETName 172.19.233.209 172.19.233.222 netmask 255.255.255.240
ip nat inside source list 10 pool NETName
```

## PAT

不用位址池，直接用對外端口的 IP。後面的 `overload` 不能漏，有它才會連 port 一起換。

```txt
access-list 20 permit 192.168.3.0 0.0.0.255
access-list 20 permit 192.168.4.0 0.0.0.255
ip nat inside source list 20 int s 0 overload
```

## Static NAT

```txt
ip nat inside source static 私有IP 公有IP
```

三種都要先在端口上標好 `ip nat inside` 和 `ip nat outside`。

實際做一次的過程，寫在[讓總公司連得出去，外面連得進來](../../projects/cisco-nat/)。
