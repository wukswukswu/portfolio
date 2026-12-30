---
title: "一條線，怎麼走很多個 VLAN"
topic: "網路"
summary: "封包從 Trunk 出去時會多一張標籤，對面看標籤就知道它屬於哪個 VLAN。"
order: 5
---

## 為什麼要切 VLAN

一個 VLAN 就是一個廣播範圍，通常對應一個 IP 網段。切開之後，不同部門就算接在同一台交換器上，也不會聽到彼此的廣播。

## 三個步驟

**先建立 VLAN，再指派給 Access 端口。** Access 端口只屬於一個 VLAN，接電腦或伺服器。

```txt
S1(config)#vlan 12
S1(config-vlan)#name RD
S1(config-vlan)#exit
S1(config)#int range fa0/11-14
S1(config-if-range)#switchport mode access
S1(config-if-range)#switchport access vlan 12
S1(config-if-range)#do show vlan brief
```

**最後啟動 Trunk。** 只要一條線要走好幾個 VLAN，就用 Trunk，通常接在交換器之間。

```txt
S1(config)#int range fa0/23-24
S1(config-if-range)#switchport mode trunk
S1(config-if-range)#switchport trunk allowed vlan 12,13,99
S1(config-if-range)#switchport trunk native vlan 99
S1(config-if-range)#do show int trunk
```

## 標籤怎麼運作

1. 封包從 Access 端口進來時，通常沒有標籤。
2. 要從 Trunk 出去時，802.1Q 塞進 4 bytes 的標籤，寫明是哪個 VLAN。
3. 對面看標籤，交給對應的 VLAN。
4. 送到電腦之前，再把標籤拿掉。

多了這 4 bytes，訊框最大長度會從 1518 變成 1522 bytes。

## 兩邊的 native VLAN 要一樣

沒有標籤的封包會歸到 native VLAN。兩邊設得不一樣，封包就會跑到別的 VLAN 去，這是資安問題。

## 不同 VLAN 要互通

第二層不通，要到第三層才行。做法是在路由器的一個端口上切出子介面，一個子介面對應一個 VLAN，它的 IP 就是那個 VLAN 的 Gateway。

```txt
interface fa0/0
 no ip address
 no shutdown
interface fa0/0.2
 encapsulation dot1q 12
 ip address 10.1.12.30 255.255.255.240
interface fa0/0.3
 encapsulation dot1q 13
 ip address 10.1.13.30 255.255.255.248
```
