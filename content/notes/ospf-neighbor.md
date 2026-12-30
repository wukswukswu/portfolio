---
title: "OSPF 鄰居為什麼建不起來"
topic: "網路"
summary: "Area ID、Hello、Dead 時間和認證密碼要一樣，Router ID 和 IP 則不能重複。"
order: 7
---

## 先當鄰居，再交換資訊

1. 互送 Hello 封包，建立鄰居關係。
2. 交換 LSA，拼出整個網路的樣子。
3. 用 SPF 演算法，以自己為起點算出一棵樹。
4. 把最佳路徑寫進路由表。

第一步沒過，後面都不會發生。所以路由學不到的時候，先看鄰居。

| 要一樣 | 不能一樣 |
| --- | --- |
| Area ID | Router ID |
| Hello 時間 | 介面的 IP |
| Dead 時間 | |
| 認證密碼 | |

## 檢查的順序

| 想確認什麼 | 指令 |
| --- | --- |
| 端口有沒有啟動 OSPF | `show ip ospf int brief` |
| 鄰居有沒有建立 | `show ip ospf neighbor` |
| 路由有沒有學到 | `show ip route` |
| Hello 和 Dead 時間 | `show ip ospf int s 0/0/0` |
| Router ID | `show ip protocol` |

## 故意弄壞一次

把 R2 一邊的時間改掉，鄰居關係應該會斷。再把 R1 改成一樣的，就會恢復。

```txt
R2(config)#int s 0/0/0
R2(config-if)#ip ospf hello-interval 1
R2(config-if)#ip ospf dead-interval 4
R2(config-if)#do show ip ospf neighbor
```

## network 指令的三種寫法

`network` 是用來選出要啟動 OSPF 的端口。萬用遮罩裡，0 是要比對，1 是不管。

假設端口的 IP 是 10.64.0.65/24：

```txt
network 10.0.0.0 0.255.255.255 area 0
network 10.64.0.0 0.0.0.255 area 0
network 10.64.0.65 0.0.0.0 area 0
```

範圍從大到小。最後一種直接指定單一 IP，最不容易選錯。

## Area 和 Router ID

- Area 0 是骨幹，其他 Area 都要透過 ABR 接上它。
- Router ID 優先用 loopback，沒有才用實體端口，都是取最大的 IP。
- Router ID 在 OSPF 啟動的那一刻就決定了，之後才加 loopback 不會馬上改變。
