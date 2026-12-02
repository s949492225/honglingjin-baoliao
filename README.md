# 红领巾爆料 iDuanJu 插件

红领巾爆料（站点标识为 911 爆料）的 `idj1` 视频插件源码仓库。提供首页、
「今日大瓜」、搜索、图文视频混合详情和多线路 HLS 播放。

## 功能

- 首页与「今日大瓜」两个顶层标签
- 文章列表、分页和关键词搜索
- 按网页 DOM 原始顺序输出文本、图片和多个视频
- AES-128-CBC 图片和解密参数声明
- 视频卡片只显示封面与播放按钮，点击进入 iDuanJu 现有播放器
- DPlayer `video.urls` 多线路备用地址
- 过滤列表广告、活动推广和正文末尾的推荐内容

## 安装

1. 下载仓库中的 `honglingjin-baoliao.idjplugin`，或从 Releases 获取最新版本。
2. 在 iDuanJu App 打开「我的 → 插件管理」。
3. 导入插件包。
4. 在「片源管理」中启用成人内容后，即可看到「红领巾爆料」。

插件包是未压缩的 JSON：

```json
{
  "manifest": {},
  "files": {
    "main.js": "..."
  }
}
```

## 仓库文件

- `honglingjin-baoliao.main.js`：带完整维护注释的插件源码
- `honglingjin-baoliao.manifest.json`：可读插件清单
- `honglingjin-baoliao.idjplugin`：可直接导入的发布包
- `scripts/pack.mjs`：计算 SHA-256 integrity 并生成发布包
- `tests/plugin.test.mjs`：首页、分类、搜索、详情顺序、图片 transform、多视频和播放测试

## 开发与验收

```bash
npm ci
npm test
npm run test:live
npm run pack
git diff --exit-code
```

建议同时在 iDuanJu iOS / Android / 桌面端确认：

1. 首页只出现「首页」「今日大瓜」两个标签。
2. 富图文详情按文字、图片、视频顺序展示。
3. 顶部没有多余的「立即播放」按钮，收藏按钮功能正常。
4. 多个视频分别显示封面，点击后进入现有播放器并实际播放。
5. 原有未返回 `blocks` 的插件详情布局不受影响。

## 隐私与权限

插件只请求站点 HTML 和 manifest 中声明的媒体 CDN 域名，不读取 Cookie
或账号密码。站点内容可能包含成人内容，请遵守所在地法律法规和站点条款。

## 发布流程

源码验收通过后，将打包文件提交到
[my-name-is-alan/idj-plugins](https://github.com/my-name-is-alan/idj-plugins)
的 `packages/` 目录，并更新 `subscription.json`。
