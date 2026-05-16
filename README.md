# NestJS 外部任务服务系统

本项目是一个 NestJS 应用程序，用于模拟异步外部服务请求系统。它允许客户端提交任务并查询任务状态。

## 前置条件

- Node.js (v14 或更高版本)
- npm

## 安装说明

1. 安装依赖：

```bash
npm install
```

## 运行应用

启动开发服务器：

```bash
npm run start
```

服务将在 `http://localhost:3000` 启动。

## 使用指南

您可以使用 `curl` 或任何 HTTP 客户端（如 Postman）来调用 API。

### 1. 创建任务

提交一个请求以开始新任务。

```bash
curl -X POST http://localhost:3000/tasks
```

**输出示例:**
```json
{"code":"2aec83e9-cd27-4da3-be73-ab2475335329"}
```

请复制返回的 `code`。

### 2. 检查任务状态

使用前一步获取的代码查询任务状态。

```bash
# 将 <YOUR_CODE> 替换为上一步收到的代码
curl http://localhost:3000/tasks/<YOUR_CODE>
```

**状态生命周期:**
- **立即**: `PENDING` (等待中)
- **2秒后**: `PROCESSING` (处理中)
- **10秒后**: `COMPLETED` (已完成 - 返回模拟结果)

### 示例演示脚本

您可以在终端运行以下简单脚本来查看完整流程：

```bash
# 创建任务并保存代码
CODE=$(curl -s -X POST http://localhost:3000/tasks | grep -o '"code":"[^"]*"' | cut -d'"' -f4)
echo "任务代码: $CODE"

# 立即检查
echo "状态 (0s):"
curl -s http://localhost:3000/tasks/$CODE
echo ""

# 3秒后检查
sleep 3
echo "状态 (3s):"
curl -s http://localhost:3000/tasks/$CODE
echo ""

# 10秒后检查
sleep 8
echo "状态 (11s):"
curl -s http://localhost:3000/tasks/$CODE
echo ""
```

## 自动化测试

本项目包含一套 automated (自动化) 测试脚本，用于验证完整的业务流程和错误处理。

### 运行测试

确保服务已启动 (`npm run start`)，然后在另一个终端窗口运行：

```bash
node scripts/integration_test.js
```

**测试内容包括：**
1. **标准流程 (Happy Path)**: 创建任务 -> 轮询状态 PENDING -> PROCESSING -> COMPLETED -> 验证结果。
2. **错误处理 (Error Handling)**: 请求无效的任务代码 -> 验证是否返回 404 错误。
