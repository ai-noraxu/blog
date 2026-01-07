---
title: 我的 Obsidian 笔记跨设备同步方案
tags: [工具]
categories:
  - [工具]
  - []
sticky: 2
date: 2023-06-16 14:23:54
keywords: 工具, Obsidian, 笔记, 同步
description: 工具, Obsidian, 笔记, 同步
---

### 前言

<!-- more -->

在写这篇文章之前，我用过有道云笔记，简单的设计，后来写的东西越来越多，在一次深夜软件卡顿丢失了文档，反复纠结还是放弃了它，转向了印象笔记，印象强大很多，一直在用，用了很多年。

有图为证

![](4.png)

身边很多同事也在用，可以做清单，打卡，思维导图，md，ocr, 周边工具也很好用，浏览器插件，比如【剪藏】，就可以把网页完整收藏在笔记里。

![](5.png)

手机上看到不错的文章，就想收藏起来，直接发送链接至微信公众号也可以直接保存。这样在电脑上可以直接翻看，不会遗漏了。

![](1.jpg 'w50')

但是现在，家里设备越来越多，手机，pad，家里电脑，公司电脑，印象笔记限制设备登录，提醒次数越来越多，头疼不已，加上window版本的印象笔记ui设计的实在难以忍受了。加上口罩影响，我觉得极致简单，数据安全是首选。


<!-- 也有朋友说印象笔记会员也不贵，充个会员不香吗？没办法，我就是这种人，至少我觉得值得我价值投资我才会付费，不然一块钱也不干。

![](6.png) -->


本着就要折腾的原则，我决定去找一款最适合我的笔记，然后我选择了Obsidian，简单没有广告。很快我就下手了

![](0.png)

### 特点

1. 纯净，无广告
2. 编辑Markdown非常舒服
3. 双链和Tag来关联内容，知识点到片
4. 丰富插件，可自行定制化，适合爱倒腾的程序员
5. 数据存储安全，后续迁移至其他软件便捷



![](1.png)

个人免费，但是同步数据价格却。。。

![](7.png)

### 同步方案

先购入阿里OSS 
[`https://common-buy.aliyun.com/?commodityCode=ossbag&spm=5176.28061389.commonbuy2container.oss_rc_dp_cn_ZjqTabLinks_2.205b778bdeaezx`](https://common-buy.aliyun.com/?commodityCode=ossbag&spm=5176.28061389.commonbuy2container.oss_rc_dp_cn_ZjqTabLinks_2.205b778bdeaezx)，费用40G，5年45RMB，遇上优惠活动还有更低的折扣，很划算啦啦
当然你也可以选择腾讯云 COS。

![](8.png)

1. 进入OSS管理控制台 ，选择[创建Bucket]，填写Bucket名称 和 地域（地域选择离自己最近的地方）即可

![](9.png)

2. 跨域设置 - 选择创建规则， 并在 来源 填入如下信息

```
app://obsidian.md
capacitor://localhost
http://localhost
```
![](10.png)


3. 授权设置 - 右上角个人头像，AccessKey管理

使用子用户 AccessKey，创建一个用户 

成功护，复制下AccessKey ID 和 AccessKey Secret，页面关闭就无法再次获取了

![](11.png)

4. 给新建的用户授权 - 权限管理 -> Bucket授权策略

然后点击“新增授权”，在弹出页面选定子账号，授权操作选了“读/写”，”完全控制“

![](12.png)
 

### Obsidian 安装

官网点击下载：[`https://obsidian.md/`](https://obsidian.md/), 安装

### Obsidian 插件

1. 设置-选项-第三方插件-社区插件市场 点击浏览

2. 输入搜索：Remotely Save

3. 安装插件

![](14.png)

4. 启用插件

![](13.png)

5. 配置参数

![](15.png)

- 服务地址 对应 外网访问
- 区域 对应 ECS 的经典网络访问（内网）
- AccessKeyID 和 SecretAccessKey 对应刚刚让你复制的2个key
- BucketName 对应 阿里云OSS 内的bucket名字

6. 回到笔记，点击侧边栏的 Remotely Save 或在命令面板执行 Remotely Save: start sync，即可开始第一次同步

![](16.png)


![](2.png) 看到这个就同步成功了，前往oss看看，出现了你的笔记就OK了。

![](3.png)

至此就完成了。

### 推荐插件

如果你也喜欢用微信读书，一定要试试 obsidian-weread-plugin 这个插件。

![](18.png)
登录之后它可以帮你同步你在微信读书上做的笔记。

![](17.png)