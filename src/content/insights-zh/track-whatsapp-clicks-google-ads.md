---
title: "如何在 Google Ads 里把 WhatsApp 点击追踪为转化"
category: Google Ads
excerpt: "给马来西亚企业的实操教程：用 Google Tag Manager 或 Google 代码把 WhatsApp 按钮点击记录为 Google Ads 转化，并教你如何与真实 WhatsApp 对话核对数据。"
publishDate: 2026-12-15
authorName: Wayne
authorRole: Wayne Omni 策略师与执行者
draft: false
seoTitle: "Google Ads 追踪 WhatsApp 点击教程（马来西亚指南）"
seoDescription: "手把手教你用 Google Tag Manager 或 Google 代码把 WhatsApp 按钮点击追踪为 Google Ads 转化，并与真实聊天记录对账。"
---

在马来西亚，很多客户宁愿直接 WhatsApp 商家，也不想填网页表单。如果你的 Google Ads 账户只统计表单提交，它就看不到你大部分的客户询问——报表里的转化少得可怜，Google 的智能出价也几乎没有信号可以学习。

解决办法就是把网站上的 WhatsApp 按钮点击记作转化。这篇指南会讲清楚两种配置方法、怎么测试确认生效，以及怎么核对这些点击到底有没有变成真实对话。

## 目录

