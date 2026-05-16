# 外部任务服务系统 API

## 接口列表

### 创建任务
**POST** `/tasks`

发起一个请求调用外部服务。

**响应**
```json
{
  "code": "2aec83e9-cd27-4da3-be73-ab2475335329"
}
```

### 查询任务状态
**GET** `/tasks/:code`

获取当前任务的进度状态。

**参数**
- `code`: 任务创建时返回的唯一任务代码。

**响应**
```json
{
  "code": "2aec83e9-cd27-4da3-be73-ab2475335329",
  "status": "COMPLETED",
  "result": {
    "serviceName": "ExternalAPI",
    "statusCode": 200,
    "data": {
      "processed": true,
      "timestamp": "2026-01-30T04:33:07.491Z"
    }
  },
  "createdAt": "2026-01-30T04:32:57.486Z",
  "updatedAt": "2026-01-30T04:33:07.491Z"
}
```
