# 数据库CRUD操作

这个目录包含了所有数据库表的增删改查（CRUD）操作。

## 文件结构

```
queries/
├── index.ts                    # 统一导出文件
├── example.ts                  # 使用示例
├── users.ts                    # 用户表操作
├── materials.ts                # 学习素材表操作
├── practices.ts                # 练习对象表操作
├── vowel-training-sessions.ts # 元音训练会话表操作
├── vowel-mastery.ts           # 元音掌握度表操作
├── transition-mastery.ts     # 转场模式掌握度表操作
├── word-mastery.ts           # 单词掌握度表操作
├── user-progress.ts          # 用户进度表操作
└── audio-analysis-cache.ts  # 音频分析缓存表操作
```

## 使用方法

### 1. 导入需要的函数

```typescript
import {
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  createVowelTrainingSession,
  getVowelTrainingSessionsByUserId,
  // ... 其他需要的函数
} from './queries';
```

### 2. 基本操作示例

```typescript
// 创建用户
const user = await createUser({
  id: 'user_001',
  name: '张三',
  email: 'zhangsan@example.com'
});

// 获取用户
const foundUser = await getUserById('user_001');

// 更新用户
const updatedUser = await updateUser('user_001', {
  name: '张三丰'
});

// 删除用户
await deleteUser('user_001');
```

### 3. 查询操作示例

```typescript
// 根据条件搜索
const users = await searchUsers({
  email: 'zhangsan@example.com'
}, 10, 0);

// 获取用户的所有训练会话
const sessions = await getVowelTrainingSessionsByUserId('user_001', 50, 0);

// 获取需要重点练习的元音
const weakVowels = await getWeakVowelMasteryByUserId('user_001', 70, 10);
```

## 主要功能

### 用户管理 (users.ts)
- ✅ 创建、查询、更新、删除用户
- ✅ 根据邮箱查找用户
- ✅ 条件搜索用户
- ✅ 批量操作支持

### 学习素材管理 (materials.ts)
- ✅ 创建、查询、更新、删除素材
- ✅ 根据类型、语言筛选素材
- ✅ 标题模糊搜索
- ✅ 统计功能

### 练习对象管理 (practices.ts)
- ✅ 创建、查询、更新、删除练习
- ✅ 根据素材ID获取练习列表
- ✅ 根据素材和句子索引精确查找
- ✅ 批量删除支持

### 元音训练会话管理 (vowel-training-sessions.ts)
- ✅ 创建、查询、更新、删除会话
- ✅ 根据用户、模式、元音筛选
- ✅ 时间范围查询
- ✅ 获取最近会话

### 元音掌握度管理 (vowel-mastery.ts)
- ✅ 创建、查询、更新掌握度记录
- ✅ 根据用户和元音查找
- ✅ 获取掌握度最高/最低的元音
- ✅ 获取需要重点练习的元音
- ✅ 统计分析功能

### 转场模式掌握度管理 (transition-mastery.ts)
- ✅ 创建、查询、更新掌握度记录
- ✅ 根据用户和模式查找
- ✅ 获取掌握度最高/最低的模式
- ✅ 平滑度分析
- ✅ 统计分析功能

### 单词掌握度管理 (word-mastery.ts)
- ✅ 创建、查询、更新掌握度记录
- ✅ 根据用户、单词、类型筛选
- ✅ 语境准确度和独立准确度分析
- ✅ 统计分析功能

### 用户进度管理 (user-progress.ts)
- ✅ 创建、查询、更新进度记录
- ✅ 连续训练天数管理
- ✅ 成就、薄弱点、目标管理
- ✅ 用户偏好设置
- ✅ 排行榜功能

### 音频分析缓存管理 (audio-analysis-cache.ts)
- ✅ 创建、查询、更新缓存记录
- ✅ 根据音频哈希查找
- ✅ 缓存有效性检查
- ✅ 过期缓存清理
- ✅ 性能统计

## 错误处理

所有函数都使用 `async/await` 语法，建议使用 try-catch 进行错误处理：

```typescript
try {
  const user = await createUser(userData);
  console.log('用户创建成功:', user);
} catch (error) {
  console.error('创建用户失败:', error);
}
```

## 性能优化建议

1. **分页查询**: 使用 `limit` 和 `offset` 参数进行分页
2. **索引优化**: 确保经常查询的字段有适当的索引
3. **缓存策略**: 使用音频分析缓存避免重复计算
4. **批量操作**: 对于大量数据操作，考虑使用批量函数
5. **定期清理**: 定期清理过期的缓存数据

## 注意事项

1. 所有时间字段使用 Unix 时间戳（毫秒）
2. JSON 字段需要手动序列化/反序列化
3. 删除操作会永久删除数据，请谨慎使用
4. 批量删除函数目前只删除第一个匹配的记录
5. 建议在生产环境中添加事务支持