- [简短结论](#简短结论)
- [为什么马来西亚企业必须做 WhatsApp 追踪](#为什么马来西亚企业必须做-whatsapp-追踪)
- [开始前的准备](#开始前的准备)
- [方法 1：使用 Google Tag Manager（推荐）](#方法-1使用-google-tag-manager推荐)
- [方法 2：在按钮上直接加 Google 代码](#方法-2在按钮上直接加-google-代码)
- [测试确认追踪生效](#测试确认追踪生效)
- [把点击数和真实对话对账](#把点击数和真实对话对账)
- [常见错误](#常见错误)
- [常见问题](#常见问题)

## 简短结论

1. 在 Google Ads 新建一个专门追踪 WhatsApp 点击的**转化操作**（类别选“联系”，统计方式选“一次”）。
2. 当访客点击以 **wa.me** 或 **api.whatsapp.com** 开头的链接时触发该转化。在 Google Tag Manager 里，使用 **仅链接（Just Links）** 点击触发器，条件设为 **Click URL 包含 wa.me**。
3. 上线前务必用 **Tag Assistant** 实测。
4. 只有当 WhatsApp 聊天确实是你获取新客户的主要来源时，才把它设为**主要转化（Primary）**。
5. 每个月把广告后台的**点击转化数**，和你团队实际收到来自广告的 **WhatsApp 对话数**做一次核对。

## 为什么马来西亚企业必须做 WhatsApp 追踪

WhatsApp 是绝大多数马来西亚人的日常沟通工具。马来西亚统计局的一项调查（据 [New Straits Times 报道](https://nst.com.my/amp/news/nation/2023/09/958677/malaysians-mostly-use-whatsapp-and-mobile-data-go-online)）显示，15 岁及以上的马来西亚人中有 1,380 万名 WhatsApp 用户。

对服务业来说，这意味着 WhatsApp 按钮带来的询问往往比联系表单多得多。我们自己网站也是如此：点 WhatsApp 的访客比填表的人多。如果 Google Ads 只统计表单，会立刻出三个问题：

- **报表严重低估效果**，本来跑得好的广告系列看起来像在亏钱。
- **智能出价**（尽可能提高转化次数、目标 CPA）只会盯着少数填表的人优化，忽略了大量点 WhatsApp 找你的人。
- **无法对比不同广告系列**，因为客户最偏爱的询问渠道在系统里是隐形的。

## 开始前的准备

先确认这四项都齐备：

| 项目 | 所需条件 |
|---|---|
| Google Ads 权限 | 管理员或标准权限，能新建转化操作 |
| 网站基础代码 | 每个页面都已安装 Google 代码（Google Tag）或 Google Tag Manager |
| WhatsApp 链接 | 按钮指向 `https://wa.me/60...` 或 `https://api.whatsapp.com/send?phone=60...` |
| 测试手机 | 用来实际点击按钮，确认转化在移动端能正常触发 |

如果你的 WhatsApp 按钮用的是第三方聊天插件、点开后弹出一个小窗口而不是直接跳转链接，下面的步骤可能抓不到点击。请查阅该插件的点击事件文档，或者直接换成标准 `wa.me` 链接。

## 方法 1：使用 Google Tag Manager（推荐）

如果你已经在用 Google Tag Manager（GTM），这是最省事的方法——不用逐个修改网页按钮，就能统一追踪全站的 WhatsApp 链接。

**第 1 步：在 Google Ads 创建转化操作**

1. 进入 **目标 → 转化 → 摘要 → 新建转化操作 → 网站**。
2. 选择手动设置。类别选 **联系（Contact）**，名称填“WhatsApp 点击”。
3. 价值：填和表单询盘一样的价值，如果没给询盘设价值就留空。
4. 统计方式：选 **一次（One）**（同一个人点广告后连点几次 WhatsApp 按钮，通常只算一次询问）。
5. 保存后，复制 **转化 ID（Conversion ID）** 和 **转化标签（Conversion label）**。

**第 2 步：在 GTM 创建触发器**

1. 在 GTM 进入 **变量 → 配置**，勾选启用 **Click URL**。
2. 新建触发器：类型选 **点击 - 仅链接（Click – Just Links）**，触发条件选 **某些链接点击**，规则设为 **Click URL 包含 wa.me**。
3. 如果网站里有些按钮用的是 `api.whatsapp.com`，再加一个 **Click URL 包含 api.whatsapp.com** 的触发器，或者直接用正则表达式 `wa\.me|api\.whatsapp\.com`。

Google 官方的[点击触发器指南](https://support.google.com/tagmanager/answer/7679320?hl=en-gb)解释了“仅链接”和“所有元素”的区别。追踪 WhatsApp 按钮通常选“仅链接”就对了。

**第 3 步：创建代码（Tag）**

1. 新建代码：类型选 **Google Ads 转化跟踪**。
2. 粘贴第 1 步拿到的转化 ID 和转化标签。
3. 绑定第 2 步建好的 WhatsApp 触发器。
4. 确认全站所有页面都已触发 **转化链接器（Conversion Linker）** 代码。
5. 点击“预览”测试（见下文），确认无误后点击 **提交** 发布。

## 方法 2：在按钮上直接加 Google 代码

如果没用 GTM，可以按 Google 官方[将网站点击追踪为转化指南](https://support.google.com/google-ads/answer/6331304?hl=en)的方法，在按钮点击时直接触发事件：

1. 按上面第 1 步创建转化操作，在 Google 询问事件代码段设置方式时选择 **点击（Click）**。
2. 把事件代码段加到网页的 `<head>` 里，放在 Google 基础代码之后。
3. 在每个 WhatsApp 链接上加一段 `onclick`，调用转化函数并传入目标链接 URL。

这种方式也能跑通，但每个按钮都得手动改代码。只要你网站上有好几个地方放了 WhatsApp 按钮，还是用 GTM 更好维护。

## 测试确认追踪生效

千万别因为“保存没报错”就以为追踪一定在工作。

1. 打开 **Tag Assistant**（tagassistant.google.com）或 GTM 的 **预览（Preview）** 模式。
2. 打开网站，点击 WhatsApp 按钮，确认 Google Ads 转化代码确实触发（Fired）。
3. 一定要拿手机也测一遍。手机端点按钮会立刻跳进 WhatsApp App，这是追踪最容易漏掉的地方。
4. 回到 Google Ads，有真实点击后一两天内，该转化操作的状态应从“近期无转化”变为“正在记录转化”。

## 把点击数和真实对话对账

点按钮不等于发了消息。不少人点开 WhatsApp 后又改变主意关掉了。所以每个月要核对这四个数字：

| 数据项 | 在哪里看 |
|---|---|
| 广告带来的 WhatsApp 点击转化 | Google Ads → 转化，筛选 WhatsApp 转化操作 |
| 收到的新对话 | WhatsApp Business：同一时期的全部新对话 |
| 来自广告的对话 | 首条消息带有广告预设标记的对话（见下方技巧） |
| 实际成交客户 | 你的销售记录 |

**实用技巧：给首条消息加标记。** 在 WhatsApp 链接里加上预设文案，例如 `https://wa.me/60123456789?text=Hi%2C%20I%20saw%20your%20ad%20about%20aircond%20servicing`。广告落地页用的预设文案跟网站其他页面区分开来，哪怕不买任何额外软件，你团队一眼就能看出哪些聊天来自广告。

如果点击转化数远远高于真实对话数，重点检查三件事：触发器是不是误触发了其他链接、统计方式是不是错设成了“每一次（Every）”，或者有没有机器人点击。

## 常见错误

| 错误 | 后果 | 修正办法 |
|---|---|---|
| 统计方式设成“每一次” | 同一个人点三次 = 记成三次转化 | 获客一律选“一次（One）” |
| 触发器用“所有元素”且条件太宽 | 点到不相关元素也算转化 | 改用“仅链接”+ Click URL 包含 wa.me |
| 漏装转化链接器（Conversion Linker） | 转化漏记，尤其在 Safari 上严重 | 全站添加 Conversion Linker 代码 |
| 把“感谢页”浏览量当成 WhatsApp 询盘 | 数据虚高 | 追踪真实按钮点击，别追页面浏览 |
| 老客户也在狂点 WhatsApp，却设为主要转化 | 出价系统一直在追错的人 | 改为次要转化，或在预设文案里区分新老客户 |

转化追踪是我们做任何账户审计时第一个检查的模块。想看完整体检项目，可以参考我们的 [Google Ads 账户审计清单](/zh/insights/google-ads-audit-checklist/)。

## 常见问题

### WhatsApp 点击应该设为主要转化吗？

如果大部分新客户都是通过 WhatsApp 联系你，那就设为主要转化，让智能出价能学到这些信号。如果 WhatsApp 主要是老客户在用，就设为次要转化，留作报表参考即可。

### 我能追踪到对方到底有没有真的把消息发出来吗？

单靠网站代码看不到，网站代码只能监测到“点击”。要想把真实消息和广告对应起来，可以在广告落地页设置专属预设文案由团队登记，或者接入支持转化回传的 WhatsApp Business API 工具。

### 这套方法适用于 Meta 的点击发消息到 WhatsApp（Click-to-WhatsApp）广告吗？

不适用。本文针对的是从 Google Ads 进入你网站后的按钮点击。Meta 的 Click-to-WhatsApp 广告直接在 Meta 广告管理工具内追踪。

### 这些数据会同步显示在 GA4 里吗？

只有你同时发送 GA4 事件才会显示。在 GTM 里用同一个触发器再挂一个 GA4 事件代码（例如命名为 `contact_whatsapp`），然后在 GA4 里把它标记为关键事件（Key Event）即可。

### Wayne Omni 可以帮我配置好吗？

可以。WhatsApp 和电话转化追踪是 Wayne Omni [Google Ads 代投管理](/zh/services/google-ads/)的标准配置，会贴合你的网站和询问流程来搭。AI 代理每天巡检追踪是否正常，所有调整都由我本人审核确认。

---

**不确定你的 WhatsApp 点击有没有被准确记录？** [直接 WhatsApp 我做一次免费账户追踪检查](https://wa.me/601123394398?text=Hi%20Wayne%2C%20I%27d%20like%20a%20free%20Google%20Ads%20tracking%20check.)，我直接告诉你账户现在看得到什么、漏掉了什么。
