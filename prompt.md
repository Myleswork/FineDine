# 角色与任务设定
你现在是一个资深的微信小程序全栈开发工程师。我需要你帮我从零开始搭建一个名为“家庭 Fine Dining”的微信小程序 MVP 版本。
请使用**微信小程序原生语法（WXML, WXSS, JS）**以及**微信云开发（云函数、云数据库、云存储）**作为技术栈。

# 产品背景与 MVP 核心功能
这是一个帮助用户记录私房菜谱，并能一键生成高颜值“今日菜单（Menu）”图片的工具。
MVP 版本包含以下核心功能：
1. 菜品的 CRUD（增删改查），支持结构化记录食材和步骤。
2. 菜品分类管理，以及“是否为 Fine Dining 漂亮菜”的布尔值标记。
3. 菜单生成器：从“漂亮菜”库中勾选菜品，使用 Canvas 绘制并导出一张排版精美的菜单海报保存到手机相册。

# 一、 数据库设计 (Schema)
请在微信云开发数据库中设计一个 `recipes` 集合，字段结构如下：
- `_id`: String (云数据库自动生成)
- `name`: String (菜品中文名称，必填)
- `englishName`: String (菜品英文/外文名称，选填，用于菜单的高级感排版)
- `category`: String (分类：枚举值为 'Starter' 前菜, 'Small Plate' 小菜, 'Main' 主菜, 'Dessert' 甜品, 'Drink' 饮品)
- `isFineDining`: Boolean (是否标记为漂亮菜，默认 false)
- `coverImageUrl`: String (封面图的云存储 fileID，选填)
- `ingredients`: Array<Object> (所需食材)
  - `name`: String (食材名)
  - `amount`: String (用量，如 "200g")
- `steps`: Array<String> (制作步骤，按顺序的文本数组)
- `createTime`: Date (创建时间)

# 二、 页面架构与目录结构设计
请按以下结构初始化 app.json 和页面：
1. `pages/index/index` (首页/菜谱大厅)
   - 顶部提供分类 Tab 切换。
   - 瀑布流或列表展示 `recipes` 数据，卡片上显示封面图、菜名和分类标签。
   - 右下角悬浮一个“+”按钮，点击跳转到添加页。
2. `pages/add/add` (添加/编辑菜谱页)
   - 表单页面。包含输入框（中英文名）、下拉选择（分类）、Switch开关（漂亮菜）。
   - 图片上传组件：点击调用摄像头/相册，上传至云存储并获取 fileID。
   - 动态增删表单项：支持动态添加多行“食材”和“步骤”。
   - 底部“保存”按钮：提交数据到云数据库 `recipes` 集合。
3. `pages/detail/detail` (菜谱详情页)
   - 展示图文详情，清晰列出配料表和步骤清单。
4. `pages/menu/menu` (菜单生成工作台)
   - 页面分左右或上下两部分。
   - 区域一（选择区）：按分类列出所有 `isFineDining === true` 的菜品，供用户多选（复选框）。
   - 区域二（预览与生成区）：一个 Canvas 组件。当用户勾选菜品后，按西餐菜单的经典排版规则（顶部大标题 MENU，下方按分类居中排列中英文菜名），在 Canvas 上进行实时绘制。
   - 底部一个“保存到相册”按钮：调用 `wx.canvasToTempFilePath` 和 `wx.saveImageToPhotosAlbum`。

# 三、 执行步骤要求
请按照以下步骤逐步引导我完成开发，每完成一步请等待我的确认：
**第一步：** 帮我生成项目初始化的 `app.json` 以及全局样式 `app.wxss`（定义一些基础的主题色，如法式优雅的米色、暗红色字体等）。
**第二步：** 编写 `pages/add/add` 页面，重点处理动态增删食材表单和云存储图片上传的逻辑。
**第三步：** 编写 `pages/index/index` 和 `pages/detail/detail` 页面，实现数据的拉取和展示。
**第四步：** 编写难度最高的 `pages/menu/menu` 页面，请给出详细的 Canvas 绘制逻辑代码，确保文字居中、分类间距合理。

准备好了吗？如果理解了需求，请直接开始第一步的代码输出。