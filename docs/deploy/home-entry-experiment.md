# 英文首页三个用途入口的对照测试（TM-15）

英文首页 `/` 的电脑端访客一半看到三个入口（`use_case_entry`），一半看到原来的首页（`control`）。
分组在服务端渲染时决定，所以不会先显示一版再换。`/` 本来就是每次请求现渲染、`no-store`，不会被缓存成同一版。

## 开关

开关是 Vercel Global Config（原名 Edge Config）里的一项：`home_use_case_entry`。
只有值为布尔 `true` 时测试才开启。没有连接 store、没有这一项、值是别的、300 毫秒内没读到、读取报错，一律显示旧版，也不上报 `exposure`。
代码用官方 SDK `@vercel/global-config` 读取，并关掉了 SDK 默认的“读取失败时沿用最多一周前的旧值”。

下面的命令按发布机上的 Vercel CLI 53.2.0 写，主命令是 `vercel edge-config`。新版 CLI 改名为 `vercel global-config`。

### 首次准备（发布 TM-15 之前做一次）

1. 建 store，先写成关闭：

   ```sh
   vercel edge-config add time-overlay-flags --scope spongylabs \
     --items '{"home_use_case_entry":false}'
   ```

2. 连接 `time-overlay` 的 Production：建一个只读令牌，把连接串存成环境变量 `GLOBAL_CONFIG`。
   整段一起运行，令牌只写进临时目录，用完即删，不会显示在屏幕上：

   ```sh
   (
     set -e; umask 077; dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT; cd "$dir"
     vercel link --yes --project time-overlay --scope spongylabs >/dev/null 2>&1
     vercel edge-config tokens time-overlay-flags --add time-overlay-production \
       --scope spongylabs --format json >token.json 2>/dev/null
     vercel edge-config items time-overlay-flags --key home_use_case_entry \
       --scope spongylabs --format json >item.json 2>/dev/null
     node -e '
       const fs = require("fs");
       const id = /"edgeConfigId":\s*"(ecfg_[a-z0-9]+)"/.exec(fs.readFileSync("item.json", "utf8"))[1];
       const token = /"token":\s*"([^"*…]+)"/.exec(fs.readFileSync("token.json", "utf8"))[1];
       fs.writeFileSync("connection", `https://global-config.vercel.com/${id}?token=${token}`);
     '
     vercel env add GLOBAL_CONFIG production --no-sensitive --yes \
       --scope spongylabs <connection >/dev/null 2>&1
     echo "GLOBAL_CONFIG 已加到 Production"
   )
   ```

   没看到最后一行就是没连上。不要把令牌或连接串贴进文档、聊天或日志。变量已经存在时命令会失败，先确认它指向哪个 store。
   也可以在 Vercel 网页的 Storage 里打开这个 store，在 Projects 里连接项目，由 Vercel 加同一个变量。两种做法选一种。
3. 按 `local-prebuilt-release.md` 发布。环境变量只对之后的部署生效，所以要先连接再发布。

费用走现有 Vercel 账单：读取每 100 万次 3 美元，写入每 100 次 1 美元。
只有符合条件的电脑端英文首页访问才读，每次访问读一次；每次开或关算一次写入。

### 开启和关闭

关闭用 `false`，开启用 `true`：

```sh
vercel edge-config update time-overlay-flags --scope spongylabs \
  --patch '{"items":[{"operation":"upsert","key":"home_use_case_entry","value":false}]}'
