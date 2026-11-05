(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.KbText = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STOPWORDS = new Set([
    '的', '了', '是', '在', '和', '与', '或', '及', '也', '就', '都', '而', '被', '把',
    '对', '从', '为', '以', '于', '这', '那', '个', '之', '吗', '呢', '吧', '啊', '么',
    '着', '过', '还', '很', '更', '最', '并', '中', '上', '下', '里', '会', '能', '要',
    '我', '你', '他', '她', '它', '们', '我们', '你们', '他们', '一个', '这个', '那个',
    '什么', '怎么', '如何', '可以', '如果', '但是', '而且', '因为', '所以', '没有',
    '不是', '自己', '已经', '可能', '通过', '需要', '然后', '这样', '这些', '那些',
    '一种', '一些', '以及', '进行', '使用', '用于', '作为', '还是', '就是', '已经',
    '开始', '包括', '其中', '其他', '目前', '然后', '直接', '同时', '并且', '因此',
    '由于', '为了', '不会', '不能', '不要', '时候', '之后', '之前', '出来', '起来',
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'you', 'your'
  ]);

  function unique(items) {
    const seen = new Set();
    const result = [];
    items.forEach(function (item) {
      if (!item || seen.has(item)) return;
      seen.add(item);
      result.push(item);
    });
    return result;
  }

  function tokenize(input) {
    const text = String(input || '').toLowerCase();
    const tokens = [];
    const latin = text.match(/[a-z0-9][a-z0-9_+#.-]{1,}/g) || [];
    latin.forEach(function (word) {
      if (!STOPWORDS.has(word)) tokens.push(word);
    });
    const segments = text.match(/[\u4e00-\u9fff]+/g) || [];
    segments.forEach(function (segment) {
      if (segment.length < 2) return;
      for (let index = 0; index < segment.length - 1; index += 1) {
        const token = segment.slice(index, index + 2);
        if (!STOPWORDS.has(token)) tokens.push(token);
      }
    });
    return tokens;
  }

  function stripMarkdown(markdown) {
    let text = String(markdown || '').replace(/\r\n/g, '\n');
    text = text.replace(/<!--[\s\S]*?-->/g, '\n');
    text = text.replace(/```[^\n]*\n([\s\S]*?)```/g, function (_, code) {
      const compact = code.replace(/\s+/g, ' ').trim();
      if (!compact || compact.length > 280) return '\n';
      return '\n' + compact + '\n';
    });
    text = text.replace(/`([^`]+)`/g, '$1');
    text = text.replace(/!\[[^\]]*]\([^)]*\)/g, '');
    text = text.replace(/\[([^\]]+)]\([^)]*\)/g, '$1');
    text = text.replace(/<[^>]+>/g, '');
    text = text.replace(/^#{1,6}\s+/gm, '');
    text = text.replace(/^\s*>\s?/gm, '');
    text = text.replace(/^\s*[-*+]\s+/gm, '');
    text = text.replace(/^\s*\d+\.\s+/gm, '');
    text = text.replace(/[*_~]{1,3}/g, '');
    text = text.replace(/[ \t]+\n/g, '\n');
    text = text.replace(/\n{3,}/g, '\n\n');
    return text.trim();
  }

  function splitLong(text, size, overlap) {
    const pieces = [];
    const step = Math.max(1, size - overlap);
    for (let start = 0; start < text.length; start += step) {
      pieces.push(text.slice(start, start + size).trim());
      if (start + size >= text.length) break;
    }
    return pieces.filter(Boolean);
  }

  function normalizeUrl(value) {
    let url = String(value || '').trim().replace(/\\/g, '/');
    if (!url) return '/';
    url = url.replace(/index\.html$/, '');
    if (!url.startsWith('/')) url = '/' + url;
    if (!url.endsWith('/')) url += '/';
    return url.replace(/\/{2,}/g, '/').replace(':/', '://');
  }

  function slugFromUrl(url) {
    const slug = String(url || '')
      .replace(/^https?:\/\/[^/]+/i, '')
      .replace(/[^a-zA-Z0-9\u4e00-\u9fff]+/g, '-')
      .replace(/^-|-$/g, '');
    return slug || 'doc';
  }

  function normalizePost(input) {
    const tags = unique((input.tags || []).concat(input.categories || []).map(function (tag) {
      return String(tag || '').trim();
    }));
    return {
      title: String(input.title || '未命名').trim() || '未命名',
      date: String(input.date || '').trim(),
      url: normalizeUrl(input.url || input.path || ''),
      tags: tags,
      text: input.text || input.markdown || ''
    };
  }

  function chunkDocument(doc, options) {
    const settings = options || {};
    const size = settings.size || 380;
    const overlap = settings.overlap || 50;
    const plain = stripMarkdown(doc.text);
    const paragraphs = plain.split(/\n+/).map(function (part) {
      return part.trim();
    }).filter(Boolean);
    const blocks = [];
    let buffer = '';

    function pushBuffer() {
      const next = buffer.trim();
      if (next.length >= 8) blocks.push(next);
      buffer = '';
    }

    paragraphs.forEach(function (paragraph) {
      if (paragraph.length > size) {
        pushBuffer();
        splitLong(paragraph, size, overlap).forEach(function (piece) {
          if (piece.length >= 8) blocks.push(piece);
        });
        return;
      }
      const candidate = buffer ? buffer + '\n' + paragraph : paragraph;
      if (candidate.length > size) pushBuffer();
      buffer = buffer ? buffer + '\n' + paragraph : paragraph;
    });
    pushBuffer();

    const url = normalizeUrl(doc.url);
    return blocks.map(function (text, index) {
      return {
        id: slugFromUrl(url) + '-' + (index + 1),
        title: doc.title,
        url: url,
        date: doc.date,
        tags: doc.tags,
        text: text
      };
    });
  }

  function buildKnowledge(posts, options) {
    const chunks = [];
    const seen = new Set();
    (posts || []).forEach(function (input) {
      if (!input || input.knowledge === false) return;
      const post = normalizePost(input);
      if (seen.has(post.url)) return;
      seen.add(post.url);
      chunkDocument(post, options).forEach(function (chunk) {
        chunks.push(chunk);
      });
    });
    return {
      version: 1,
      postCount: seen.size,
      chunkCount: chunks.length,
      chunks: chunks
    };
  }

  return {
    tokenize: tokenize,
    stripMarkdown: stripMarkdown,
    normalizeUrl: normalizeUrl,
    normalizePost: normalizePost,
    chunkDocument: chunkDocument,
    buildKnowledge: buildKnowledge
  };
});
