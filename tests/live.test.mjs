import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';

const source = readFileSync(new URL('../honglingjin-baoliao.main.js', import.meta.url), 'utf8');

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
      const response = await fetch(request.url, {
        headers: request.headers,
        redirect: 'follow',
        signal: AbortSignal.timeout(20000),
      });
      return {
        status: response.status,
        url: response.url,
        headers: Object.fromEntries(response.headers),
        body: await response.text(),
      };
    },
  },
});

const api = (
  await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
).default;

test('live site smoke: tabs, search, rich article and HLS manifest', {
  skip: process.env.IDJ_LIVE !== '1',
  timeout: 60000,
}, async () => {
  const home = await api.home();
  assert.deepEqual(home.categories.map((category) => category.name), ['首页', '今日大瓜']);
  assert.ok(home.items.length > 0);

  const category = await api.category({ id: 'jrgb', page: 1 });
  assert.ok(category.items.length > 0);
  assert.equal(category.hasMore, true);

  const search = await api.search({ keyword: 'AI短剧', page: 1 });
  assert.ok(search.items.length > 0);

  let detail;
  let articleId;
  const multiVideoProbe = [
    { id: 'https://bet.fvbxhiqw.cc/archives/201804/' },
    ...category.items.slice(0, 12),
  ];
  for (const item of multiVideoProbe) {
    const candidate = await api.detail({ id: item.id });
    const videos = candidate.blocks.filter((block) => block.type === 'video');
    if (videos.length > 1) {
      detail = candidate;
      articleId = item.id;
      break;
    }
  }
  assert.ok(detail, 'expected at least one article with multiple videos');
  assert.ok(detail.blocks.some((block) => block.type === 'text'));
  assert.ok(detail.blocks.some((block) => block.type === 'image' && block.transform?.type === 'aes'));

  const play = await api.play({ id: articleId, episodeId: detail.episodes[0].id });
  assert.ok(play.streams.length > 0);
  const manifest = await fetch(play.streams[0].url, {
    headers: play.streams[0].headers,
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(manifest.status, 200);
  assert.match(await manifest.text(), /^#EXTM3U/);
});
