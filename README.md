# CHIKE

个人代码博客，使用 Markdown 写作。首页、文章、[项目](https://chichike.github.io/#/projects)、关于在同一页滚动，[归档](https://chichike.github.io/archive.html) 单独按年月展示，每篇文章都有可直接分享的 HTML 地址。前台包含全文搜索、代码高亮、复制、目录和外观切换。

## 更新项目

在 [site.json](site.json) 的 `projects` 数组里复制一项，改好 `title`（项目名）、`stack`（技术栈）和 `url`（GitHub 仓库或源码文件的 HTTPS 链接）。数组顺序就是展示顺序，每页三项。只有点击链接才会访问 GitHub。

## 写一篇文章

在 `posts/` 下新建 `gpio.md`，文件名用中英文、数字、短横线或下划线。文件名决定文章链接，发布后尽量保持不变。示例内容如下。

````md
---
title: "GPIO 输出笔记"
date: 2026-12-20
category: STM32
---

这里写正文。

## 代码

```c
int main(void) {
    return 0;
}
```
````

改好标题、日期、分类和正文后提交到 `main`。也可以在 GitHub 网页打开 `posts`，点 **Add file → Create new file**，写完点 **Commit changes**。改文用编辑按钮，删除对应 Markdown 文件即可下架。每次成功发布都会重建文章、搜索、分类和归档。

- 在 `public/images/` 放文章插图，用 `![图注](../public/images/文件名.webp)` 引用。支持 PNG、JPG、GIF、WebP 和 AVIF。
- 用 `[另一篇](./other.md)` 引用同目录文章。二级和三级标题会生成目录，多段代码分别支持复制。
- 修改 `site.json` 中的 `name` 调整昵称，`bio` 调整封面签名。GitHub、Bilibili、QQ 和邮箱只在最后一屏「关于」展示。头像在 `public/avatar.jpg`。
- 这是公开仓库，所有提交记录都可被看到。私人草稿和图片请放在本机 `drafts/` 或仓库以外。即使写了 `draft: true`，也只会阻止它进入站点，提交到 GitHub 仍会公开源码。

## 本地运行

使用 Node.js 24 和 npm。在仓库根目录运行以下命令。

```sh
npm ci --ignore-scripts
npm run preview
```

打开 [本地博客](http://127.0.0.1:8793/)，修改文章后刷新。预览只监听本机。用 `npm run new -- gpio` 在 `drafts/` 生成带当天日期的模板，完成后移入 `posts/`。用 `npm test` 运行测试，`npm run build` 生成 `dist/`。只需托管该目录，无需后台、数据库和令牌。

## 自动部署

[博客首页](https://chichike.github.io/) 通过 [pages.yml](.github/workflows/pages.yml) 自动发布。[Pages 设置](https://github.com/chichike/chichike.github.io/settings/pages) 的 **Build and deployment → Source** 已选择 **GitHub Actions**。提交到 `main` 后可在 [Actions](https://github.com/chichike/chichike.github.io/actions) 查看构建与部署结果，或手动运行 **Publish CHIKE**。工作流检查封面、联系方式和文章文件后，只发布 `dist/`。

[GitHub Pages 自定义工作流](https://docs.github.com/zh/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
