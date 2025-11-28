const path = require('path');
const WebpackGitInfoPlugin = require('../index');

module.exports = {
  mode: 'development',
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js'
  },
  devtool: 'source-map',
  plugins: [
    // 开发环境配置 - 强调状态检查和警告
    new WebpackGitInfoPlugin({
      console: {
        enabled: true,
        showBuildInfo: true,
        showGitInfo: true,
        showBuildStats: false,      // 开发时不需要构建统计
        showLargestAssets: false,   // 开发时不需要文件大小信息
        showWarnings: true,         // 显示警告，提醒有未提交的修改
        colors: true,
        borderStyle: 'line'
      },
      buildInfo: {
        enabled: true,
        includeBuildDate: true,
        includeBuildStats: false,   // 关闭构建统计
        includeLargestAssets: false // 关闭最大文件显示
      },
      customFields: {
        environment: 'development',
        mode: 'dev'
      }
    })
  ]
};