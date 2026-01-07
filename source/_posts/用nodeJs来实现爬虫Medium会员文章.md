---
title: 用NodeJs来实现爬虫Medium会员文章
sticky: 2
date: 2023-05-25 16:09:56
tags: [NodeJs, eggJs, Puppeteer, vercel, nextjs]
categories: 
- [NodeJs]
- [eggJs]
- [nextjs]
- [Puppeteer]
- [vercel]

keywords: 前端开发，NodeJs开发, eggJs开发， puppeteer, nextjs, vercel
description: 前端开发，NodeJs开发, eggJs开发， puppeteer, nextjs, vercel
---
背景：大名鼎鼎的Medium平台, 首先需要注册，使用邮箱注册用户，分为免费用户和付费会员，免费用户每个月可以免费查看三篇文章，会员可以查看所有的优质文章，费用 5 Dollar / Month 或者 50 Dollar / Year。

![](./1.png)

关于爬虫，之前写过一篇比较[`入门`](https://www.noraxu.online/f0142a5f6230/)的文章 (传送门：https://www.noraxu.online/f0142a5f6230/)

今天接着介绍

<!-- more -->

### 分析页面

![](./2.png)

这里是我们目标页面，按下F12, 或者右击【检查】, 看到它的html页面结构如下图，h2标签是文章标题

![](./3.png)

### 抓取列表页面

```js
// 页面抓取

const chromium = require('chrome-aws-lambda');

async pageOne(tag) {
  const { app } = this;
  // 浏览器

  const main = await chromium.puppeteer.launch(app.config.puppeteer.config);
  browser = await main.createIncognitoBrowserContext();
  // 打开标签页tab
  const page = await browser.newPage();
  await page.setUserAgent(app.config.puppeteer.agent);
  // 拦截不要的文件加载，速度更快
  await page.setRequestInterception(true);
  page.on('request', req => {
    if ([ 'image', 'stylesheet', 'font' ].includes(req.resourceType())) {
      return req.abort();
    }
    return req.continue();
  });

  // goto我们目标页面
  await page.goto(`https://medium.com/tag/javascript`, {
    waitUntil: 'domcontentloaded',
  });
  // 等待我们页面加载完成
  await page.waitForSelector('article');

  // 生成图片
  // await page.screenshot({
  //   path: 'images/' + tag + '.png',
  //   fullPage: true,
  // });

  // 遍历页面
  const hotels = await page.$$eval('article', anchors => {
    return anchors.map(anchor => {
      const item = anchor.querySelector("a[aria-label='Post Preview Title']");
      const img = anchor.querySelector('img');
      const author = anchor.querySelector("div[style='flex: 1 1 0%;']") || anchor.querySelector("div[style='flex:1']");

      const one = {
        href: (item.href), // 文章链接
        title: item.querySelector('h2').innerText, // 标题
        content: item.querySelector('p').innerText, // 文章缩略图
        thumb: img.src, // 作者头像
        author: (author.querySelector('a').href), // 作者主页地址
        authorName: author.querySelector('p').innerText, // 作者名称
      };
      return one;
    });
  });
  await page.close();
  return hotels;
}
```

```js 
// config.default.js文件配置
config: {
  // headless: false,
  // product: 'firefox',
  // executablePath: 'C:\\Program Files\\Mozilla Firefox\\firefox.exe',
  // executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ignoreHTTPSErrors: true,
  devtools: false,
  args: [
    '--disable-blink-features=AutomationControlled',
    // '--blink-settings=imagesEnabled=false',
    // '--proxy-server="direct://"',
    // '--proxy-bypass-list=*',
    '–no-first-run',
    '–no-zygote',
    '–single-process',
    '--no-sandbox', // 沙盒模式
    '--disable-setuid-sandbox', // uid沙盒
    '--disable-dev-shm-usage', // 创建临时文件共享内存
    '--disable-accelerated-2d-canvas', // canvas渲染
    '--disable-gpu', // GPU硬件加速
  ],
  dumpio: false,
  // defaultViewport: {
  //   width: 1024,
  //   height: 1024,
  //   deviceScaleFactor: 1,
  // },
},
```

抓取结果打印出来

![](./4.png)

### 抓取会员详情页


```js
async detailOne(site) {、
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--proxy-server=PROXY_SERVER_ADDRESS']
  });
  const page = await browser.newPage();

  // 有些网站也会根据浏览器发送到请求头判断访问者是真实用户还是爬虫，
  // 这时候我们就可以通过设置 User-Agent 来防止被网站限制访问
  // 实现: 随机生成agent

  const userAgent =
    'Mozilla/5.0(WindowsNT10.0;Win64;x64)AppleWebKit/537.36(KHTML,likeGecko)Chrome/' +
    59 +
    Math.round(Math.random() * 10) +
    '.0.3497.' +
    Math.round(Math.random() * 100) +
    'Safari/537.36';
  await page.setUserAgent(userAgent);

 //拦截图片，样式，脚本，字体加载，速度快很多
  await page.setRequestInterception(true);
  page.on('request', req => {
    if (
      [ 'javascript', 'image', 'stylesheet', 'font' ].includes(
        req.resourceType()
      )
    ) {
      return req.abort();
    }
    return req.continue();
  });

  // 设置动态代理
  await page.authenticate({
    username: 'xxxx',
    password: 'xxxx',
  });

  await page.goto(site, {
    waitUntil: 'domcontentloaded',
  });

  await page.waitForSelector('article');

  const detail = await page.$eval('article', el => el.innerHTML);
  console.log('detail: ', detail);

  await page.close();
  return {
    detail,
  };
}

```

### 数据库mysql保存

数据库挂载

```js
 // {app_root}/app.js
module.exports = app => {
  app.beforeStart(async () => {
    // 从配置中心获取 MySQL 的配置
    const mysqlConfig = await app.configCenter.fetch('mysql');
    app.database = app.mysql.createInstance(mysqlConfig);
  });
};

```

保存数据

```js
await app.mysql.insert('medium', {
  uid: item.uid,
  href: item.href,
  title: item.title,
  content: item.content,
  thumb: item.thumb,
  author: item.author,
  authorName: item.authorName,
  detail: item.detail,
})
```


### 定时任务来自动执行

```js
// schedule/publish.js
module.exports = {
  schedule: {
    immediate: true,
    interval: '1h',
    type: 'all',
  },
  async task(ctx) {
    await ctx.service.medium.getAllPost();
  },
};

```

### 成果

如果感兴趣请看我的成品：https://next-blog-three-hazel.vercel.app/post/javascript?page=1

![](./5.png)
内容自己学习，请勿传播。