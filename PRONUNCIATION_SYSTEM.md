# 音标发音系统

## 概述

新的音标发音系统已经重构，将发音功能集成到 `vowels` 数据定义中，提供了更准确和可靠的音标发音功能。

## 主要改进

### 1. 数据结构优化
- 在 `VowelData` 接口中添加了 `pronunciation` 字段
- 每个音标现在包含：
  - `audioUrl`: 在线音频文件URL
  - `localAudioPath`: 本地音频文件路径
  - `speechText`: 语音合成备用文本
  - `isSupported`: 是否支持发音

### 2. 多层级发音方案
1. **优先使用在线音频**: UCLA语音学课程的标准音标音频
2. **备用本地音频**: 下载到本地的音频文件
3. **最后语音合成**: 使用浏览器语音合成API

### 3. 服务架构
- `PhonemeAudioService`: 统一的音标发音服务接口
- `PhonemeAudioServiceImpl`: 具体实现，支持音频缓存和错误处理
- 自动回退机制，确保发音功能始终可用

## 使用方法

### 1. 下载音标音频文件（可选）
```bash
chmod +x download-phoneme-audio.sh
./download-phoneme-audio.sh
```

### 2. 在组件中使用
```typescript
import { phonemeAudioService } from '@/lib/phoneme-audio';

// 播放音标
await phonemeAudioService.playPhoneme('iː');

// 检查是否支持
if (phonemeAudioService.isSupported('ɪ')) {
  // 播放音标
}

// 获取音标数据
const vowelData = phonemeAudioService.getVowelData('æ');
```

## 支持的音标

当前支持以下音标：
- `iː` - 长衣音
- `ɪ` - 短衣音  
- `ʊ` - 短屋音
- `e` - 字母A音
- `ɝ` - R音化元音
- `ə` - Schwa音
- `ʌ` - 开口短A音
- `ɔː` - 长O音
- `æ` - 美式短A音
- `ɑː` - 长A音
- `ɒ` - 英式短O音

## 技术特点

1. **音频缓存**: 避免重复下载，提高性能
2. **错误处理**: 完善的错误处理和用户反馈
3. **自动回退**: 多种发音方案确保功能可用
4. **类型安全**: 完整的TypeScript类型定义
5. **资源清理**: 组件卸载时自动清理音频资源

## 扩展音标

要添加新的音标支持：

1. 在 `vowels` 数组中添加新的音标数据
2. 设置 `pronunciation.isSupported = true`
3. 提供 `audioUrl` 或 `localAudioPath`
4. 设置 `speechText` 作为备用方案

## 故障排除

### 音频播放失败
1. 检查网络连接（在线音频）
2. 确认本地音频文件存在
3. 检查浏览器是否支持音频播放
4. 查看控制台错误信息

### 语音合成问题
1. 确认浏览器支持语音合成API
2. 检查系统语音设置
3. 尝试使用不同的语音引擎

## 未来改进

1. 支持更多音标类型
2. 添加音标发音质量评估
3. 支持自定义音频源
4. 添加发音速度控制
