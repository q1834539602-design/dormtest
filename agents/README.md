Agents 目录说明

- 该目录用于存放本工作区的本地智能体定义（*.agent.md）。
- 文件须包含 YAML frontmatter，且建议包含字段：`name`, `type`, `active`, `language`, `description`。

使用方式

- 将所需 agent 文件放入此目录；修改 `agents.json` 可控制 agent 的激活状态。
- 若需要 Copilot Chat 或其他扩展识别本地 agent，请重载 VS Code 窗口。

示例：
- 前端 agent 文件：前端UI设计开发工程師.agent.md

