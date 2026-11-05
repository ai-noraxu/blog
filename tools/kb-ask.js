'use strict';

const fs = require('fs');
const path = require('path');
const { buildKnowledge } = require('../source/js/kb/text');
const { buildIndex } = require('../source/js/kb/bm25');
const { runAgent } = require('../source/js/kb/agent');

const root = path.join(__dirname, '..');

function unquote(value) {
  const text = String(value || '').trim();
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
    return text.slice(1, -1);
  }
  return text;
}

function loadPosts() {
  const dir = path.join(root, 'source/_posts');
  return fs.readdirSync(dir).filter(function (name) {
    return name.endsWith('.md');
  }).map(function (name) {
    const raw = fs.readFileSync(path.join(dir, name), 'utf8');
    const front = (raw.match(/^---[\s\S]*?---/) || [''])[0];
    const title = unquote((front.match(/^title:\s*(.*)$/m) || [])[1] || name.replace(/\.md$/, ''));
    const date = unquote((front.match(/^date:\s*(.*)$/m) || [])[1] || '').slice(0, 10);
    const inlineTags = (front.match(/^tags:\s*\[(.*)\]\s*$/m) || [])[1] || '';
    const tags = inlineTags.split(',').map(function (tag) {
      return unquote(tag);
    }).filter(Boolean);
    return {
      title: title,
      date: date,
      url: '/posts/' + encodeURIComponent(name) + '/',
      tags: tags,
      text: raw.replace(/^---[\s\S]*?---/, '')
    };
  });
}

function loadIndex() {
  const indexFile = path.join(root, 'public/knowledge/index.json');
  if (fs.existsSync(indexFile)) {
    const knowledge = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
    return buildIndex(knowledge.chunks || []);
  }
  const knowledge = buildKnowledge(loadPosts());
  return buildIndex(knowledge.chunks);
}

async function main() {
  const question = process.argv.slice(2).join(' ').trim();
  if (!question) {
    console.error('用法: node tools/kb-ask.js 你的问题');
    process.exit(1);
  }
  const result = await runAgent({
    question: question,
    index: loadIndex(),
    siteName: '戎码一生'
  });
  console.log(result.answer);
  if (result.citations.length) {
    console.log('\n参考文章');
    result.citations.forEach(function (cite) {
      console.log('- ' + cite.title + '  ' + cite.url);
    });
  }
}

if (require.main === module) {
  main().catch(function (error) {
    console.error(error && error.message ? error.message : error);
    process.exit(1);
  });
}

module.exports = { loadPosts: loadPosts };
