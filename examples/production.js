const path = require('path');
const WebpackGitInfoPlugin = require('../index');

module.exports = {
  mode: 'production',
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.[contenthash].js'
  },
  optimization: {
    minimize: true
  },
  plugins: [
    // 生产环境配置 - 重点在构建信息和文件大小
    new WebpackGitInfoPlugin({
      filename: 'version.json',

      console: {
        enabled: true,
        showBuildInfo: true,
        showGitInfo: true,
        showBuildStats: true,       // 显示构建统计
        showLargestAssets: true,    // 显示最大的文件
        showWarnings: true,         // 显示未提交修改的警告
        colors: true,
        borderStyle: 'round'
      },

      buildInfo: {
        enabled: true,
        includeBuildDate: true,
        includeBuildStats: true,    // 包含构建统计
        includeLargestAssets: true, // 包含最大文件信息
        largestAssetsCount: 10      // 显示前10个最大的文件
      },

      customFields: {
        environment: 'production',
        mode: 'prod',
        optimized: true
      }
    })
  ]
};