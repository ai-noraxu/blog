'use strict';

const { buildKnowledge } = require('../source/js/kb/text');

function listNames(list) {
  if (!list) return [];
  const items = typeof list.toArray === 'function' ? list.toArray() : (Array.isArray(list) ? list : []);
  return items.map(function (item) {
    if (typeof item === 'string') return item.trim();
    return item && item.name ? String(item.name).trim() : '';
  }).filter(Boolean);
}

hexo.extend.generator.register('knowledge_base', function (locals) {
  const posts = locals.posts.toArray().filter(function (post) {
    return post.knowledge !== false;
  }).map(function (post) {
    const date = post.date && typeof post.date.format === 'function'
      ? post.date.format('YYYY-MM-DD')
      : '';
    return {
      title: post.title,
      date: date,
      url: post.path,
      tags: listNames(post.tags),
      categories: listNames(post.categories),
      text: post._content || ''
    };
  });
  const knowledge = buildKnowledge(posts);
  return {
    path: 'knowledge/index.json',
    data: JSON.stringify(knowledge)
  };
});
