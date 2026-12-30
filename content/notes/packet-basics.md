---
title: "一個封包，被包了好幾層"
topic: "網路"
summary: "從打開一個網頁開始，看封包怎麼包、怎麼送。最後照同樣的順序，查網路為什麼不通。"
order: 1
---

剛開始學網路時，我在筆記裡留了兩個問題：「IP 和 port 到底在哪？」還有「為什麼 ping 同一個網路裡的人會失敗？」這篇跟著一個封包走一趟，把這兩題回答完。

## IP 和 port 到底在哪

在標頭裡。資料送出去之前，會從上往下一層一層包起來，每一層都在前面加上自己的標頭。

<figure class="map"><svg viewBox="0 0 380 298" role="img" aria-label="資料依序包上 TCP、IP、乙太網路標頭。封包最大 1500 Bytes。"><rect x="220" y="8" width="152" height="52" fill="var(--h1)" stroke="var(--green)"/><text x="296" y="39" text-anchor="middle" style="font-size:13px">網頁內容</text><text x="8" y="39" style="font-size:14px">資料</text><rect x="146" y="72" width="70" height="52" fill="var(--h1)" stroke="var(--green)"/><text x="181" y="103" text-anchor="middle" style="font-size:13px">TCP</text><rect x="220" y="72" width="152" height="52" fill="var(--bg)" stroke="var(--green)"/><text x="296" y="103" text-anchor="middle" style="font-size:13px">網頁內容</text><text x="8" y="103" style="font-size:14px">區段</text><rect x="72" y="136" width="70" height="52" fill="var(--h1)" stroke="var(--green)"/><text x="107" y="167" text-anchor="middle" style="font-size:13px">IP</text><rect x="146" y="136" width="70" height="52" fill="var(--bg)" stroke="var(--green)"/><text x="181" y="167" text-anchor="middle" style="font-size:13px">TCP</text><rect x="220" y="136" width="152" height="52" fill="var(--bg)" stroke="var(--green)"/><text x="296" y="167" text-anchor="middle" style="font-size:13px">網頁內容</text><text x="8" y="167" style="font-size:14px">封包</text><rect x="8" y="200" width="60" height="52" fill="var(--h1)" stroke="var(--green)"/><text x="38" y="231" text-anchor="middle" style="font-size:13px">乙太網路</text><rect x="72" y="200" width="70" height="52" fill="var(--bg)" stroke="var(--green)"/><text x="107" y="231" text-anchor="middle" style="font-size:13px">IP</text><rect x="146" y="200" width="70" height="52" fill="var(--bg)" stroke="var(--green)"/><text x="181" y="231" text-anchor="middle" style="font-size:13px">TCP</text><rect x="220" y="200" width="152" height="52" fill="var(--bg)" stroke="var(--green)"/><text x="296" y="231" text-anchor="middle" style="font-size:13px">網頁內容</text><path d="M72 262v8h300v-8" fill="none" stroke="var(--soft)"/><text x="222" y="288" text-anchor="middle" style="font-size:13px">封包最大 1500 Bytes，這就是 MTU</text></svg><figcaption>由上往下，每一層都在前面多包一個標頭，深色是新加上去的。</figcaption></figure>

每一層只看自己的標頭，也只解決一個問題：

| 單位 | 在哪一層 | 標頭裡的重點 | 解決什麼問題 |
| --- | --- | --- | --- |
| 資料 data | 應用層 | 網址、要哪一頁 | 我要什麼 |
| 區段 segment | 傳輸層，TCP | 來源和目的 port | 交給哪個程式 |
| 封包 packet | 網路層，IP | 來源和目的 IP | 最後要送到哪台機器 |
| 訊框 frame | 資料連結層，乙太網路 | 來源和目的 MAC | 下一步先交給誰 |
| 位元 bit | 實體層 | 沒有標頭 | 變成線路上的訊號 |

所以 port 在 TCP 標頭裡，IP 在 IP 標頭裡。交換器看 MAC 就能轉送，路由器要拆到 IP 才知道往哪走。

收到的那一邊反過來拆：網卡看 MAC、系統看 IP，最後用 port 決定交給哪個程式。

## 打開一個網頁，會發生什麼事

假設電腦是 `192.168.0.27`，遮罩 `255.255.255.0`，閘道是 `192.168.0.1`，網站在 `203.0.113.10`。

### 1. 先把網址換成 IP

封包的標頭只能放 IP，不能放網址，所以要先問 DNS。

### 2. 判斷對方在不在同一個網段

電腦用自己的遮罩去比。`255.255.255.0` 表示前三段一樣，才算同一個網段：

