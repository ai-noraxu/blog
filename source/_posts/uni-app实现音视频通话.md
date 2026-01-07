---
title: 如何在uniapp快速实现一对一音视频通话应用
tags:
  - uniapp
  - app
  - vue
sticky: 2
keywords: uniapp, 应用, app, vue
description: uni-app如何集成实现音视频通话, 如何在uniapp快速实现一对一音视频通话应用, uniapp开发, 应用, app, vue开发, 开发总结
date: 2022-10-08 15:25:28
categories:
  - uniapp
---

需求：用户 A 和用户 B，通过摄像头，可以实现一对一、多对多的音视频互动直播。

其原理是进入同一个频道即可发布自己的音视频流并自动订阅其他用户的音视频流，进而实现音视频通话。
我们采用 uniapp+第三方 anyRTC 集成。并且 anyRTC 提供每月免费赠送 1 万分钟实时音频、anyRTC 提供 rtm 服务。

<!-- more -->

### 如何集成

- 官网注册https://www.anyrtc.io/ 创建 anyRTC 账号

- 登录控制台，创建项目获取 appId

- 下载最新的 uniapp 开发软件：HBuilderX

- 前往插件市场下载：[`anyRTC音视频SDK插件`](https://ext.dcloud.net.cn/plugin?id=3661)

- 配置：打开 manifest.json 文件，选择 App 原生插件配置 => 远端插件

- 作自定义调试基座（采用云端插件或者本地）

- 真机模拟，开发

### demo 展示

![](https://pic1.imgdb.cn/item/6341253e16f2c2beb16c0a68.jpg)

### 后台数据统计

![](https://pic1.imgdb.cn/item/6341253e16f2c2beb16c0a78.png)

![](https://pic1.imgdb.cn/item/6341253e16f2c2beb16c0a6c.png)
