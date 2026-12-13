# 版本 ② — Bolt 初始 prompt（中文对照版）

> 这是 `prompt.md` 的中文翻译，方便阅读理解。**粘贴给 Bolt 的仍然用英文版**（英文 prompt 生成结果更稳定）。
> 两个文件内容要保持一致：改了一个，记得同步另一个。

---

## 目的
做一个单页 Notes 应用：新建、列表、原地编辑、删除笔记，带校验和持久化。
技术栈：React + TypeScript（Vite）前端，通过 `@supabase/supabase-js` 直接连接 **Supabase（Postgres）**。
**不要**用 Bolt 自带的数据库，**不要**写任何自定义后端服务器或 Edge Functions。
**没有登录 / 注册 / 身份验证**：所有访客看到并编辑同一份共享的笔记列表。

## 数据模型
在 Supabase migration 里按原样创建这张表（保留 CHECK 约束）：

```sql
create table notes (
  id         bigint generated always as identity primary key,
  title      text not null check (trim(title) <> ''),
  content    text not null check (trim(content) <> ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

另外加一个 trigger，让每次 UPDATE 时 `updated_at` 自动设为 `now()`。

## 页面（单页，从上到下）
1. 标题：**Modern Software Dev Starter**
2. 新建表单，一行：单行输入框 "Title"、单行输入框 "Content"、按钮 **Add**。
3. 表单正下方一行消息区（显示成功和错误消息，见用户流程）。
4. 笔记列表，新的在上（`created_at` 倒序）。每行以纯文本显示 `title: content`，后面是 **Edit** 和 **Delete** 按钮。不显示时间。
5. 空状态：没有笔记时，列表区域什么都不显示——没有提示文字，没有插图。
6. 编辑状态（某一行）：文字被替换成两个单行输入框，预先填好当前的 title 和 content，后面是 **Save** 和 **Cancel** 按钮。编辑期间隐藏 Edit 和 Delete 按钮。

## 用户流程
消息规则（所有流程通用）：成功消息 3 秒后消失；错误消息一直显示，直到被下一条消息替换。

**新建**
1. 点 Add（或按回车）时，前端校验：title 和 content 去掉首尾空格后都不能为空。不通过就显示错误，例如 "Title and content cannot be empty"（准确说出是哪个字段为空），并且不发请求。
2. 插入 `{ title: title.trim(), content: content.trim() }`。
3. 成功：清空两个输入框，显示 "Added"，重新加载列表。
4. 失败：输入框内容保持不变，显示 "Create failed: <错误信息>"。

**编辑**
1. 点 Edit → 这一行切换到编辑状态。
2. 点 Save → 和新建一样的前端校验；不通过就显示错误，停留在编辑状态。
3. 请求进行中禁用 Save 按钮。用去掉首尾空格后的值更新。
4. 成功：切回查看状态，显示更新后的笔记，显示 "Saved"。
5. 失败：停留在编辑状态，保留用户输入，重新启用 Save，显示 "Save failed: <错误信息>"。
6. 点 Cancel → 回到查看状态，显示原来的值，不发请求。

**删除（乐观更新）**
1. 点 Delete → 浏览器 `confirm("Delete this note?")`。取消则什么都不做。
2. 立刻从界面上移除这一行，并记住它的位置。
3. 发送删除请求。
4. 成功：显示 "Deleted"。
5. 失败：把这一行放回**原来的位置**，显示 "Delete failed: <错误信息>"。

## 约束
- 在 migration 里写 `grant select, insert, update, delete on notes to anon;`（这个项目不会自动给新表开放 API 权限）。
- 对 `notes` 开启 Row Level Security，并为 `anon` 角色创建允许对所有行 select、insert、update、delete 的 policy（本应用没有身份验证）。
- 前端只能使用 Supabase 的 **anon / publishable** key。绝不使用或引用 `service_role` / secret key。
- 从 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY` 读取地址和 key。把 `.env` 加进 `.gitignore`，并提供一个值为空的 `.env.example`。
- supabase-js 出错时不会抛异常：每次调用后都要检查返回的 `error`，有就当作失败处理。
- update 和 delete 后面接 `.select()`，返回结果为空（影响了 0 行）也当作失败。
- 保持简单：不要路由，不要状态管理库，不要 UI 组件库，不要额外功能（不要搜索、不要标签、不要深色模式切换）。

## 设计
朴素简洁：浅灰色页面背景，内容居中放在一张约 720px 宽的白色卡片里，系统字体，简单的带边框按钮。不要图标，不要动画。

## 完成标准
- 能新建、编辑、取消编辑、删除笔记，刷新页面后列表还在。
- 只含空格的 title 或 content 会被浏览器拒绝；如果绕过前端直接发送，也会被数据库拒绝。
- 删除失败时（比如断网），笔记回到原来的位置，并显示错误消息。
- `.env` 没有被提交；README 说明怎么设置这两个环境变量，以及如何运行 `npm install` 和 `npm run dev`。
