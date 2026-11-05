(function () {
  'use strict';

  var STORAGE_KEY = 'noraxu-kb-settings';
  var SUGGESTIONS = [
    '怎么零成本搭建一个博客？',
    '前端怎么接入 ChatGPT？',
    'Vue 项目怎么做监控 SDK？',
    'Obsidian 笔记怎么跨设备同步？'
  ];

  var root = document.getElementById('kb-app');
  if (!root || !window.KbText || !window.KbBm25 || !window.KbAgent) return;

  var meta = document.getElementById('kb-meta');
  var keyState = document.getElementById('kb-key-state');
  var log = document.getElementById('kb-log');
  var empty = document.getElementById('kb-empty');
  var form = document.getElementById('kb-form');
  var input = document.getElementById('kb-input');
  var send = document.getElementById('kb-send');
  var suggestions = document.getElementById('kb-suggestions');
  var baseInput = document.getElementById('kb-base');
  var modelInput = document.getElementById('kb-model');
  var keyInput = document.getElementById('kb-key');
  var state = { index: null, messages: [], busy: false };

  function readSettings() {
    try {
      var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function writeSettings(settings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }

  function currentSettings() {
    return {
      baseUrl: baseInput.value.trim() || 'https://api.openai.com/v1',
      model: modelInput.value.trim() || 'gpt-4o-mini',
      apiKey: keyInput.value.trim()
    };
  }

  function refreshKeyState() {
    var settings = readSettings();
    keyState.textContent = settings.apiKey
      ? '已保存密钥。提问时会调用「' + (settings.model || 'gpt-4o-mini') + '」。'
      : '还没有密钥。提问会返回原文摘录和文章链接。';
  }

  function fillSettings() {
    var settings = readSettings();
    baseInput.value = settings.baseUrl || '';
    modelInput.value = settings.model || '';
    keyInput.value = settings.apiKey || '';
    refreshKeyState();
  }

  function setBusy(busy) {
    state.busy = busy;
    send.disabled = busy;
    input.disabled = busy;
    send.textContent = busy ? '检索中…' : '发送';
  }

  function sanitizeUrl(url) {
    if (!url) return '';
    if (url.charAt(0) === '/' && url.charAt(1) !== '/') return url;
    if (/^https?:\/\//i.test(url)) return url;
    return '';
  }

  function appendInline(parent, text) {
    var pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
    var last = 0;
    var match;
    while ((match = pattern.exec(text))) {
      if (match.index > last) parent.appendChild(document.createTextNode(text.slice(last, match.index)));
      if (match[1]) {
        var href = sanitizeUrl(match[2]);
        if (!href) {
          parent.appendChild(document.createTextNode(match[0]));
        } else {
          var link = document.createElement('a');
          link.href = href;
          link.textContent = match[1];
          if (/^https?:/i.test(href)) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          }
          parent.appendChild(link);
        }
      } else {
        var strong = document.createElement('strong');
        strong.textContent = match[3];
        parent.appendChild(strong);
      }
      last = match.index + match[0].length;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }

  function renderAnswer(container, markdown) {
    var lines = String(markdown || '').split('\n');
    var list = null;
    var paragraph = [];

    function flushParagraph() {
      if (!paragraph.length) return;
      var element = document.createElement('p');
      appendInline(element, paragraph.join(' '));
      container.appendChild(element);
      paragraph = [];
    }

    lines.forEach(function (line) {
      var item = line.match(/^\s*[-*]\s+(.*)$/);
      if (item) {
        flushParagraph();
        if (!list) {
          list = document.createElement('ul');
          container.appendChild(list);
        }
        var li = document.createElement('li');
        appendInline(li, item[1]);
        list.appendChild(li);
        return;
      }
      if (!line.trim()) {
        flushParagraph();
        list = null;
        return;
      }
      list = null;
      paragraph.push(line.trim());
    });
    flushParagraph();
  }

  function modeLabel(mode) {
    if (mode === 'llm') return '大模型';
    if (mode === 'error') return '接口失败，已改用原文';
    return '原文摘录';
  }

  function traceText(item) {
    if (item.tool === 'search_docs') {
      if (!item.count) return '检索「' + (item.query || '') + '」，没有命中';
      var titles = (item.titles || []).filter(Boolean).join('、');
      return '检索「' + (item.query || '') + '」，命中 ' + item.count + ' 条' + (titles ? '：' + titles : '');
    }
    if (item.tool === 'read_doc') return '阅读《' + (item.title || item.url || '文章') + '》';
    if (item.tool === 'error') return '接口错误：' + (item.message || '');
    return item.message || item.tool || '';
  }

  function renderMessage(message) {
    var article = document.createElement('article');
    article.className = 'kb-msg ' + (message.role === 'user' ? 'is-user' : 'is-assistant');
    var who = document.createElement('div');
    who.className = 'kb-who';
    who.textContent = message.role === 'user' ? '我' : '知识库';
    article.appendChild(who);

    if (message.role === 'user') {
      var text = document.createElement('p');
      text.textContent = message.content;
      article.appendChild(text);
      return article;
    }

    if (message.pending) {
      var pending = document.createElement('p');
      pending.className = 'kb-pending';
      pending.textContent = '正在检索知识库…';
      article.appendChild(pending);
      return article;
    }

    var badge = document.createElement('div');
    badge.className = 'kb-badge' + (message.mode === 'error' ? ' is-error' : '');
    badge.textContent = modeLabel(message.mode);
    article.appendChild(badge);

    var body = document.createElement('div');
    body.className = 'kb-answer';
    renderAnswer(body, message.content);
    article.appendChild(body);

    if (message.citations && message.citations.length) {
      var cites = document.createElement('ul');
      cites.className = 'kb-cites';
      message.citations.forEach(function (cite) {
        var href = sanitizeUrl(cite.url);
        if (!href) return;
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = href;
        link.textContent = cite.title || href;
        item.appendChild(link);
        if (cite.date) {
          var time = document.createElement('span');
          time.textContent = cite.date;
          item.appendChild(time);
        }
        cites.appendChild(item);
      });
      article.appendChild(cites);
    }

    if (message.trace && message.trace.length) {
      var details = document.createElement('details');
      details.className = 'kb-trace';
      var summary = document.createElement('summary');
      summary.textContent = '查看检索过程（' + message.trace.length + '）';
      details.appendChild(summary);
      var list = document.createElement('ol');
      message.trace.forEach(function (item) {
        var step = document.createElement('li');
        step.textContent = traceText(item);
        list.appendChild(step);
      });
      details.appendChild(list);
      article.appendChild(details);
    }
    return article;
  }

  function paint() {
    var nodes = [];
    if (!state.messages.length && !state.busy) {
      empty.hidden = false;
      nodes.push(empty);
    } else {
      empty.hidden = true;
      state.messages.forEach(function (message) {
        nodes.push(renderMessage(message));
      });
      if (state.busy) nodes.push(renderMessage({ role: 'assistant', pending: true }));
    }
    log.replaceChildren.apply(log, nodes);
    var latest = log.lastElementChild;
    if (latest && state.messages.length && latest.scrollIntoView) {
      latest.scrollIntoView({ block: 'nearest' });
    }
  }

  function llmFromSettings() {
    var settings = readSettings();
    if (!settings.apiKey) return null;
    return window.KbAgent.createChatClient({
      baseUrl: settings.baseUrl || 'https://api.openai.com/v1',
      model: settings.model || 'gpt-4o-mini',
      apiKey: settings.apiKey
    });
  }

  async function ask(question) {
    var text = String(question || '').trim();
    if (!text || state.busy) return;
    if (!state.index) {
      meta.textContent = '知识库还没加载完成。';
      return;
    }
    var history = state.messages.filter(function (item) {
      return item.role === 'user' || item.role === 'assistant';
    }).map(function (item) {
      return { role: item.role, content: item.content };
    });
    state.messages.push({ role: 'user', content: text });
    input.value = '';
    setBusy(true);
    paint();
    try {
      var result = await window.KbAgent.runAgent({
        question: text,
        history: history,
        index: state.index,
        llm: llmFromSettings(),
        siteName: root.dataset.site || '戎码一生'
      });
      state.messages.push({
        role: 'assistant',
        content: result.answer,
        citations: result.citations || [],
        trace: result.trace || [],
        mode: result.mode
      });
    } catch (error) {
      state.messages.push({
        role: 'assistant',
        mode: 'error',
        content: error && error.message ? error.message : '提问失败',
        citations: [],
        trace: []
      });
    } finally {
      setBusy(false);
      paint();
      input.focus();
    }
  }

  suggestions.innerHTML = '';
  SUGGESTIONS.forEach(function (question) {
    var button = document.createElement('button');
    button.type = 'button';
    button.textContent = question;
    button.addEventListener('click', function () {
      ask(question);
    });
    suggestions.appendChild(button);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    ask(input.value);
  });

  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true }));
    }
  });

  document.getElementById('kb-save').addEventListener('click', function () {
    var settings = currentSettings();
    if (settings.apiKey && !/^https?:\/\//i.test(settings.baseUrl)) {
      keyState.textContent = '接口地址需要以 http:// 或 https:// 开头。';
      return;
    }
    if (!settings.apiKey) {
      localStorage.removeItem(STORAGE_KEY);
      refreshKeyState();
      return;
    }
    writeSettings(settings);
    refreshKeyState();
  });

  document.getElementById('kb-clear-key').addEventListener('click', function () {
    localStorage.removeItem(STORAGE_KEY);
    baseInput.value = '';
    modelInput.value = '';
    keyInput.value = '';
    refreshKeyState();
  });

  document.getElementById('kb-reset').addEventListener('click', function () {
    if (state.busy) return;
    state.messages = [];
    paint();
  });

  fillSettings();
  paint();

  fetch(root.dataset.index, { headers: { Accept: 'application/json' } })
    .then(function (response) {
      if (!response.ok) throw new Error('知识库索引不存在');
      return response.json();
    })
    .then(function (knowledge) {
      state.index = window.KbBm25.buildIndex(knowledge.chunks || []);
      meta.textContent = '已收录 ' + (knowledge.postCount || 0) + ' 篇文章，' + (knowledge.chunkCount || 0) + ' 个片段。';
    })
    .catch(function () {
      meta.textContent = '知识库没有加载成功。先在站点目录执行 hexo generate，再刷新这个页面。';
    });
})();
