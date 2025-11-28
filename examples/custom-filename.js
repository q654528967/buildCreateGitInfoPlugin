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
    // 自定义文件名配置
    new WebpackGitInfoPlugin({
      filename: 'build-info.json'
    })
  ]
};