# iGEM Wiki 初版

解压 ZIP 后打开 `index.html` 即可预览。项目使用 HTML、CSS 和原生 JavaScript，无需安装依赖。也可以从解压目录运行 `python -m http.server 8000`，再打开 `http://localhost:8000/`。

## 编辑内容

- Edit the copy directly in the seven HTML files. Keep section IDs because the navigation links to them.
- 搜索 `data-slot="image"` 和 `data-slot="animation"` 找到空白媒体位。把图片文件放在 `assets/images/`，把视频或动画文件放在 `assets/animations/`。这两个目录在 ZIP 中为空。
- 插入媒体时，用带有说明性 `alt` 的 `<img>` 或带有 `controls` 的 `<video>` 替换对应的空 `div`。给媒体设置 `max-width: 100%`，并为视频按需添加字幕。
- 在 `css/style.css` 顶部修改色板。导航交互位于 `js/common.js`。

## 往届框架

采用同一工作区中 `wiki1.0/wiki1.0` 的六个页面、首页分屏顺序、内页章节锚点，以及每页原有桌面和移动端菜单。保留菜单品牌、标签、顺序、下拉分组和相对路径。Project 页的桌面 Wetlab 父链接保留原来的页顶锚点，具体章节通过下拉菜单打开。菜单增加键盘焦点、Escape 关闭及移动端展开状态。图片和动画留空，纸艺层次由 CSS 表达。

Dry Lab 位于桌面菜单的 Wetlab 之后。Wetlab 页面在移动端原有的 Experiments 和 Results 后显示 Dry Lab。Model 和 Software 对应 `drylab.html` 内的两个章节。

## Proposal content map

- Home: background, project overview, and potential impact.
- Project: rationale, engineering cycles, and safety considerations.
- Wetlab: experimental plans, measurement status, and proposed parts.
- Dry Lab: computational models and planned software.
- Human Practices: potential applications and topics for future engagement.
- Team and Awards: section labels and status text for information yet to be provided.

The Wiki uses English summaries of the proposal. Pending items are identified on the relevant pages.

## Team member photos

Put portraits in the assets/images directory. In team.html, find the card by name, remove aria-hidden from its member-photo div, and put an img element inside it with the portrait path and appropriate alt text.

## Revised StarX proposal

The proposal figures are in assets/images/proposal. Project contains the research background, objectives, impact and references. Wetlab contains the three experimental cycles, Dry Lab contains the modeling diagrams, and Human Practices contains engagement and education materials. The stylesheet uses Inter with a system-font fallback.

## Homepage ink intro

The previous ink opening is retained as an optional asset. It uses the 25-frame ink sprite from the supplied CodyHouse Ink Transition Effect archive, with original water, timing, and title compositing in assets/animations/ink-opening.js. The RNA animation is under Engineering plan.

## Illustrated homepage

The original cover illustration is in assets/images/starx-hero-x.webp. The homepage uses a brief cover entrance, mouse-responsive depth and lighting, and scroll-driven section reveals. Reduced-motion preferences disable the ambient movement. Engineering plan retains the playable RNA animation.

Visual references: [Shopify Winter ’26 Editions](https://www.shopify.com/editions/winter2026) and [Distil Immersive’s The Boat case study](https://www.distil.im/projects/the-boat). The Boat’s source could not be retrieved. The cover and transitions were made for StarX.

The two illustrated homepage sections use starx-compartmentalization.webp and starx-programmable-scaffold.webp. The artwork is conceptual.

The four-arm illustrations and animations are visual schematics guided by Fabrini et al. (2024), Fig. 1a (https://doi.org/10.1038/s41565-024-01726-x). They do not depict a structure predicted from a StarX sequence.

The homepage plays the eight-second source video at an accelerated rate, shortens the final hold, then matches its last model to the shimmering red X in the StarX heading in js/rna-opening.js.

Generated ink-wash section illustrations are in assets/images/ink. They are conceptual artwork. Original scientific figures and team portrait placeholders are retained.