```

不用发版。多久生效没有书面保证：Vercel 文档只说写入同步到各区域最多 10 秒，没有说正在运行的服务端实例多久换成新值。
SDK 会优先读实例旁边的本地副本，所以每次改完都要按下面的办法确认。已经打开的页面要刷新后才变。

### 正式打开前必须先演练

发布后、正式打开前做一次，不通过就不能打开：

1. 记下开始时间（UTC）。运行 `check_home 1 old`，确认全部是旧版。
2. 改成 `true`，运行 `check_home 6`，确认变成新版。
3. 改成 `false`，记下写入完成的时间，马上运行 `check_home 30`（约 5 分钟）。
   **1 分钟内全部回到旧版，并且之后到第 5 分钟没有反弹，才算通过。** 中途停下（403 或页面不完整）不算通过，保持 `false`。
4. 记下结束时间（UTC），取最后一次还看到新版的时间，再加几分钟。

演练期间真实访客会进测试，产生少量 `exposure`。分析时要排除这段时间。PVUV 的 `get_experiment` 只能按天选，
所以演练和正式打开放在同一天时，分析从第二天开始，或者按记下的起止时间另外剔除。

不通过时：

1. 保持 `false`，立即重新发布当前版本，换掉所有实例，再确认全部是旧版。
2. 把 `src/lib/experiments/home-entry-server.ts` 的 `isHomeEntryEnabled` 改回直接请求开关地址（写法见提交 `3c8d8ff`），
   它不经过实例里的本地副本，代价是每次首页多一次网络请求，最多 300 毫秒。保留现在的失败日志。
3. 发布后从头再演练一次。

演练通过后再改成 `true`，确认全部是新版的时间就是正式上线时间。

### 确认真的生效

每次切换前后各跑第 2 步，对比结果：

1. 看存进去的值：

   ```sh
   vercel edge-config items time-overlay-flags --key home_use_case_entry --scope spongylabs
   ```

2. 看线上页面。先在终端里定义一次，之后运行 `check_home 轮数`，不写轮数就是 3 轮：

   ```sh
   check_home() {
     rounds=${1:-3}; want=${2:-}; round=1
     while [ "$round" -le "$rounds" ]; do
       dir=$(mktemp -d)
       for i in 1 2 3 4 5; do : >"$dir/$i.head"; : >"$dir/$i.html"; done
       seq 5 | xargs -P 5 -I{} curl -s --max-time 15 -D "$dir/{}.head" -o "$dir/{}.html" \
         -w '%{http_code}\n' "${SITE:-https://timeoverlay.co/}" \
         -H 'Cookie: to_home_entry=use_case_entry' \
         -A 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36' >"$dir/codes"
       ok=$(grep -c '^200$' "$dir/codes")
       blocked=$(grep -cE '^(403|429)$' "$dir/codes")
       full=0; new=0
       for page in "$dir"/*.html; do
         grep -q '<main id="tool"' "$page" && grep -q '</html>' "$page" || continue
         full=$((full + 1))
         if grep -q 'data-testid="home-use-case-entry"' "$page"; then new=$((new + 1)); fi
       done
       when=$(cat "$dir"/*.head | tr -d '\r' | sed -n 's/^[Dd]ate: //p' | tail -1)
       rm -rf "$dir"
       echo "$when 状态 200：$ok 正文完整：$full 新版：$new 旧版：$((full - new))"
       if [ "$blocked" -gt 0 ]; then echo "被防护拦下，已停止"; return 9; fi
       if [ "$ok" -ne 5 ] || [ "$full" -ne 5 ]; then echo "有页面没打开或不完整，已停止，这次不算"; return 4; fi
       if [ "$want" = old ] && [ "$new" -ne 0 ]; then echo "应该是旧版，却看到新版"; return 6; fi
       round=$((round + 1))
       if [ "$round" -le "$rounds" ]; then sleep 10; fi
     done
   }
   check_home
   ```

   每轮同时发 5 个请求，隔 10 秒再发下一轮。5 个都是 200 且正文完整时，开启后新版应是 5，关闭后应是 0，其他数字说明还没有全部生效。
   正文不完整不能当成旧版，所以命令会停下。时间取自响应头，不受本机时钟影响。

   - 不要加大并发或缩短间隔。2026-12-30 每轮 30 个连续发，约半分钟后就被 Vercel 自动防护拦下（403），过了二十多分钟才解除，
     同一网络出口的其他人也可能受影响。演练期间遇到 403，立刻把开关设回 `false`，等它自己解除，不要换出口继续测。
   - 命令带着新版的分组 Cookie，按老访客处理，固定看新版。它只能证明开关有没有生效，不能证明新旧版各占一半。
   - 不要用更换浏览器版本号的办法测分组，同一天这样测又被拦了一次。分组比例看 PVUV 里真实访客的 `exposure`。
   - 只能说明碰到的服务端实例已经换值，响应头看不出是哪个实例，不能证明全部都换了，所以要多跑几轮。
   - `curl` 不运行页面脚本，不会产生统计数据。

3. 开启后每轮新版不到 5，查读取失败的日志：

   ```sh
   vercel logs --project time-overlay --scope spongylabs --environment production \
     --since 1h --query "home-entry" --expand
   ```

   | 日志里的原因 | 处理 |
   | -- | -- |
   | `no store connected` | 没连接项目，或者连接后没有重新发布 |
   | `Unauthorized`、`Global Config not found` | 令牌或 store 不对，重新连接后再发布 |
   | `item missing or not true/false` | 缺这一项，或值写成了文字 `"true"` |
   | `TimeoutError` | 超过 300 毫秒没读到。偶尔出现没关系，一直出现要查 |

   同一种原因在每个服务端实例里最多 10 分钟记一条，日志不含访客信息。开关正常关闭时没有日志。
4. 开启一两个小时后，在 PVUV 的实验列表里确认 `home_use_case_entry` 两组都有 `exposure`，人数接近。
5. 关闭 1 分钟后仍有新版，说明有服务端实例还拿着旧值。重新发布当前版本，会换掉所有实例；或按发布文档回滚。然后再确认一次。

## 谁参加

- 参加：电脑端浏览器打开英文 `/`。
- 不参加：手机、平板、其他语言、爬虫和自动化工具、认不出的浏览器。他们看旧版，不上报 `exposure`。
- 以电脑身份访问的 iPad 等触屏平板，服务端认不出来：入口由 CSS 直接隐藏，两组都不上报 `exposure`。

## 同一个人看到同一版

- 首次访问按“当天日期（UTC）+ IP + 浏览器”的哈希分组，哈希不保存、不上报。
- 非欧盟访客：上报 `exposure` 时写 Cookie `to_home_entry`（只存组名，30 天），以后一直是同一版。每次访问都重写，重新算 30 天，
  因为 Safari 会把脚本写的 Cookie 缩短到 7 天。超过 7 天没来的 Safari 访客仍可能重新分组。
- 写之前必须确认 PVUV 的脚本这次已经运行，并且这次允许存储：除了有 `_pv_id`，它写的 `_pv_sid` 时间还要在本次打开页面之后。
  脚本还没运行时，等到 DOMContentLoaded，最晚到 load。PVUV 被拦截，或这次按无 Cookie 统计（例如时区在欧盟）时都不写，
  并删掉以前的分组，浏览器里留着旧的 `_pv_id` 也一样。`exposure` 不等这一步，照常上报。
- 欧盟、欧洲经济区、英国、瑞士，以及国家未知的访客：不写任何东西。同一天、同一网络和浏览器看到同一版；换一天或换网络会重新分，有一半机会看到另一版。
- 对数据的影响：PVUV 对这些访客也是每天换一个编号，隔天回来算新访客，所以 PVUV 里很少会出现“一个访客看到两版”。
  但同一个真人可能先后进两组，会让两组差距看起来偏小。读结果时可以按国家拆开核对。

## 事件（只发 PVUV）

- `exposure`：`experiment=home_use_case_entry`，`variant=control` 或 `use_case_entry`。页面可见后上报，每次页面加载最多一次，两组用同一段代码。
- `home_entry_clicked`：`entry=live`、`edit` 或 `popup`。同一个人可以点多次，分析时按访客去重，不要用次数算比例。
  编辑器加载完之前，同一个入口连点只报一次，点了以后滚动、点别处或按键会取消自动打开，但点击已经上报；“桌面悬浮”这时还不能点，不上报。
- `live_link_copied`、`popup_launched`、`export_started` 没有改动。入口只打开直播链接窗口、滚到导出按钮，不会替访客复制或导出。

## 测试时强制看某一版

- `https://timeoverlay.co/?home_entry=use_case_entry` 或 `?home_entry=control`，开关关着也能用。
- 强制访问不上报 `exposure` 和 `home_entry_clicked`，也不写分组 Cookie，所以不会进入 `get_experiment` 的结果。
- 其他事件（页面浏览、`live_link_copied` 等）照常上报。要完全不留数据，先用同一浏览器打开一次
  `https://timeoverlay.co/#pvuv-ignore`，之后这个浏览器不再向 PVUV 上报；`#pvuv-track` 恢复。
- 参数只对当前这次打开有效，点站内链接再回首页就不是强制访问了，所以在线上测试建议两个办法一起用。
