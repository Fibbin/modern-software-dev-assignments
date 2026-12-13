# Week 8 Write-up
Tip: To preview this markdown file
- On Mac, press `Command (⌘) + Shift + V`
- On Windows/Linux, press `Ctrl + Shift + V`

## Instructions

Fill out all of the `TODO`s in this file.

## Submission Details

Name: **TODO** \
SUNet ID: **TODO** \
Citations: **TODO**

This assignment took me about **TODO** hours to do. 


## App Concept 
```
一个简单的笔记（Notes）管理应用，三个版本功能相同：
- 新建笔记：每条笔记有标题（title）和内容（content）
- 查看笔记列表
- 编辑笔记：在原地修改标题和内容，可以保存或取消
- 删除笔记：删除前弹出确认；删除失败时恢复该条并提示错误
- 校验：标题和内容去掉首尾空格后不能为空，前端提交前检查，后端也会拒绝（422）
- 数据持久化：重启服务后数据仍然保留
```


## Version #1 Description
```
APP DETAILS:
===============
Folder name: v1-fastapi-vanilla-sqlite
AI app generation platform: Claude Code（在 week7 应用的基础上补齐功能）
Tech Stack: 后端 Python + FastAPI；前端原生 HTML / CSS / JavaScript（无框架、无构建工具）
Persistence: SQLite（文件 data/app.db，路径可用环境变量 DATABASE_PATH 修改）
Frameworks/Libraries Used: FastAPI, Uvicorn, SQLAlchemy, Pydantic, python-dotenv；测试用 pytest + httpx
(Optional but recommended) Screenshots of core flows: TODO

说明：页面上的 Action Items 和 extract 功能沿用自 week7，不属于本应用的核心功能。

REFLECTIONS:
===============
a. Issues encountered per stack and how you resolved them:
- week7 的应用只有 Notes 的新建和列表：后端有 PATCH 但没有 DELETE，前端没有编辑和删除，
  标题允许空字符串。→ 用 Claude Code 补齐 DELETE 接口、编辑/删除界面和前后端校验。
- Windows 智能应用控制拦截 venv 里未签名的 pip.exe / uvicorn.exe。
  → 一律改用 python -m pip / python -m uvicorn / python -m pytest。
- SQLAlchemy 的 Cython 编译文件（.pyd）同样被拦截，启动时报 DLL load failed。
  → 设置 DISABLE_SQLALCHEMY_CEXT=1 并用 --no-binary 重装纯 Python 版。
  照着 README 从零重建 venv 时发现：每次新建 venv 都会再次遇到，已写入 README。
- pytest 清理临时数据库时报 PermissionError（连接池占着文件，Windows 不允许删除）。
  → 在 conftest.py 中 os.unlink 前加 engine.dispose()。
- 依赖原本写在仓库根目录共用的 pyproject.toml（含 openai、ollama 等无关包）。
  → 为这个版本单独写 requirements.txt，保证各版本相互独立。
- week7 的 Makefile 命令是 Mac/Linux 写法，在 PowerShell 中不能用 → README 改为 PowerShell 写法。

b. Prompting (e.g. what required additional guidance; what worked poorly/wel):
- 第一版 prompt 只写了"删除"，漏掉编辑和校验，而且把"前端怎么更新列表"和"数据库"混在一起。
  最后改成固定结构：目的 / 每项任务（后端 + 前端）/ 边界情况 / 不要改动 / 完成标准。
- 需要明确写出的决定：删除用乐观更新还是重新拉列表、失败时是否回滚、确认弹窗、
  "只有空格算不算空"。不写的话，模型会用默认值替我做决定。
- "完成标准"（pytest 全部通过并补充测试）效果很好：Claude Code 自己补了 13 个测试。
- 效果超出预期：它避开了"204 没有 body 却调用 res.json()"的陷阱，
  还处理了"等待删除请求时，下一条也被删掉"的并发情况，这些 prompt 里都没写。
- 交给 AI 前先提交基线，之后 git diff 只显示 AI 的改动，审查容易得多。
- 体会：和 AI agent 协作不像和人聊天，更像和职责分明的同事合作——
  目的、决定、边界情况和最终审查由我负责，实现交给它；每次沟通都要尽量减少含糊。

c. Approximate time-to-first-run and time-to-feature metrics:
- time-to-first-run：约 30 分钟（拷贝 week7 → 第一次成功启动），大部分时间花在解决
  Windows 智能应用控制的拦截上。
- 写 prompt 并迭代：约 30 分钟；Claude Code 实现三项功能：约 5 分钟。
- 审查代码 + 手动测试 + 测试通过：约 30 分钟；README 编写与照做验证：约 1 小时。
```

