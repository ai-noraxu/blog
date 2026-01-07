---
title: Gitpod在线IDE
sticky: 2
date: 2022-12-19 12:42:48
tags: 工具
categories: 工具
keywords: Gitpod在线IDE
description: Gitpod在线IDE
---

如今，大家陆陆续续的都在家办公了，大家有没有发现，我们平时都是先安装好开发环境，下载 node,git,nvm 等，然后 git clone 项目，提交代码，大家各自严重依赖自己的本地开发环境。现在就有这一款这个工具，可以在浏览器上编辑推送代码，不用自己安装前端环境，随用随走。

<!-- more -->

在线办公，我相信这个是未来的趋势。

与传统的云和桌面 IDE 不同，Gitpod 能够理解环境并自动准备 IDE。

从官网介绍，Gitpod 是一个基于 Chorom Cloud 平台的在线 IDE，它可以快速的启动一个基于大多数流行语言的开发环境，并且可以很顺畅的进行开发。

如果你已经非常熟练使用 VS Code 进行开发的话，那么使用 Gitpod 将会无比的简单，因为从书写规范来说，这仅仅是 VS Code 的插件化扩展。

下面看一看如何使用 gitpod。

首先需要通过 OAuth 在 Github 授权 Gitpod 访问你的 Github 账号。

对于任何一个 Github 项目，只需要在前面添加：
```
https://gitpod.io#
```
![](1.png)

也可以安装插件
```
https://chrome.google.com/webstore/detail/gitpod-always-ready-to-co/dodmmooeoklaejobgleioelladacbeki
```
![](2.png)


就可以在 gitpod 中打开我的项目。

![](3.png)


Gitpod 是一款开源产品，所以是完全可以在组织内部进行私有化部署服务的，这样就可以在私有代码仓库中使用上这款工具。

因为 Gitpod 是基于 VS Code、Docker 和 Kubernetes 等 OSS 技术，所以它熟悉、全面、可扩展且易于使用，但是也存在某些问题，基于浏览器，是不是内存和网络必然也是限制。大家可以说说你的看法。
