---
title: "找不到 Pod，先想 namespace"
topic: "容器與 K8s"
summary: "kubectl 預設只看目前的 namespace。加上 -A，才會列出全部。"
order: 25
---

kubectl 是跟 API Server 溝通的工具，查詢和操作都靠它。

| 想做什麼 | 指令 |
| --- | --- |
| 看所有節點 | `kubectl get nodes` |
| 看 Pod | `kubectl get pods` |
| 看 Pod 在哪個節點 | `kubectl get pods -o wide` |
| 看所有 namespace | `kubectl get pods -A` |
| 看核心元件 | `kubectl -n kube-system get pods` |
| 看詳細資訊 | `kubectl describe pod nginx` |
| 進到容器裡 | `kubectl exec -it nginx -- bash` |
| 新增 namespace | `kubectl create namespace development` |

## 找不到 Pod，先想 namespace

不加 `-A`，只會看到目前的 namespace，通常是 default。東西明明在，卻列不出來，多半是這個原因。

常常在同一個 namespace 工作，可以把它設成預設：

```bash
kubectl config set-context --current --namespace=development
```

## 自動補全

```bash
source <(kubectl completion bash)
```

之後按 Tab 就會補上指令和名稱，比較不會打錯。
