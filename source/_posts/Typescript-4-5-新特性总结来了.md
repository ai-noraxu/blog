---
title: Typescript 4.5 | 新特性总结来了
tags: []
categories:
  - []
  - []
sticky: 2
date: 2023-07-27 14:43:19
keywords:
description:
---

Typescript 4.5 提供了许多有用的功能。我们应该花些时间了解这些功能，以便在日常编码中加以利用，提高代码质量。这些功能有助于优化代码，提高代码的可读性和可维护性。

<!-- more -->

![](1.webp)

### 将模板字符串类型作为判别因素

该功能使 Typescript 能够识别并成功地对以模板字符串作为类型的值进行类型检查。下面是一个示例：
![](2.webp)

使用 Typescript4.4 或更旧版本时，上述代码的类型检查会失败，但现在使用 Typescript4.5 可以成功进行类型检查。


### 禁用导入省略

在某些情况下，TypeScript 无法检测到您正在使用导入。例如，下面的代码

```js
import { Animal } from "./animal.js";
eval("console.log(new Animal().isDangerous())");

```






