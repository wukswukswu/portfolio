---
title: "每天都會打的 Linux 指令"
topic: "Linux"
summary: "檔案、服務、開關機，還有登出之後讓工作繼續跑的方法。"
order: 11
---

## 檔案和目錄

| 指令 | 用途 |
| --- | --- |
| `pwd` | 我現在在哪裡 |
| `ls -la` | 列出檔案，包含隱藏檔 |
| `cd` | 換目錄 |
| `touch` | 建立空檔案，或更新時間 |
| `mkdir` | 建立目錄 |
| `cp` | 複製 |
| `mv` | 搬移，也用來改名 |
| `rm` | 刪除檔案 |
| `rmdir` | 刪除目錄，只能刪空的 |

`rm -rf` 會連目錄一起刪，而且不會問，按下去之前先用 `pwd` 看一次自己在哪裡。

## 忘記怎麼用的時候

`指令 --help`、`man 指令`、`info 指令`，三種都可以查。

## 服務和程序

```bash
systemctl restart sshd
ps aux | grep nginx
service nginx reload
```

`reload` 是重新讀設定，`restart` 是整個停掉再開。

## 終端機和開關機

| 想做什麼 | 怎麼做 |
| --- | --- |
| 切換 tty | `Alt + F1` 到 `F6`，或 `chvt 4` |
| 登出 | `exit`、`logout` 或 `Ctrl + D` |
| 關機 | `poweroff` |
| 重開機 | `reboot` |

## 登出後還要繼續跑

- `nohup 指令 &` 會讓它在背景繼續執行。
- `tmux` 可以開好幾個視窗，離開後再用 `tmux attach` 接回來。
