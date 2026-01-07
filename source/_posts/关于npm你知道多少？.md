---
title: 关于npm你知道多少？
tags: [npm]
categories:
  - [npm]
  - [JavaScript]
sticky: 2
date: 2023-06-27 15:26:06
keywords: npm,node.js，包管理器
description: npm是Node.js的包管理器，用于安装、管理和共享JavaScript代码包。它是Node.js生态系统中最受欢迎的工具之一。
---

npm是Node.js的包管理器，用于安装、管理和共享JavaScript代码包。它是Node.js生态系统中最受欢迎的工具之一。

<!-- more -->

### 打开一个软件包的文档页面

如果你想看下lodsh深拷贝的使用方法，你会怎么做？打开谷歌/百度搜索下吗？

事实上，npm可以帮助你快速实现。你只需要运行npm docs [package]就可以直接打开package的文档

![](kod.png 'w50')

### 打开一个软件包的GitHub repo

想知道一个包的源代码，我可以只在github上搜索包的名字吗？

答案是否定的，npm可以帮助你快速打开一个包的GitHub repo


![](kod(1).png 'w50')

### 检查软件包是否有过时的依赖


在你的项目中运行npm outdated命令，它将检查所有软件包的当前版本、所需版本和最新版本。

![](kod(2).png 'w50')

![](2.png)
### 查看一个软件包的所有历史版本

你知道如何查看一个软件包的所有历史版本吗？

是的，我们可以通过npm的在线网站做到这一点。https://www.npmjs.com/package/lodash?activeTab=versions
![](1.png)
但是还有更简单的办法：
![](kod(3).png 'w50')
![](3.png)

### 在你的项目中寻找有风险的包

npm audit 允许开发人员分析复杂的代码，并查明特定的漏洞和缺陷。

npm audit fix 检测项目依赖中的漏洞并自动安装需要更新的有漏洞的依赖，而不必再自己进行跟踪和修复。
![](kod(4).png 'w50')

![](1.webp)

### 查看npm包的细节

好吧!也许这个命令不是很有用，但你可以用它来了解一个软件包的很多情况，如它的作者、联系信息等。

![](kod(5).png 'w50')

![](4.png)

### npm xmas

当你运行npm xmas时，你会看到一棵圣诞树。
![](kod(6).png 'w50')
![](5.png)


希望本文对你有用，并给你带来会心一笑。如果你有任何问题或建议，请在下面留言。

> 原文链接：https://javascript.plainenglish.io/as-a-front-end-engineer-8-useful-npm-coding-techniques-that-you-should-use-bc30b8503ba4