## Version #2 Description
```
APP DETAILS:
===============
Folder name: v2-bolt-react-supabase
AI app generation platform: bolt.new（免费版；初始 prompt 见 prompt.md，中文对照 prompt_zh.md）
Tech Stack: 前端 React + TypeScript（Vite）；没有自写后端（BaaS），前端用 supabase-js 直连 Supabase
Persistence: Supabase（托管的 Postgres）；表结构、约束、RLS 都在 supabase/migrations/ 的 SQL 里
Frameworks/Libraries Used: React 18, Vite, @supabase/supabase-js, Tailwind CSS（Bolt 模板自带）
(Optional but recommended) Screenshots of core flows: TODO

说明：
- 没有登录，所有访客共享同一份笔记；数据库开了 RLS，对 anon 角色放行增删改查。
  这和 v1 一样开放（v1 任何人都能调 DELETE /notes/{id}），只是规则写在数据库里，以后加登录只需改 policy。
- 后端校验由数据库的 CHECK 约束完成（trim(title) <> ''），拒绝时返回的是约束错误，不是 v1 的 422。
- 和 v1 的小差异：按钮和提示文字是英文；一次只能编辑一行（v1 可以同时编辑多行）。

REFLECTIONS:
===============
a. Issues encountered per stack and how you resolved them:
- Bolt 默认给项目开了它自己的数据库（Bolt Cloud），尽管 prompt 写了"不要用 Bolt 自带的数据库"。
  → 不在 Bolt 里切换，而是导出代码，在自己的 Supabase 项目的 SQL Editor 里运行 migration，
  本地 .env 换成自己项目的 URL 和 anon key。代码一行没改就连上了——BaaS 的连接只取决于 .env。
- Supabase 的权限有两层：GRANT（anon 能不能碰这张表）和 RLS policy（能操作哪些行），两层都放行才行。
  新建项目时没勾"自动给新表开放 API 权限"，所以在 prompt 里要求 migration 显式写 grant。
- 仓库根目录的 .gitignore 有一条 Python 模板留下的 lib/，把 React 的 src/lib/supabase.ts 也忽略了，
  本地能跑，但提交后别人 clone 下来会缺文件。→ 在 v2 的 .gitignore 里加 !src/lib/ 重新包含。
  提交前检查 git status 列出的文件时才发现。
- Bolt 导出的 zip 多套了一层 project/ 文件夹 → 挪到版本文件夹下，与 v1 结构一致。
- 担心智能应用控制会拦 esbuild / rollup 的原生二进制，但这次 npm install 和 npm run dev 都正常。

b. Prompting (e.g. what required additional guidance; what worked poorly/wel):
- 免费版额度有限，所以 prompt 按"目的 / 数据模型 / 页面 / 用户流程 / 约束 / 设计 / 完成标准"
  一次写全，一轮就生成了能用的版本，没有再迭代。
- 数据模型直接贴 SQL 而不是用文字描述："不能为空"用文字可能被理解成 not null，
  SQL 的 check (trim(title) <> '') 只有一种理解。Bolt 原样保留了约束。
- 写"页面"时对照 v1 截图，发现 v1 页面上的 Search 和 Action Items 不属于 App Concept，
  没写进 prompt；否则 v2 会多出功能，三个版本就不一致了。
- 把上周学到的审查要点直接写成约束：supabase-js 出错不抛异常要检查 error；
  update/delete 后接 .select()，影响 0 行也算失败（被 RLS 拒绝时可能不报错）。生成的代码都照做了。
- "完成标准"里写了可验证的条件（断网删除要回到原位置、绕过前端的空格数据也被数据库拒绝），
  手动测试时直接照着测：DevTools 切 Offline 测回滚，SQL Editor 直接 insert 测 CHECK 约束。
- 做得不好的地方：明确写了的指令（不用 Bolt 数据库）仍然被平台默认流程盖过。
  教训：平台层面的默认设置，光靠 prompt 不一定管得住，要生成后检查。

c. Approximate time-to-first-run and time-to-feature metrics:
- 写 prompt：约 3 小时（大部分时间在学 SQL 约束、RLS、anon key 等概念）。
- Bolt 生成到 preview 能用：约 5 分钟（一轮生成，所有功能一次到位）。
- 导出 + 接自己的 Supabase + npm install 到本地第一次运行：约 15 分钟。
- 审查代码 + 10 项手动测试 + 提交：约 20 分钟。
（以上按文件时间戳和 git 提交时间推算。）
```

## Version #3 Description
```
APP DETAILS:
===============
Folder name: TODO
AI app generation platform: TODO
Tech Stack: TODO
Persistence: TODO
Frameworks/Libraries Used: TODO
(Optional but recommended) Screenshots of core flows: TODO

REFLECTIONS:
===============
a. Issues encountered per stack and how you resolved them: TODO

b. Prompting (e.g. what required additional guidance; what worked poorly/wel): TODO

c. Approximate time-to-first-run and time-to-feature metrics: TODO
```
