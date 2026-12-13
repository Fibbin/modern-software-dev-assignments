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
