---
title: "Image 到底是誰下載的"
topic: "容器與 K8s"
summary: "是節點上的 Container Runtime，不是 API Server。"
order: 24
---

## 從一行指令到容器跑起來

1. 用 `kubectl apply` 把 YAML 交給 API Server。
2. K8s 決定這個 Pod 要放在哪個 Worker。
3. 那台 Worker 上的 kubelet 讀到映像檔名稱。
4. kubelet 請 Container Runtime 準備映像檔，例如 containerd。
5. 本機沒有的話，containerd 就去 Registry 下載。
6. 用映像檔建立容器，啟動。

## 知道這個有什麼用

映像檔下載失敗時，要看的是那台 Worker 連不連得到 Registry，而不是自己的電腦，也不是 API Server。

先找出 Pod 在哪個節點，再看詳細資訊：

```bash
kubectl get pods -o wide
kubectl describe pod nginx
```