| 要送去 | 前三段 | 判斷 | 訊框交給誰 |
| --- | --- | --- | --- |
| `192.168.0.50` | 一樣 | 同一個網段 | 直接交給對方 |
| `203.0.113.10` | 不一樣 | 在外面 | 交給閘道 |

這一步決定了訊框要寫誰的 MAC。還不知道對方的 MAC，就先用 ARP 問，過程寫在[還沒有 IP 的電腦，怎麼開口](../broadcast-arp-dhcp/)。

### 3. 一站一站送過去

| 走到哪裡 | 來源 IP | 目的 IP | 來源 MAC | 目的 MAC |
| --- | --- | --- | --- | --- |
| 電腦到閘道 | 192.168.0.27 | 203.0.113.10 | 電腦 | 閘道 |
| 閘道到下一台路由器 | 閘道的公有 IP | 203.0.113.10 | 閘道 | 下一台路由器 |
| 最後一台路由器到網站 | 閘道的公有 IP | 203.0.113.10 | 最後一台路由器 | 網站 |

- **目的 IP 從頭到尾都一樣**，它寫的是終點。
- **MAC 每過一台路由器就換一組**，它寫的只是下一站。
- 來源 IP 在閘道換過一次，因為私有 IP 出不了內網。這就是 [NAT](../nat-types/)。

### 4. 先打招呼，再傳資料

IP 通了，TCP 還要先確認兩邊都收得到，也都送得到：

| 次序 | 誰送 | 內容 | 意思 |
| --- | --- | --- | --- |
| 1 | 電腦 | SYN | 我想連線 |
| 2 | 網站 | SYN + ACK | 收到，我也準備好了 |
| 3 | 電腦 | ACK | 收到，開始吧 |

三步都完成，才開始傳網頁的內容。

## TCP 和 UDP 怎麼選

| | TCP | UDP |
| --- | --- | --- |
| 傳之前 | 先打招呼 | 直接送 |
| 掉了怎麼辦 | 重傳 | 不補 |
| 特點 | 可靠 | 快 |
| 常見用途 | 網頁、SSH | DHCP、語音通話 |

差別在於「晚到還有沒有用」。檔案少一塊就壞了，值得等它重傳。語音晚一秒才補到，已經沒有意義，不如跳過。

## 為什麼要限制大小

乙太網路的 MTU 是 1500 Bytes，指的是整個封包，IP 和 TCP 標頭也算在裡面。資料比較大，就要切成很多個封包送。

家用寬頻常用 PPPoE 撥號，要多放 8 Bytes 的標頭，所以上限變成 1500 - 8 = 1492 Bytes。

## 看到這幾種 IP，先有個底

| IP | 是什麼 | 看到時怎麼想 |
| --- | --- | --- |
| `127.0.0.1` | 自己 | 只能自己跟自己溝通，不能用來上網 |
| `169.254.x.x` | 沒人分配，自己給自己的 | 網卡有開，但沒拿到 IP，先查 DHCP |
| `10.x.x.x`、`172.16` 到 `172.31`、`192.168.x.x` | 私有 IP | 只在內網有效，不同內網可以重複 |

## 網路不通，照順序查

順序跟封包走的路一樣，從最近的地方往外查。前一步過了，再查下一步：

| 步驟 | 指令 | 不正常時，先查哪裡 |
| --- | --- | --- |
| 1. 有沒有拿到 IP | `ipconfig /all` | 網路線、Wi-Fi、DHCP |
| 2. 到不到得了閘道 | `ping 192.168.0.1` | VLAN、IP 和遮罩有沒有設錯 |
| 3. 出不出得去 | `ping 8.8.8.8` | 閘道的路由、NAT、對外線路 |
| 4. 查不查得到名字 | `ping example.com`，看有沒有顯示 IP | DNS 設定 |

第 3 步會通、第 4 步不通，就是「網路其實有通，只是查不到名字」。使用者看到的都是網頁打不開，原因卻完全不同。

四步都正常，網頁還是打不開，問題就比較可能在防火牆，或是對方的服務沒有開。

## 為什麼 ping 同一個網路裡的人會失敗

ping 失敗，不代表網路不通。Windows 的防火牆可能會擋掉別人的 ping，所以對方明明在線上，也不會回應。

這時候改 ping 閘道，看問題在自己這邊還是對方那邊：

- **閘道也不通**：問題在自己這邊，從上面的第 1 步開始查。
- **閘道會通**：自己這邊正常。先看對方有沒有開機、IP 有沒有打錯，再查對方的防火牆。

## 容易搞混的單位

檔案大小用 Byte，網速用 bit，1 Byte 等於 8 bits。所以 100 Mbps 的網路，一秒最多傳 100 ÷ 8 = 12.5 MB。看到下載速度只有網速的八分之一，不是網路變慢，是單位不一樣。
