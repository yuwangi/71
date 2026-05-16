
const BASE_URL = 'http://localhost:3000';

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function log(message, type = 'INFO') {
    const timestamp = new Date().toISOString();
    const color = type === 'ERROR' ? '\x1b[31m' : type === 'SUCCESS' ? '\x1b[32m' : '\x1b[36m';
    const reset = '\x1b[0m';
    console.log(`${color}[${type}] ${timestamp}: ${message}${reset}`);
}

async function testHappyPath() {
    await log('开始测试：标准任务流程 (Happy Path)');
    
    // 1. 创建任务
    await log('正在创建任务...');
    const createRes = await fetch(`${BASE_URL}/tasks`, { method: 'POST' });
    if (!createRes.ok) throw new Error(`创建任务失败: ${createRes.status}`);
    const { code } = await createRes.json();
    await log(`任务创建成功，代码: ${code}`, 'SUCCESS');

    // 2. 轮询状态
    let status = 'PENDING';
    let attempts = 0;
    const maxAttempts = 15;

    while (status !== 'COMPLETED' && status !== 'FAILED' && attempts < maxAttempts) {
        attempts++;
        await sleep(1000);
        
        const res = await fetch(`${BASE_URL}/tasks/${code}`);
        const data = await res.json();
        status = data.status;
        
        await log(`轮询 #${attempts}: 状态 = ${status}`);
        
        if (status === 'COMPLETED') {
            await log('任务处理完成！', 'SUCCESS');
            console.log('结果数据:', JSON.stringify(data.result, null, 2));
            return;
        }
    }

    if (status !== 'COMPLETED') {
        throw new Error('任务等待超时或失败');
    }
}

async function testErrorHandling() {
    await log('开始测试：错误处理 (Error Handling)');
    
    const invalidCode = 'invalid-code-123';
    await log(`请求不存在的任务代码: ${invalidCode}`);
    
    const res = await fetch(`${BASE_URL}/tasks/${invalidCode}`);
    if (res.status === 404) {
        const data = await res.json();
        await log(`验证成功：收到 404 响应 - ${data.message}`, 'SUCCESS');
    } else {
        throw new Error(`预期 404，实际收到 ${res.status}`);
    }
}

async function runTests() {
    try {
        await log('=== 开始自动化测试脚本 ===');
        await testHappyPath();
        console.log(''); // Empty line
        await testErrorHandling();
        console.log(''); // Empty line
        await log('=== 所有测试通过 ===', 'SUCCESS');
    } catch (error) {
        await log(`测试失败: ${error.message}`, 'ERROR');
        process.exit(1);
    }
}

runTests();
