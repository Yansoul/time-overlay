# 英文首页三个用途入口的对照测试（TM-15）

英文首页 `/` 的电脑端访客一半看到三个入口（`use_case_entry`），一半看到原来的首页（`control`）。
分组在服务端渲染时决定，所以不会先显示一版再换。`/` 本来就是每次请求现渲染、`no-store`，不会被缓存成同一版。

## 开关

开关是 Vercel Global Config（原名 Edge Config）里的一项：`home_use_case_entry`。
只有值为布尔 `true` 时测试才开启。没有连接 store、没有这一项、值是别的、300 毫秒内没读到、读取报错，一律显示旧版。

### 首次准备（发布 TM-15 之前做一次）

1. 在 Vercel 团队 `spongylabs` 建一个 store，例如 `time-overlay-flags`，先写入 `home_use_case_entry: false`。
2. 在 store 的 Projects 里连接 `time-overlay` 的 Production。Vercel 会自动加环境变量 `GLOBAL_CONFIG`（旧名 `EDGE_CONFIG` 也能识别）。
3. 按 `local-prebuilt-release.md` 发布。环境变量只对之后的部署生效，所以要先连接再发布。

读取按次计费，每百万次 3 美元，走现有 Vercel 账单。只有符合条件的电脑端首页访问才读一次。

### 开启和关闭

在 Vercel 的 Storage 页面把值改成 `true` 或 `false`，或者用命令：

```sh
vercel edge-config update time-overlay-flags --scope spongylabs \
  --patch '{"items":[{"operation":"upsert","key":"home_use_case_entry","value":false}]}'
```

不用发版。Vercel 标明最多 10 秒同步到全球，之后每次打开首页都是旧版，也不再上报 `exposure`。
已经打开的页面要刷新后才变。准确的上线时间就是把值改成 `true` 的时间。

## 谁参加

- 参加：电脑端浏览器打开英文 `/`。
- 不参加：手机、平板、其他语言、爬虫和自动化工具、认不出的浏览器。他们看旧版，不上报 `exposure`。
- 以电脑身份访问的 iPad 等触屏平板，服务端认不出来：入口由 CSS 直接隐藏，两组都不上报 `exposure`。

## 同一个人看到同一版

- 首次访问按“当天日期（UTC）+ IP + 浏览器”的哈希分组，哈希不保存、不上报。
- 非欧盟访客：PVUV 已经写了自己的 `_pv_id` 时，才写 Cookie `to_home_entry`（只存组名，30 天），以后一直是同一版。
- 欧盟、欧洲经济区、英国、瑞士，以及国家未知的访客：不写任何东西。同一天、同一网络和浏览器看到同一版；换一天或换网络会重新分，有一半机会看到另一版。
- 对数据的影响：PVUV 对这些访客也是每天换一个编号，隔天回来算新访客，所以 PVUV 里很少会出现“一个访客看到两版”。
  但同一个真人可能先后进两组，会让两组差距看起来偏小。读结果时可以按国家拆开核对。

## 事件（只发 PVUV）

- `exposure`：`experiment=home_use_case_entry`，`variant=control` 或 `use_case_entry`。页面可见后上报，每次页面加载最多一次，两组用同一段代码。
- `home_entry_clicked`：`entry=live`、`edit` 或 `popup`。
- `live_link_copied`、`popup_launched`、`export_started` 没有改动。入口只打开直播链接窗口、滚到导出按钮，不会替访客复制或导出。

## 测试时强制看某一版

- `https://timeoverlay.co/?home_entry=use_case_entry` 或 `?home_entry=control`，开关关着也能用。
- 强制访问不上报 `exposure` 和 `home_entry_clicked`，也不写分组 Cookie，所以不会进入 `get_experiment` 的结果。
- 其他事件（页面浏览、`live_link_copied` 等）照常上报。要完全不留数据，先用同一浏览器打开一次
  `https://timeoverlay.co/#pvuv-ignore`，之后这个浏览器不再向 PVUV 上报；`#pvuv-track` 恢复。
- 参数只对当前这次打开有效，点站内链接再回首页就不是强制访问了，所以在线上测试建议两个办法一起用。
