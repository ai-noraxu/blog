(function (root, factory) {
  const textApi = root.KbText || require('./text');
  const api = factory(textApi);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.KbBm25 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (textApi) {
  'use strict';

  function termFrequencies(tokens) {
    const table = new Map();
    tokens.forEach(function (token) {
      table.set(token, (table.get(token) || 0) + 1);
    });
    return table;
  }

  function buildIndex(chunks) {
    const docs = (chunks || []).map(function (chunk) {
      const tokens = textApi.tokenize([
        chunk.title,
        chunk.title,
        (chunk.tags || []).join(' '),
        chunk.text
      ].join('\n'));
      return {
        chunk: chunk,
        tf: termFrequencies(tokens),
        dl: tokens.length || 1
      };
    });
    const df = new Map();
    docs.forEach(function (doc) {
      doc.tf.forEach(function (_, token) {
        df.set(token, (df.get(token) || 0) + 1);
      });
    });
    const total = docs.reduce(function (sum, doc) {
      return sum + doc.dl;
    }, 0);
    return {
      docs: docs,
      df: df,
      avgdl: docs.length ? total / docs.length : 0,
      n: docs.length,
      k1: 1.2,
      b: 0.75
    };
  }

  function uniqueTokens(query) {
    const seen = new Set();
    const tokens = [];
    textApi.tokenize(query).forEach(function (token) {
      if (seen.has(token)) return;
      seen.add(token);
      tokens.push(token);
    });
    return tokens;
  }

  function scoreDocument(index, doc, queryTokens) {
    let score = 0;
    queryTokens.forEach(function (token) {
      const frequency = doc.tf.get(token) || 0;
      if (!frequency) return;
      const docFrequency = index.df.get(token) || 0;
      const idf = Math.log(1 + (index.n - docFrequency + 0.5) / (docFrequency + 0.5));
      const denominator = frequency + index.k1 * (1 - index.b + index.b * doc.dl / index.avgdl);
      score += idf * (frequency * (index.k1 + 1)) / denominator;
    });
    return score;
  }

  function search(index, query, limit) {
    if (!index || !index.n) return [];
    const queryTokens = uniqueTokens(query);
    if (!queryTokens.length) return [];
    const size = Math.max(1, Math.min(Number(limit) || 4, 8));
    return index.docs.map(function (doc) {
      return {
        chunk: doc.chunk,
        score: scoreDocument(index, doc, queryTokens)
      };
    }).filter(function (hit) {
      return hit.score > 0;
    }).sort(function (left, right) {
      return right.score - left.score;
    }).slice(0, size);
  }

  return {
    buildIndex: buildIndex,
    search: search
  };
});
