---
title: Uniapp如何实现持续定位，全程录音功能
sticky: 2
date: 2023-03-10 15:18:08
tags:
  - uniapp
  - app
  - vue

categories:
  - uniapp

keywords: uniapp, 应用, app, vue, 后台运行，保活
description: uniapp如何实现持续定位，全程录音功能, uniapp开发, 应用, app, vue开发, 开发总结, 后台运行，保活
---

持续定位和全程录音都需要息屏运行，切后台运行的应用保活。说到保活，这里博大精深。就不展开说了，本着对用户负责的态度开发一款好产品，在用户允许的前提下，提高用户体验。这里介绍启动前台 Service 的技巧。

<!-- more -->

### 添加本地插件

在根目录下创建文件夹【nativeplugins】，把 [https://github.com/jeawy/UniPlugin-Hello-AS](https://github.com/jeawy/UniPlugin-Hello-AS) 中 zjw-frontservice 文件夹放进去。

![](3.png)

manifest.json 点开，选择本地插件，把此插件添加进去

![](2.png)

### 制作自定义基座

编辑器中选中：运行 -> 选择【运行到安卓模拟机】-> 选择【制作自定义调试基座】

![](4.png 'w50')

### 运行到真机

![](1.jpg 'w50')

其他可操作的功能：
退出时，友好的提示用户，离开此应用的话，会导致服务中断，可以提供选择到后台运行的选项

main.js

```js
// #ifdef APP-PLUS
<view class="modal-footer">
 <text>有任务在进行中，是否退出？ </text>
</view>
<view class="modal-footer">
  <text @click.stop="confirm">后台运行</text>
  <text @click.stop="cancel">取消</text>
  <text @click.stop="exit">退出</text>
</view>

// methods
confirm(){
  let main = plus.android.runtimeMainActivity()
  main.moveTaskToBack(false);
}
exit(){
  plus.runtime.quit();
}
cancel{
  // 模态框消失
}
// #endif
```

### 开发代码

```vue
<script>
const frontservice = uni.requireNativePlugin('zjw-frontservice');
const recorderManager = uni.getRecorderManager();
const innerAudioContext = uni.createInnerAudioContext();

innerAudioContext.autoplay = true;

export default {
  data() {
    return {
      voicePath: '',
    };
  },
  onLoad() {
    let self = this;
    recorderManager.onStop(function (res) {
      console.log('recorder stop' + JSON.stringify(res));
      self.voicePath = res.tempFilePath;
    });
  },
  methods: {
    stop() {
      frontservice.stop({}, (result) => {
        modal.toast({
          message: 'closed',
          duration: 1.5,
        });
      });
    },
    start() {
      frontservice.start(
        {
          title: '请不要关闭此固定通知栏',
          content: '正在定位...',
          delaysec: 2000,
          isIgnoringBattery: false, //不开启电池优化
        },
        (result) => {
          console.log(result);
          // 录音代码
          this.startRecord();
        }
      );
    },
    startRecord() {
      // 授权录音权限
      let env = uni.getSystemInfoSync().platform;
      permision
        .requestAndroidPermission('android.permission.RECORD_AUDIO')
        .then((e) => {
          if (e === -1) {
            uni.showToast({
              title: '您已经永久拒绝录音权限，请在应用设置中手动打开',
              icon: 'none',
            });
          } else if (e === 0) {
            uni.showToast({
              title: '您拒绝了录音授权',
              icon: 'none',
            });
          } else if (e === 1) {
            this.show = true;
            console.log('开始录音');

            recorderManager.start();

            console.log('开始定位');
            uni.getLocation({
              type: 'wgs84',
              success: function (res) {
                console.log('当前位置的经度：' + res.longitude);
                console.log('当前位置的纬度：' + res.latitude);
              }
            });
          } else {
            uni.showToast({
              title: '授权返回值错误',
              icon: 'none',
            });
          }
        })
        .catch((err) => {
          uni.showToast({
            title: '拉起录音授权失败',
            icon: 'none',
          });
        });
    },
    // 上传录音文件
    uploadRecord() {
      uni.showLoading();
      uni.uploadFile({
        url, '地址',
        filePath: this.voicePath, //录音结束后返回的临时路径
        name: 'file', // 文件对应的 key值对象名称
        header: {
          'Content-Type': 'multipart/form-data',
          token: 'token', //token信息
        },
        success: (res) => {
          uni.hideLoading();
          console.log('result', result);
        },
        fail: (res) => {
          uni.hideLoading();
          uni.showToast({
            title: '失败',
            icon: 'none',
          });
        },
      });
    },
  },
};
</script>
```

### 其他阅读

- [Android 进程保活（如何尽可能避免 APP 被杀死）
  ](https://blog.csdn.net/u013914309/article/details/123919244?spm=1001.2101.3001.6650.2&utm_medium=distribute.pc_relevant.none-task-blog-2%7Edefault%7ECTRLIST%7ERate-2-123919244-blog-103643227.pc_relevant_multi_platform_whitelistv4&depth_1-utm_source=distribute.pc_relevant.none-task-blog-2%7Edefault%7ECTRLIST%7ERate-2-123919244-blog-103643227.pc_relevant_multi_platform_whitelistv4&utm_relevant_index=3)
