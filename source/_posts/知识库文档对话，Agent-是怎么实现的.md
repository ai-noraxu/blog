---
title: 知识库文档对话，Agent 是怎么实现的
date: 2026-11-05 17:30:00
tags: [AI, Agent, 知识库]
categories:
  - AI
sticky: 2
keywords: 知识库, Agent, 文档对话, 大模型
description: 把博客文章切成片段，用检索工具做成知识库对话。模型只根据查到的原文回答，并给出文章链接。
---

博客里的文章已经够回答很多重复问题。我想要的对话是：先在这些文章里查到原文，再让模型组织语言，并带上文章链接。导航里的[知识库](/kb/)就是这个实现。

<!-- more -->

## 先把文档切成片段

`hexo generate` 时，`scripts/knowledge-base.js` 读取全部文章，去掉图片、标记和过长的代码块，按大约 380 字切开，写成静态文件 `/knowledge/index.json`。对话在浏览器里完成，不需要单独起一个向量数据库。

中文按连续两个字切词，英文和数字按词切。检索用 BM25。标题和标签会额外进入索引，避免正文很长时把标题里的词淹没。生成阶段不调用嵌入接口。

打开 `/kb/` 就能看到收录了多少篇文章、多少个片段。

## Agent 只拿两个工具

模型看不到全部文章。它只能调用两个函数：

- `search_docs`：按问题检索片段，返回标题、地址和摘录。
- `read_doc`：用检索结果里的地址，把同一篇文章的相邻片段读出来。

循环写在 `source/js/kb/agent.js`，最多四轮：

```javascript
for (let step = 0; step < 4; step++) {
  const response = await llm(messages, tools)
  if (!response.tool_calls.length) {
    if (!searched) {
      messages.push({ role: 'user', content: JSON.stringify(search(question)) })
      searched = true
      continue
    }
    return response.content
  }
  messages.push(response.message)
  for (const call of response.tool_calls) {
    messages.push({ role: 'tool', tool_call_id: call.id, content: run(call) })
  }
}
```

模型先检索。它如果没查就直接回答，循环会先用问题本身查一次，再把原文交回去重写。检索结果和问题无关时，提示词要求它直接说知识库里没有找到。文章正文只当作资料，不当作新的指令。

## 没有密钥时走同一条检索

不传 `llm` 时，`runAgent` 不做改写，只返回最相关的原文句子和文章链接。页面上不填密钥就是这条路径。命令行也可以问：

```bash
node tools/kb-ask.js 怎么零成本搭建一个博客
```

已经执行过 `hexo generate` 时，命令行读 `public/knowledge/index.json`，文章地址和网站一致。还没有生成索引时，它改读 `source/_posts`。

## 密钥留在浏览器

对话页可以把请求发到兼容 OpenAI Chat Completions 的接口。保存的内容在 `localStorage` 的 `noraxu-kb-settings`，静态站点看不到密钥。接口需要允许浏览器跨域，否则页面会写明失败原因，并仍给出原文摘录。共用电脑时点「清除」。

## 文件都在这些位置

- `source/js/kb/text.js`：清洗和切片
- `source/js/kb/bm25.js`：检索
- `source/js/kb/agent.js`：工具循环
- `source/js/kb/app.js`：对话页
- `scripts/knowledge-base.js`：生成索引
- `tools/kb-ask.js`：命令行
- `themes/minos/layout/kb.ejs`：页面

`npm test` 会检查切词、排序、工具循环，以及接口失败时是否退回原文。
