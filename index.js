const { execSync } = require('child_process')

// 颜色工具函数
const colors = {
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  cyan: (text) => `\x1b[36m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
  white: (text) => `\x1b[37m${text}\x1b[0m`,
  gray: (text) => `\x1b[90m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
  reset: '\x1b[0m'
}


class WebpackGitInfoPlugin {
  constructor(options = {}) {
    // 默认配置
    const defaultOptions = {
      // 文件输出配置
      filename: 'version.json',
      outputDir: null, // null 表示使用 webpack 的 output.path

      // Git 信息配置
      gitInfo: {
        enabled: true,
        includeBranch: true,
        includeCommit: true,
        includeAuthor: true,
        includeDate: true,
        includeMessage: true,
        includeRemote: true,
        includeStatus: true,
        commitLength: 8 // 提交哈希显示长度
      },

      // 构建信息配置
      buildInfo: {
        enabled: true,
        includeBuildDate: true,
        dateFormat: 'YYYY-MM-DD HH:mm:ss', // 支持 YYYY-MM-DD HH:mm:ss 格式
        includeBuildStats: true,
        includeLargestAssets: false,
        largestAssetsCount: 3
      },

      // 控制台显示配置
      console: {
        enabled: true,
        showBuildInfo: true,
        showGitInfo: true,
        showBuildStats: true,
        showLargestAssets: false,
        showWarnings: true,
        colors: true,
        borderStyle: 'line' // 'line', 'round', 'none'
      },

      // 自定义字段配置
      customFields: {}, // 允许添加自定义字段

      // 错误处理配置
      errorHandling: {
        silent: false, // 是否静默处理错误
        logErrors: true
      }
    };

    this.options = this.mergeDeep(defaultOptions, options);
  }

  /**
   * 深度合并对象
   */
  mergeDeep(target, source) {
    const output = Object.assign({}, target);
    if (this.isObject(target) && this.isObject(source)) {
      Object.keys(source).forEach(key => {
        if (this.isObject(source[key])) {
          if (!(key in target))
            Object.assign(output, { [key]: source[key] });
          else
            output[key] = this.mergeDeep(target[key], source[key]);
        } else {
          Object.assign(output, { [key]: source[key] });
        }
      });
    }
    return output;
  }

  isObject(item) {
    return item && typeof item === 'object' && !Array.isArray(item);
  }

  /**
   * 格式化日期
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  /**
   * 获取 Git 信息
   */
  getGitInfo() {
    const gitInfo = {};
    const gitConfig = this.options.gitInfo;

    try {
      if (gitConfig.includeCommit || gitConfig.includeAuthor || gitConfig.includeDate || gitConfig.includeMessage) {
        const bufferResult = execSync(
          'git log -1 --pretty=format:"{\\"commit\\": \\"%H\\", \\"author\\": \\"%an\\", \\"date\\": \\"%ci\\", \\"message\\": \\"%s\\"}"'
        );
        const commitData = JSON.parse(bufferResult.toString('utf8'));

        if (gitConfig.includeCommit) {
          gitInfo.commit = commitData.commit.substring(0, gitConfig.commitLength);
          gitInfo.fullCommit = commitData.commit;
        }
        if (gitConfig.includeAuthor) gitInfo.author = commitData.author;
        if (gitConfig.includeDate) gitInfo.commitDate = commitData.date;
        if (gitConfig.includeMessage) gitInfo.message = commitData.message;
      }

      if (gitConfig.includeBranch) {
        gitInfo.branch = execSync('git rev-parse --abbrev-ref HEAD').toString().trim();
      }

      if (gitConfig.includeRemote) {
        try {
          gitInfo.remoteBranch = execSync('git rev-parse --abbrev-ref --symbolic-full-name @{u}').toString().trim();
          gitInfo.remoteUrl = execSync('git config --get remote.origin.url').toString().trim();
        } catch (e) {
          // 远程信息获取失败时忽略
        }
      }

      if (gitConfig.includeStatus) {
        try {
          const statusResult = execSync('git status --porcelain').toString().trim();
          if (statusResult) {
            const lines = statusResult.split('\n');
            const modified = lines.filter(line => line.startsWith(' M')).length;
            const added = lines.filter(line => line.startsWith('A')).length;
            const deleted = lines.filter(line => line.startsWith(' D')).length;
            const untracked = lines.filter(line => line.startsWith('??')).length;

            gitInfo.hasChanges = true;
            gitInfo.status = {
              modified,
              added,
              deleted,
              untracked,
              summary: `M:${modified} A:${added} D:${deleted} U:${untracked}`
            };
          } else {
            gitInfo.hasChanges = false;
          }
        } catch (e) {
          gitInfo.hasChanges = false;
        }
      }

      return gitInfo;
    } catch (err) {
      if (this.options.errorHandling.logErrors && !this.options.errorHandling.silent) {
        console.error('Error getting Git info:', err.message);
      }
      return null;
    }
  }

  apply(compiler) {
    // 生成版本信息文件
    compiler.hooks.emit.tapAsync(
      'WebpackGitInfoPlugin',
      (compilation, callback) => {
        try {
          const versionInfo = {};

          // 添加 Git 信息
          if (this.options.gitInfo.enabled) {
            const gitInfo = this.getGitInfo();
            if (gitInfo) {
              Object.assign(versionInfo, gitInfo);
            }
          }

          // 添加构建信息
          if (this.options.buildInfo.enabled) {
            const buildInfo = {};

            if (this.options.buildInfo.includeBuildDate) {
              buildInfo.buildDate = this.formatDate(new Date());
            }

            if (this.options.buildInfo.includeBuildStats) {
              const stats = compilation.getStats();
              const buildStats = stats.toJson({
                modules: false,
                chunks: false,
                assets: true
              });

              if (buildStats.assets && buildStats.assets.length > 0) {
                const totalSize = buildStats.assets
                  .filter(asset => !asset.name.endsWith('.map'))
                  .reduce((sum, asset) => sum + asset.size, 0);

                buildInfo.assets = {
                  count: buildStats.assets.length,
                  totalSize: totalSize,
                  formattedSize: this.formatBytes(totalSize)
                };

                if (this.options.buildInfo.includeLargestAssets) {
                  const largestAssets = buildStats.assets
                    .filter(asset => !asset.name.endsWith('.map'))
                    .sort((a, b) => b.size - a.size)
                    .slice(0, this.options.buildInfo.largestAssetsCount)
                    .map(asset => ({
                      name: asset.name,
                      size: asset.size,
                      formattedSize: this.formatBytes(asset.size)
                    }));

                  buildInfo.assets.largest = largestAssets;
                }
              }
            }

            Object.assign(versionInfo, buildInfo);
          }

          // 添加自定义字段
          Object.assign(versionInfo, this.options.customFields);

          // 生成最终的 JSON 文件
          const finalJsonString = JSON.stringify(versionInfo, null, 2);
          const filename = this.options.filename;

          compilation.assets[filename] = {
            source: () => finalJsonString,
            size: () => Buffer.byteLength(finalJsonString, 'utf8')
          };

          if (!this.options.errorHandling.silent) {
            console.log(`✅ ${filename} generated successfully`);
          }

          callback();
        } catch (err) {
          if (this.options.errorHandling.logErrors) {
            console.error('❌ Error in WebpackGitInfoPlugin:', err.message);
          }
          if (this.options.errorHandling.silent) {
            callback();
          } else {
            callback(err);
          }
        }
      }
    );

    // 在编译完成后打印信息
    compiler.hooks.done.tap('WebpackGitInfoPlugin', (stats) => {
      if (this.options.console.enabled) {
        setTimeout(() => {
          try {
            this.displayConsoleOutput(stats);
          } catch (err) {
            if (!this.options.errorHandling.silent) {
              console.error('\n❌ Error displaying Git info:', err.message);
            }
          }
        }, 500);
      }
    })
  }

  /**
   * 控制台输出显示
   */
  displayConsoleOutput(stats) {
    const consoleConfig = this.options.console;
    const output = [];

    // 标题
    if (consoleConfig.showGitInfo || consoleConfig.showBuildInfo) {
      output.push(this.color(colors.bold(colors.cyan('📦 构建信息:'))));
      output.push('');
    }

    // Git 信息
    if (consoleConfig.showGitInfo && this.options.gitInfo.enabled) {
      const gitInfo = this.getGitInfo();
      if (gitInfo) {
        if (gitInfo.branch) {
          output.push(`${this.color(colors.green('分支:'))} ${this.color(colors.white(gitInfo.branch))}`);
        }
        if (gitInfo.commit) {
          output.push(`${this.color(colors.green('提交:'))} ${this.color(colors.white(gitInfo.commit))}`);
        }
        if (gitInfo.author) {
          output.push(`${this.color(colors.green('作者:'))} ${this.color(colors.white(gitInfo.author))}`);
        }
        if (gitInfo.message) {
          output.push(`${this.color(colors.green('信息:'))} ${this.color(colors.white(gitInfo.message))}`);
        }
        if (gitInfo.remoteBranch) {
          output.push(`${this.color(colors.green('远程分支:'))} ${this.color(colors.white(gitInfo.remoteBranch))}`);
        }
        if (gitInfo.hasChanges && consoleConfig.showWarnings) {
          const status = gitInfo.status ? gitInfo.status.summary : '';
          output.push(`${this.color(colors.yellow('⚠️  状态:'))} ${this.color(colors.red(status))}`);
        }
      }
    }

    // 构建信息
    if (consoleConfig.showBuildInfo && this.options.buildInfo.enabled) {
      if (this.options.buildInfo.includeBuildDate) {
        output.push(`${this.color(colors.green('构建时间:'))} ${this.color(colors.white(this.formatDate(new Date())))}`);
      }

      if (consoleConfig.showBuildStats && this.options.buildInfo.includeBuildStats) {
        const buildStats = stats.toJson({
          modules: false,
          chunks: false,
          assets: true
        });

        if (buildStats.assets && buildStats.assets.length > 0) {
          const totalSize = buildStats.assets
            .filter(asset => !asset.name.endsWith('.map'))
            .reduce((sum, asset) => sum + asset.size, 0);

          output.push(`${this.color(colors.green('构建:'))} ${this.color(colors.white(`${buildStats.assets.length} 个文件, ${this.formatBytes(totalSize)}`))}`);
        }
      }
    }

    // 完成消息
    if (output.length > 0) {
      output.push('');
      output.push(this.color(colors.green('✅ 构建完成！')));

      // 根据边框样式输出
      if (consoleConfig.borderStyle === 'none') {
        output.forEach(line => console.log(line));
      } else {
        const separator = consoleConfig.borderStyle === 'round' ? '═' : '=';
        console.log('\n' + separator.repeat(60));
        output.forEach(line => console.log(line));
        console.log(separator.repeat(60));
      }

      // 显示最大文件
      if (consoleConfig.showLargestAssets && this.options.buildInfo.includeLargestAssets) {
        const buildStats = stats.toJson({
          modules: false,
          chunks: false,
          assets: true
        });

        if (buildStats.assets && buildStats.assets.length > 0) {
          const largestAssets = buildStats.assets
            .filter(asset => !asset.name.endsWith('.map'))
            .sort((a, b) => b.size - a.size)
            .slice(0, this.options.buildInfo.largestAssetsCount);

          if (largestAssets.length > 0) {
            console.log('\n' + this.color(colors.blue('📁 最大文件:')));
            largestAssets.forEach((asset, index) => {
              console.log(`  ${index + 1}. ${this.color(colors.white(asset.name))} ${this.color(colors.gray(`(${this.formatBytes(asset.size)})`))}`);
            });
          }
        }
      }

      // 未提交修改的警告
      if (consoleConfig.showWarnings && this.options.gitInfo.includeStatus) {
        const gitInfo = this.getGitInfo();
        if (gitInfo && gitInfo.hasChanges) {
          console.log('\n' + this.color(colors.bold(colors.yellow('⚠️  警告: 你有未提交的修改!'))));
          console.log(this.color(colors.yellow('建议在部署到生产环境前提交你的修改。')));
        }
      }
    }
  }

  /**
   * 安全的颜色应用
   */
  color(text) {
    return this.options.console.colors ? text : text.replace(/\x1b\[[0-9;]*m/g, '');
  }

  // 格式化字节大小
  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
}

module.exports = WebpackGitInfoPlugin
