import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import { parseHTML } from 'linkedom';

const source = readFileSync(new URL('../honglingjin-baoliao.main.js', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../honglingjin-baoliao.manifest.json', import.meta.url), 'utf8'));

let routes = new Map();
let requests = [];

function wrapElement(element) {
  return {
    select(selector) {
      return Array.from(element.querySelectorAll(selector)).map(wrapElement);
    },
    selectFirst(selector) {
      const match = element.querySelector(selector);
      return match ? wrapElement(match) : null;
    },
    text() {
      return element.textContent || '';
    },
    attr(name) {
      return element.getAttribute(name) || '';
    },
    html() {
      return element.innerHTML || '';
    },
  };
}

function wrapDocument(document) {
  return {
    select(selector) {
      return Array.from(document.querySelectorAll(selector)).map(wrapElement);
    },
    selectFirst(selector) {
      const match = document.querySelector(selector);
      return match ? wrapElement(match) : null;
    },
  };
}

globalThis.host = Object.freeze({
  log() {},
  error(code, message) {
    return Object.assign(new Error(message), { code });
  },
  url: {
    resolve(base, relative) {
      return new URL(relative, base).href;
    },
  },
  html: {
    parse(html) {
      return wrapDocument(parseHTML(html).document);
    },
  },
  http: {
    async request(request) {
      requests.push(request.url);
      const response = routes.get(request.url);
      if (!response) throw new Error(`unexpected request: ${request.url}`);
      return {
        status: response.status ?? 200,
        url: response.url ?? request.url,
        headers: { 'content-type': 'text/html; charset=utf-8' },
        body: response.body,
      };
    },
  },
});

const api = (
  await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
).default;

const listHTML = `<!doctype html>
<html><body>
  <article itemscope itemtype="http://schema.org/BlogPosting">
    <meta itemprop="url mainEntityOfPage" content="/archives/100/">
    <meta itemprop="dateModified" content="2026-12-02T10:00:00+00:00">
    <a href="/archives/100/">
      <div class="post-card">
        <script>loadBannerDirect('https://pic.vojggi.cn/upload_01/xiao/100.jpeg', '', document.querySelector('#x'), '-1', 1, 1);</script>
        <h2 class="post-card-title" itemprop="headline">测试标题 <span>热搜 HOT</span></h2>
        <div class="post-card-info">
          <span itemprop="datePublished" content="2026-12-02T10:00:00+00:00">2026 年 12 月 02 日</span>
          <span>今日吃瓜, AI短剧</span>
        </div>
      </div>
    </a>
  </article>
  <article class="post-list-ad" itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/999/"><h2 class="post-card-title">广告</h2></a>
  </article>
  <article itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/101/">
      <h2 class="post-card-title" itemprop="headline">第二篇文章</h2>
      <div class="post-card-info"><span itemprop="datePublished" content="2026-12-01">2026-12-01</span></div>
    </a>
  </article>
  <ul class="page-navigator"><li class="next"><a href="/page/2/">下一页</a></li></ul>
</body></html>`;

const videoOne = {
  video: {
    url: 'https://op.orwebn.cn/videos5/one/index.m3u8?auth_key=one',
    pic: 'https://pic.vojggi.cn/upload_01/xiao/one.jpeg',
    urls: [
      { id: 'l2', url: 'https://op.rfcbyf.cn/videos5/one/index.m3u8?auth_key=one-l2' },
    ],
  },
};
const videoTwo = {
  video: {
    url: 'https://op.orwebn.cn/videos5/two/index.m3u8?auth_key=two',
    pic: 'https://pic.vojggi.cn/upload_01/xiao/two.jpeg',
  },
};

const detailHTML = `<!doctype html>
<html><head>
  <meta property="og:title" content="详情标题">
  <meta property="og:description" content="详情摘要">
  <meta name="keywords" content="吃瓜,测试">
</head><body>
  <h1 class="post-title" itemprop="name headline">详情标题</h1>
  <div class="post-content" itemprop="articleBody">
    <p>🍉 最新吃瓜地址 911.example 永久回家地址</p>
    <p>第一段正文</p>
    <h2>图片标题</h2>
    <p><img src="/usr/plugins/tbxw/zw.png" data-xkrkllgl="https://pic.vojggi.cn/upload_01/xiao/a.jpeg" alt="第一张"></p>
    <p>图片之后正文</p>
    <div class="dplayer" data-video_title="视频一" data-config='${JSON.stringify(videoOne)}'></div>
    <div class="dplayer" data-video_title="视频二" data-config='${JSON.stringify(videoTwo)}'></div>
    <p><em>关键词：#测试</em></p>
    <h2>热门爆料</h2>
    <p>不应出现在正文</p>
  </div>
</body></html>`;

test.beforeEach(() => {
  routes = new Map();
  requests = [];
});

test('manifest identifies the standalone 红领巾爆料 plugin', () => {
  assert.equal(manifest.schema, 1);
  assert.equal(manifest.id, 'com.idj.fvbxhiqw');
  assert.equal(manifest.name, '红领巾爆料');
  assert.equal(manifest.type, 'video');
  assert.equal(manifest.adult, true);
  assert.equal(manifest.author.contact, 'https://github.com/s949492225/honglingjin-baoliao');
  assert.deepEqual(manifest.capabilities.sort(), ['category', 'detail', 'home', 'play', 'search']);
});

test('home returns exactly 首页 and 今日大瓜 tabs with ordered article cards', async () => {
  routes.set('https://bet.fvbxhiqw.cc/', { body: listHTML });
  const result = await api.home();

  assert.deepEqual(result.categories, [
    { id: 'home', name: '首页', group: '首页', isHome: true },
    { id: 'jrgb', name: '今日大瓜', group: '今日大瓜' },
  ]);
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].title, '测试标题');
  assert.equal(result.items[0].id, 'https://bet.fvbxhiqw.cc/archives/100/');
  assert.equal(result.items[0].cover, 'https://pic.vojggi.cn/upload_01/xiao/100.jpeg');
  assert.equal(result.items[0].coverTransform.type, 'aes');
  assert.deepEqual(requests, ['https://bet.fvbxhiqw.cc/']);
});

