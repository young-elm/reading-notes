# 读书笔记系统

阿里云「云工开物」实验《AI编程：快速打造专属读书笔记系统》的成品。

## 预览

![笔记列表](docs/screen-list.png)

![行内编辑](docs/screen-edit.png)


## 文件

| 文件 | 作用 |
|---|---|
| `index.html` | 整个应用（HTML + CSS + JS 单文件），数据存浏览器 localStorage |
| `server.js` | 零依赖 Node 静态服务器，默认监听 80 端口 |

## 本地跑

```bash
cd notes
node server.js          # 80 端口，Linux/macOS 需 sudo 或改端口
PORT=8080 node server.js   # 换端口
```

Windows PowerShell：

```powershell
$env:PORT=8080; node server.js
```

然后浏览器打开 http://127.0.0.1:8080 。也可以直接双击 `index.html`，不需要服务器。

## 部署到 ECS（本次实际用法）

```bash
# 1. 装环境（Alibaba Cloud Linux / CentOS 系）
dnf install -y nodejs

# 2. 上传
scp -r notes root@<公网IP>:/root/

# 3. 起服务（nohup 挂后台，断开 SSH 不死）
ssh root@<公网IP>
cd /root/notes && nohup node server.js > server.log 2>&1 &
```

浏览器访问 `http://<公网IP>/`。

## 坑

- 手册写的是 `https://公网IP:80`，实际是 HTTP，用 `http://` 才通。
- Alibaba Cloud Linux 4 默认安全组已放行 80，手册里「快速添加 HTTP 规则」这步可跳过；换别的镜像/安全组时要补。
- Node 24 的进程名显示为 `MainThread`，别用 `pkill -x node` 杀，按端口找 pid。
- 重启服务：`ss -lntp | grep ':80 '` 拿到 pid → `kill <pid>` → 重新 `nohup node server.js &`。
