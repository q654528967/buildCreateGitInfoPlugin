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
    // 基本用法 - 使用默认配置
    new WebpackGitInfoPlugin()
  ]
};