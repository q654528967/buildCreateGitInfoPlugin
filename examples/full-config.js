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
    // 完整配置示例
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
        version: '1.0.0',
        environment: 'production',
        buildNumber: process.env.BUILD_NUMBER || 'dev'
      },

      errorHandling: {
        silent: false,
        logErrors: true
      }
    })
  ]
};