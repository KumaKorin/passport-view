# MIAOMC Passport View

MIAOMC Passport View 是 MIAOMC Passport 统一身份认证平台的 **Web 前端应用**，基于 React 19 + TypeScript + Vite 7 构建，包含**用户主站 / 账号控制台**与**独立打包的管理后台（`/admin`）**两套 SPA 产物。

---

## 核心功能

- **主站与身份认证**：品牌落地页（动态读取后端站点配置与 Markdown 全站公告）、登录、注册、找回密码、以及与后端 PassportGuard 联动的 **PoW 人机质询（HTTP 999）** 自动拦截与重放。
- **Minecraft 游戏端认证（Verifier）**：支持游戏内快捷免密登录、已有账号绑定玩家身份、以及新账号注册并绑定流程。
- **用户控制台（Dashboard）**：
  - **概览**：账号状态展示、近期登录活动卡片与可筛选分页的历史活动弹窗。
  - **玩家身份（Profile）**：多 Minecraft Profile 绑定、主身份切换与头像展示。
  - **已授权应用**：查看与撤销已授权的第三方应用访问权限。
  - **开放平台**：创建与管理第三方 OAuth 应用、回调地址与权限范围（Scope）。
  - **账号设置**：修改密码、更换邮箱、Non-Primary 会话主密码提权验证。
- **第三方应用授权确认**：OAuth 风格的授权确认页，清晰区分基础与敏感 Scope。
- **独立管理后台（`/admin`）**：独立入口构建、代码与主站物理分离；提供站点概览（含后端构建信息与 API 契约版本校验）、用户与身份管理、开放平台管理、审计日志与风控、以及站点动态配置管理（支持 Markdown 公告编辑与预览）。

---

## 技术栈

| 分类       | 技术选型                                     |
| ---------- | -------------------------------------------- |
| 框架与语言 | React 19 + TypeScript 5                      |
| 构建工具   | Vite 7（`@vitejs/plugin-react-swc`）         |
| 路由       | React Router 7                               |
| 样式与动效 | Emotion（`@emotion/styled`）+ Framer Motion  |
| 网络与校验 | Axios + Zod 4                                |
| 代码规范   | ESLint 10 + Prettier 3                       |

---

## 目录结构

```text
src/
├── pages/        # 主站、认证、控制台、Verifier、PoW 质询页面
├── features/     # 各业务域交互逻辑与 API Hooks
├── widgets/      # 组合业务组件（导航栏、活动卡片/弹窗、落地页 Hero 等）
├── layouts/      # 主站与控制台页面布局
├── routes/       # 主站路由表与路由守卫
├── admin/        # 独立管理后台（独立入口 admin.html，构建至 dist/admin/）
└── shared/       # Axios 请求封装、Zod 响应契约、SiteConfigContext、通用 UI 与工具函数
```

---

## 快速开始（本地开发）

### 1. 环境准备

- **Node.js** `>= 22`（推荐 24+）与 **pnpm**（或 **Bun**）
- 已在本地启动 [passport-server](https://github.com/MIAOMC-Server/passport-server)（默认监听 `http://localhost:3005`）

### 2. 安装依赖与配置环境变量

```bash
pnpm install
cp .env.example .env
```

按需编辑 `.env`：

| 变量名                    | 说明                                                                 | 默认值 / 推荐值                             |
| ------------------------- | -------------------------------------------------------------------- | ------------------------------------------- |
| `VITE_API_ENDPOINT`       | 后端 API 根地址；走 Vite 代理或与后端一体托管时推荐填 `/api/v1`      | `https://passport.miaomc.cn/api/v1`         |
| `VITE_MCAVATAR_URL`       | Minecraft 玩家头像模板（`{uuid}` 会自动替换为玩家 UUID）             | `https://api.miaomc.cn/mcavatar/mchead?...` |
| `VITE_DEFAULT_AVATAR_URL` | 头像加载失败或无主身份时的兜底默认头像 URL                           | 内置默认头像                                |
| `VITE_ADMIN_BASE`         | 管理后台构建基础路径（可选）                                         | `/admin/`                                   |
| `VITE_MAIN_LOGIN_URL`     | 管理后台未登录时回跳主站登录页的路径（可选）                         | `/login`                                    |
| `VITE_MAIN_DASHBOARD_URL` | 管理后台返回主站用户控制台的路径（可选）                             | `/dashboard`                                |

### 3. 启动开发服务器

```bash
# 启动主站开发服务（默认 http://localhost:30659，/api 自动代理到 localhost:3005）
pnpm dev

# 如需同时调试独立管理后台（默认 http://localhost:30660）
pnpm dev:admin
```

---

## 构建与部署

执行全量构建会先后完成 TypeScript 类型检查、主站构建与独立后台构建：

```bash
pnpm build
```

构建产物结构如下：

```text
dist/
├── index.html          # 用户主站入口
├── assets/             # 主站静态资源
└── admin/
    ├── index.html      # 管理后台入口（由 admin.html 重命名生成）
    └── assets/         # 管理后台独立静态资源
```

### 方式一：交由 `passport-server` 一体托管（推荐）

1. 在 `.env` 中设置 `VITE_API_ENDPOINT=/api/v1`，执行 `pnpm build`。
2. 将 `dist/` 目录内的全部内容复制到 `passport-server` 运行目录下的 `assets/view/`：

```text
passport/
├── passport            # passport-server 可执行文件
├── .env
├── keys/
└── assets/view/        # 放入本项目的 dist/* 内容
    ├── index.html
    └── admin/index.html
```

后端启动时会自动检测并托管主站与管理后台，同时在服务端对 `/admin/*` 与后台静态资源执行 `staff` / `owner` 角色鉴权隔离。

### 方式二：独立静态托管（Nginx / Caddy 等）

将 `dist/` 部署至 Web 服务器根目录，并配置：
- `/api/*` 反向代理至 `passport-server`；
- `/admin` 及 `/admin/*`（非静态资源）SPA 回落到 `/admin/index.html`；
- 其余路径 SPA 回落到 `/index.html`。

---

## 常用脚本

| 命令                 | 说明                                                 |
| -------------------- | ---------------------------------------------------- |
| `pnpm dev`           | 启动用户主站开发服务器（端口 `30659`）               |
| `pnpm dev:admin`     | 启动管理后台开发服务器（端口 `30660`）               |
| `pnpm build`         | 执行 `tsc -b` 并同时构建主站（`dist/`）与后台（`dist/admin/`） |
| `pnpm build:main`    | 仅构建用户主站                                       |
| `pnpm build:admin`   | 仅构建独立管理后台                                   |
| `pnpm preview`       | 本地预览主站与 `/admin` 整合构建产物                 |
| `pnpm preview:admin` | 本地单独预览管理后台构建产物（端口 `30661`）         |
| `pnpm lint`          | 运行 ESLint 代码检查                                 |

---

## 相关仓库

- **后端服务**：[MIAOMC-Server/passport-server](https://github.com/MIAOMC-Server/passport-server)（[接口与数据模型文档](https://github.com/MIAOMC-Server/passport-server/blob/main/docs/API_SUMMARY.md)）
- **Node.js 接入 SDK**：[MIAOMC-Server/passport-node-sdk](https://github.com/MIAOMC-Server/passport-node-sdk)