test('category and search preserve site paths and paging', async () => {
  routes.set('https://bet.fvbxhiqw.cc/category/jrgb/', { body: listHTML });
  routes.set('https://bet.fvbxhiqw.cc/search/AI%E7%9F%AD%E5%89%A7/', { body: listHTML });

  const category = await api.category({ id: 'jrgb', page: 1 });
  const search = await api.search({ keyword: 'AI短剧', page: 1 });

  assert.equal(category.items.length, 2);
  assert.equal(category.hasMore, true);
  assert.equal(search.items.length, 2);
  assert.equal(search.hasMore, true);
  assert.deepEqual(requests, [
    'https://bet.fvbxhiqw.cc/category/jrgb/',
    'https://bet.fvbxhiqw.cc/search/AI%E7%9F%AD%E5%89%A7/',
  ]);
});

test('detail preserves ordered text, encrypted image and multiple video blocks', async () => {
  const id = 'https://bet.fvbxhiqw.cc/archives/100/';
  routes.set(id, { body: detailHTML });

  const detail = await api.detail({ id });
  assert.equal(detail.title, '详情标题');
  assert.deepEqual(
    detail.blocks.map((block) => block.type),
    ['text', 'text', 'image', 'text', 'video', 'video'],
  );
  assert.equal(detail.blocks[0].text, '第一段正文');
  assert.equal(detail.blocks[1].style, 'heading');
  assert.equal(detail.blocks[2].url, 'https://pic.vojggi.cn/upload_01/xiao/a.jpeg');
  assert.equal(detail.blocks[2].transform.key, 'f5d965df75336270');
  assert.equal(detail.blocks[2].transform.iv, '97b60394abc2fbe1');
  assert.equal(detail.blocks[4].url, videoOne.video.url);
  assert.equal(detail.blocks[5].url, videoTwo.video.url);
  assert.equal(detail.blocks[4].caption, '视频一');
  assert.equal(detail.blocks[5].caption, '视频二');
  assert.equal(detail.blocks.some((block) => String(block.text).includes('永久回家地址')), false);
  assert.equal(detail.blocks.some((block) => String(block.text).includes('不应出现在正文')), false);
  assert.deepEqual(detail.episodes, [
    { id: 'video:0', name: '视频 1' },
    { id: 'video:1', name: '视频 2' },
  ]);
});

test('play resolves the selected video and exposes fallback lines', async () => {
  const id = 'https://bet.fvbxhiqw.cc/archives/100/';
  routes.set(id, { body: detailHTML });

  const first = await api.play({ id, episodeId: 'video:0' });
  const second = await api.play({ id, episodeId: 'video:1' });

  assert.equal(first.streams.length, 2);
  assert.equal(first.streams[0].url, videoOne.video.url);
  assert.equal(first.streams[1].url, videoOne.video.urls[0].url);
  assert.equal(first.streams[0].format, 'hls');
  assert.equal(first.streams[0].headers.Referer, id);
  assert.equal(second.streams.length, 1);
  assert.equal(second.streams[0].url, videoTwo.video.url);
});
