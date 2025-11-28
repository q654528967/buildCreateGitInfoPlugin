const path = require('path');
const WebpackGitInfoPlugin = require('../index');

module.exports = {
  mode: 'production',
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js'
  },
  plugins: [
    // 最小配置 - 只生成基本的 Git 信息
    new WebpackGitInfoPlugin({
      console: {
        enabled: false,           // 关闭控制台输出
        showBuildStats: false,    // 关闭构建统计
        showLargestAssets: false  // 关闭最大文件显示
      },
      buildInfo: {
        includeBuildStats: false, // 关闭构建统计
        includeLargestAssets: false // 关闭最大文件显示
      }
    })
  ]
};