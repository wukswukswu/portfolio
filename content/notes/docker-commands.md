---
title: "容器為什麼開得這麼快"
topic: "容器與 K8s"
summary: "因為它共用主機的核心。另外，容器之間要用名稱連，不要用 IP。"
order: 17
---

## 為什麼容器這麼快

容器共用主機的核心，不用再開一整套作業系統，所以映像檔小，啟動也快。

## 常用指令

| 想做什麼 | 指令 |
| --- | --- |
| 下載映像檔 | `docker pull nginx` |
| 看執行中的容器 | `docker ps` |
| 連停掉的也看 | `docker ps -a` |
| 開一個容器 | `docker run -d --name web -p 8080:80 nginx` |
| 進到容器裡 | `docker exec -it web bash` |
| 停止、啟動 | `docker stop web`、`docker start web` |
| 刪除映像檔 | `docker rmi nginx` |

`-p 8080:80` 左邊是主機的 port，右邊是容器的 port。

練習完要全部清掉，可以用下面這行。它會刪掉所有容器，包含正在執行的，不要在正式環境用。

```bash
docker rm -f $(docker ps -aq)
```

## 容器之間不要用 IP 連

容器重建之後，IP 可能會變。用名稱連，才不會某天突然斷掉。

## 映像檔放在哪裡

Docker Hub 是預設的倉庫。映像檔用標籤分版本，例如 `v1.0.0`，出問題時才退得回去。
