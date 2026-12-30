---
title: "為什麼重開機後，網路設定不見了"
topic: "Linux"
summary: "用 ip 指令改的只是暫時的。要留下來，就寫進 netplan 的設定檔。"
order: 11
---

## 暫時的

這些指令馬上生效，但重開機就沒了，適合拿來測試。

```bash
ip address add 192.168.107.100/24 dev ens33
ip link set ens33 up
```

舊一點的寫法是 `ifconfig` 和 `route`，效果一樣，也一樣不會留下來。

## 永久的

Ubuntu 寫在 `/etc/netplan/` 底下的 YAML 檔。

固定 IP：

```yaml
network:
  version: 2
  ethernets:
    ens33:
      dhcp4: no
      addresses:
        - 192.168.107.100/24
      routes:
        - to: default
          via: 192.168.107.2
      nameservers:
        addresses:
          - 8.8.8.8
          - 168.95.1.1
```

讓 DHCP 發 IP，就把 `dhcp4` 改成 `yes`，下面的都不用寫。

改完要套用：

```bash
netplan apply
```

RHEL 系列的設定檔放在別的地方，舊版在 `/etc/sysconfig/network-scripts/`。

## 改完怎麼確認

| 想看什麼 | 指令 |
| --- | --- |
| IP | `ip a s` |
| 網卡和 MAC | `ip -br link` |
| 路由和 Gateway | `ip route show` |
| DNS | `resolvectl status` |
| 走到哪裡斷掉 | `tracepath -n 目的地` |
