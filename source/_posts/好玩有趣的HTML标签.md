---
title: 好玩有趣的HTML标签
tags: []
categories:
  - []
  - []
sticky: 2
date: 2023-08-09 10:38:23
keywords:
description:
---

我发现很多前端开发工程师会自己基于成熟的 ui 库开封装一些组件，而不是使用原始的 HTML。希望本文能为你的项目带来些新思路。

下面列举些 9 个有趣的 HTML 标签和属性，也希望你来补充些，请留言告诉我。

<!-- more -->

### 1. Progress bar 进度条

```html
<progress value="32" max="100">32%</progress>
```

![](1.webp)

### 2. Expansion panel (折叠面板)

```html
<details>
  <summary>Global Goals</summary>
  <p>
    The Global Goals are a set of 17 commitments made by 193 world leaders, to
    end extreme poverty, inequality, and climate change by 2030..
  </p>
</details>
```

![](2.gif)

### 3. Dialog 对话框

为网站添加对话框的语义方法。但在我看来，原生的 HTML 元素要逊色于用户界面库中的现成组件

```html
<dialog open>
  <p>Greetings, one and all!</p>

  <button>Close</button>
</dialog>
```

![](3.webp)

### 4. Color selection 颜色选择器

```js
<input type="color">
```

![](4.gif)

### 5. Base url

<base> HTML 标签指定文档中所有 URL 的基础 URL
```js
<base href="https://leonid-shvab.web.app/">

<a href="contacts">contacts</a>
<a href="blog/000">blog</a>
```

### 6. Lazy loading 懒加载

懒加载的本地实现。只需添加 loading="lazy" 属性，就能在网络中逐一加载图片。该功能与浏览器的兼容性较弱。但就未来而言，它是懒加载的一个很好的解决方案

```html
<img  loading="lazy" src="1.jpg" height="400px" width="400px">
<img  loading="lazy" src="2.jpg" height="400px" width="400px">
<img  loading="lazy" src="3.jpg" height="400px" width="400px">
```
![](6.gif)

### 7. Calendar 日历

原生日历见过吗？

```js
<input type="date">
```
![](7.webp)

### 8. Single range 数字区间
```js
<input type="range" min="0" max="50">
```
![](8.gif)

### 9. Content editable

一个有趣的属性，可以编辑文本块

```html
<p contenteditable="true">
  You can edit this block of text.
</p>
```
![](9.gif)

> 原文链接：https://medium.com/@leonidshvab1996/interesting-html-tags-89ecc04cb2a9

