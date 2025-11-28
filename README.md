# Webpack Git 信息插件

一个强大的 webpack 插件，用于生成包含 Git 提交详情和构建信息的 JSON 文件，并提供美观的控制台输出。

## 功能特性

- ✅ 自动获取 Git 提交信息（提交哈希、作者、时间、消息）
- 🔍 获取当前分支和远程分支信息
- ⚠️ 检测未提交的修改状态
- 📊 生成详细的构建统计信息
- 📁 可选显示最大的资源文件
- 🎨 美观的控制台输出（支持多种边框样式）
- ⚙️ 高度可配置的选项
- 🔧 支持自定义字段

## 安装

```bash
npm install webpack-git-info-plugin --save-dev
```

## 基本用法

```javascript
const WebpackGitInfoPlugin = require('webpack-git-info-plugin');

module.exports = {
  // ... 你的 webpack 配置
  plugins: [
    new WebpackGitInfoPlugin()
  ]
};
```

## 配置选项

### 基本配置

```javascript
new WebpackGitInfoPlugin({
  filename: 'version.json',        // 输出文件名
  outputDir: null,                 // 输出目录，null 表示使用 webpack 的 output.path
})
```

### Git 信息配置

```javascript
new WebpackGitInfoPlugin({
  gitInfo: {
    enabled: true,                 // 是否启用 Git 信息收集
    includeBranch: true,           // 是否包含分支信息
    includeCommit: true,           // 是否包含提交哈希
    includeAuthor: true,           // 是否包含作者信息
    includeDate: true,             // 是否包含提交日期
    includeMessage: true,          // 是否包含提交消息
    includeRemote: true,           // 是否包含远程分支信息
    includeStatus: true,           // 是否包含工作区状态
    commitLength: 8               // 提交哈希显示长度
  }
})
```

### 构建信息配置

```javascript
new WebpackGitInfoPlugin({
  buildInfo: {
    enabled: true,                 // 是否启用构建信息收集
    includeBuildDate: true,        // 是否包含构建时间
    dateFormat: 'YYYY-MM-DD HH:mm:ss', // 日期格式
    includeBuildStats: true,       // 是否包含构建统计
    includeLargestAssets: false,   // 是否包含最大文件信息
    largestAssetsCount: 3         // 显示最大文件的数量
  }
})
```

### 控制台显示配置

```javascript
new WebpackGitInfoPlugin({
  console: {
    enabled: true,                 // 是否启用控制台输出
    showBuildInfo: true,           // 是否显示构建信息
    showGitInfo: true,             // 是否显示 Git 信息
    showBuildStats: true,          // 是否显示构建统计
    showLargestAssets: false,      // 是否显示最大文件
    showWarnings: true,            // 是否显示警告信息
    colors: true,                  // 是否使用颜色输出
    borderStyle: 'line'            // 边框样式: 'line', 'round', 'none'
  }
})
```

### 自定义字段配置

```javascript
new WebpackGitInfoPlugin({
  customFields: {
    version: '1.0.0',
    environment: 'production',
    buildNumber: 123,
    // 添加任何你需要的自定义字段
  }
})
```

### 错误处理配置

```javascript
new WebpackGitInfoPlugin({
  errorHandling: {
    silent: false,                 // 是否静默处理错误
    logErrors: true               // 是否记录错误日志
  }
})
```

## 高级配置示例

### 最小配置

```javascript
// 最小配置 - 只生成基本的 Git 信息
new WebpackGitInfoPlugin({
  console: {
    enabled: false                 // 关闭控制台输出
  },
  buildInfo: {
    includeBuildStats: false,      // 关闭构建统计
    includeLargestAssets: false    // 关闭最大文件显示
  }
})
```

### 完整配置

```javascript
new WebpackGitInfoPlugin({
  filename: 'build-info.json',

  gitInfo: {
    enabled: true,
    includeBranch: true,
    includeCommit: true,
    includeAuthor: true,
    includeDate: true,
    includeMessage: true,
    includeRemote: true,
    includeStatus: true,
    commitLength: 7
  },

  buildInfo: {
    enabled: true,
    includeBuildDate: true,
    includeBuildStats: true,
    includeLargestAssets: true,
    largestAssetsCount: 5
  },

  console: {
    enabled: true,
    showBuildInfo: true,
    showGitInfo: true,
    showBuildStats: true,
    showLargestAssets: true,
    showWarnings: true,
    colors: true,
    borderStyle: 'round'
  },

  customFields: {
    version: require('./package.json').version,
    buildTime: new Date().toISOString()
  },

  errorHandling: {
    silent: false,
    logErrors: true
  }
})
```

## 输出文件结构

生成的 JSON 文件包含以下信息：

```json
{
  "commit": "a1b2c3d4",
  "fullCommit": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t",
  "author": "张三",
  "commitDate": "2024-01-15T10:30:00+08:00",
  "message": "修复了一个重要的bug",
  "branch": "main",
  "remoteBranch": "origin/main",
  "remoteUrl": "https://github.com/user/repo.git",
  "hasChanges": true,
  "status": {
    "modified": 2,
    "added": 1,
    "deleted": 0,
    "untracked": 3,
    "summary": "M:2 A:1 D:0 U:3"
  },
  "buildDate": "2024-01-15 14:25:36",
  "assets": {
    "count": 15,
    "totalSize": 2048576,
    "formattedSize": "2.00 MB",
    "largest": [
      {
        "name": "app.js",
        "size": 1024576,
        "formattedSize": "1.00 MB"
      }
    ]
  },
  "version": "1.0.0",
  "environment": "production"
}
```

## 在应用中使用

```javascript
// 在你的应用中导入版本信息
import versionInfo from './version.json';

console.log('应用版本信息:', versionInfo);
console.log('当前分支:', versionInfo.branch);
console.log('提交哈希:', versionInfo.commit);
console.log('构建时间:', versionInfo.buildDate);
console.log('是否有未提交的修改:', versionInfo.hasChanges);

// 显示版本信息在UI中
const VersionDisplay = () => (
  <div className="version-info">
    <p>版本: {versionInfo.commit}</p>
    <p>构建时间: {versionInfo.buildDate}</p>
    <p>分支: {versionInfo.branch}</p>
    {versionInfo.hasChanges && (
      <p className="warning">⚠️ 有未提交的修改</p>
    )}
  </div>
);
```

## 边框样式示例

### Line 样式 (默认)
```
============================================================
📦 构建信息:
============================================================
```

### Round 样式
```
══════════════════════════════════════════════════════════════
📦 构建信息:
══════════════════════════════════════════════════════════════
```

### None 样式 (无边框)
```
📦 构建信息:
```

## 环境要求

- Node.js >= 10.0.0
- Webpack >= 4.0.0
- Git 仓库（插件需要 git 命令才能工作）

## 许可证

MIT