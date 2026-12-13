# Version 1 — FastAPI + SQLite + Vanilla JS
这是一个负责Notes 的增删改查和校验的应用。技术栈是FastAPI + SQLite + 原生 JS

## Prerequisites
Python 3.10 以上（在 3.14 上测试通过）

## Installation
所有命令都是 PowerShell。
打开 PowerShell, 在版本文件夹里建 venv
从仓库根目录开始。
没有输出就是成功，会出现 .venv 文件夹，提示符前出现 (.venv) 就是成功：

```powershell
cd week8\v1-fastapi-vanilla-sqlite
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```


安装requirements.txt：
```powershell
python -m pip install -r requirements.txt
```

## Running
新开一个 PowerShell 窗口时，要先 cd 到版本文件夹并重新激活 venv。！从仓库根目录开始！
```powershell
cd <path-to-repo>\week8\v1-fastapi-vanilla-sqlite
.\.venv\Scripts\Activate.ps1
```
怎么启动： 
```powershell
$env:PYTHONPATH="."; python -m uvicorn backend.app.main:app --reload
```
打开哪个网址：http://127.0.0.1:8000/
怎么跑测试：
```powershell
$env:PYTHONPATH="."; python -m pytest -q backend/tests 
```


## Configuration
有哪些环境变量：db.py 里的 DATABASE_PATH（默认是 ./data/app.db）

## Changes from Week 7
### Generated with Claude Code
和 week7 相比改了什么：
 AI 生成：【任务 1：删除】
后端：新增 DELETE /notes/{id}，成功返回 204，找不到返回 404
前端：每条 note 旁边加"删除"按钮；点击后先弹出"确定删除吗？"
确认后用乐观更新：先从界面上移除，请求失败则恢复这条，并提示错误；成功则提示"已删除"
【任务 2：编辑】
前端：每条 note 旁边加"编辑"按钮；点击后 在原地变成输入框
保存时调用已有的 PATCH /notes/{id} 接口
取消编辑时 输入框消失恢复原有内容
【任务 3：校验】
后端：title 和 content 去掉首尾空格后不能为空，违反时返回 422
前端：提交前检查 title 和 content 去掉首尾空格后是否为空，为空则不发请求，并显示错误提示。
新建和编辑 都要校验。

### Manual fixes
手动：requirements.txt 以让使用者具备基础的运行条件。
conftest 修复，加了engine.dispose()   # 关闭连接池里所有连接，释放文件。防止"ERROR at teardown"，意思是测试跑完以后、清理临时数据库文件的时候出了错，不是测试失败。

## Known Issues
| 现象 | 原因 | 解决 |
|---|---|---|
| `pip.exe` 被阻止 | Windows 智能应用控制拦截未签名的 venv 启动程序 | 一律用 `python -m pip` / `python -m uvicorn` / `python -m pytest` |
| DLL load failed while importing _xxx_cy| SQLAlchemy 的 Cython `.pyd` 未签名 | `$env:DISABLE_SQLALCHEMY_CEXT="1"` 后 `--no-binary sqlalchemy` 重装纯 Python 版 |
| 31 条 warnings | week7 代码比库版本旧（Pydantic `class Config`、FastAPI `on_event`） | 不影响功能，记入已知问题 |

激活时可能报"禁止运行脚本"，解决命令是：
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
如果启动时出现 DLL load failed ... _immutabledict_cy, 安装成纯 Python 版的 SQLAlchemy
！先按Ctrl+C停止当前运行！
```powershell
$env:DISABLE_SQLALCHEMY_CEXT="1"
python -m pip install --force-reinstall --no-deps --no-binary sqlalchemy sqlalchemy
```

注意：**不要关闭智能应用控制**，关掉就再也打不开了（除非重装系统）。
