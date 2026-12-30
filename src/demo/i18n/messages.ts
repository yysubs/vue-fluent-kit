import {
  controlsEnUS,
  controlsZhCN,
  controlsZhTW,
  type DemoControlsMessages,
} from './controls-messages'

export type DemoLocale = 'zh-CN' | 'zh-TW' | 'en-US'

export interface DemoLocaleOption {
  /** 语言代码 */
  value: DemoLocale
  /** 顶栏紧凑展示标签 */
  shortLabel: string
  /** 完整语言名称（用于无障碍与提示） */
  label: string
}

export const demoLocaleOptions: DemoLocaleOption[] = [
  { value: 'zh-CN', shortLabel: '简', label: '简体中文' },
  { value: 'zh-TW', shortLabel: '繁', label: '繁體中文' },
  { value: 'en-US', shortLabel: 'EN', label: 'English' },
]

export interface DemoMessages {
  common: {
    onThisPage: string
    copy: string
    copied: string
    copiedVar: string
    copyFontSize: string
    showCode: string
    hideCode: string
    liveCode: string
    liveCanvas: string
    controlsPanel: string
    themeFollow: string
    themeLight: string
    themeDark: string
    themeSystem: string
    apiKindProp: string
    apiType: string
    apiDefault: string
    apiDescription: string
  }
  shell: {
    navAriaLabel: string
    searchPlaceholder: string
    searchAriaLabel: string
    clearSearchAriaLabel: string
    emptySearchPrefix: string
    emptySearchSuffix: string
    openMenuAriaLabel: string
    docsTab: string
    breadcrumbAriaLabel: string
    themeSwitchAriaLabel: string
    langSwitchAriaLabel: string
    groupOverview: string
    groupComponents: string
    groupDesignSystem: string
    navOverviewTitle: string
    navOverviewSub: string
    navAccordionSub: string
    navAnchorButtonSub: string
    navAvatarSub: string
    navBadgeSub: string
    navButtonSub: string
    navCompoundButtonSub: string
    navCardSub: string
    navToggleButtonSub: string
    navInputSub: string
    navLabelSub: string
    navLinkSub: string
    navSearchBoxSub: string
    navSelectSub: string
    navSkeletonSub: string
    navSwatchPickerSub: string
    navSpinnerSub: string
    navImageSub: string
    navRatingDisplaySub: string
    navSliderSub: string
    navCheckboxSub: string
    navComboboxSub: string
    navCounterBadgeSub: string
    navDatePickerSub: string
    navDialogSub: string
    navDrawerSub: string
    navEmptyStateSub: string
    navDividerSub: string
    navSwitchSub: string
    navRadioSub: string
    navFieldSub: string
    navFileUploadSub: string
    navMenuSub: string
    navMessageBarSub: string
    navMessageBubbleSub: string
    navNavDrawerSub: string
    navNavDropdownSub: string
    navPopoverSub: string
    navProgressBarSub: string
    navTabsSub: string
    navTableSub: string
    navTagSub: string
    navTextareaSub: string
    navToastSub: string
    navTooltipSub: string
    navTreeSub: string
    navSpinButtonSub: string
    navTokensTitle: string
    navTokensSub: string
  }
  controls: DemoControlsMessages
  brands: {
    default: string
    teal: string
    violet: string
    forest: string
  }
  radiusPresets: {
    none: string
    small: string
    medium: string
    large: string
    xlarge: string
    '2xlarge': string
  }
  overview: {
    tocHighlights: string
    tocTheming: string
    tocShadowRules: string
    tocRoadmap: string
    descBeforeCode: string
    descMidCode: string
    descAfterCode: string
    bannerTitle: string
    bannerSub: string
    ctaTokens: string
    ctaGithub: string
    highlightsTitle: string
    highlights: {
      thinTitle: string
      thinDescBefore: string
      thinDescAfter: string
      tokensTitle: string
      tokensDescBefore: string
      tokensDescAfter: string
      reuseTitle: string
      reuseDescBefore: string
      reuseDescAfter: string
    }
    themingTitle: string
    themingSubPrefix: string
    themingSubMid: string
    themingSubSuffix: string
    brandGroupAriaLabel: string
    radiusGroupAriaLabel: string
    radiusCustomLabel: string
    radiusResetLabel: string
    radiusResolvedLabel: string
    scopedLightTag: string
    scopedDarkTag: string
    scopedAcrylicTitle: string
    scopedLightSub: string
    scopedDarkSub: string
    shadowTitle: string
    shadowSub: string
    shadowRules: {
      level: string
      title: string
      desc: string
      sample: string
    }[]
    roadmapTitle: string
    roadmapSub: string
    roadmapStatusDone: string
    roadmapStatusPlanned: string
    roadmapItems: {
      name: string
      tag: string
      desc: string
      status: 'done' | 'planned'
      page?:
        | 'accordion'
        | 'anchor-button'
        | 'avatar'
        | 'badge'
        | 'button'
        | 'card'
        | 'checkbox'
        | 'combobox'
        | 'compound-button'
        | 'counter-badge'
        | 'date-picker'
        | 'dialog'
        | 'divider'
        | 'drawer'
        | 'empty-state'
        | 'field'
        | 'file-upload'
        | 'image'
        | 'input'
        | 'label'
        | 'link'
        | 'menu'
        | 'message-bar'
        | 'message-bubble'
        | 'nav-drawer'
        | 'nav-dropdown'
        | 'popover'
        | 'progress-bar'
        | 'radio'
        | 'rating-display'
        | 'search-box'
        | 'select'
        | 'skeleton'
        | 'slider'
        | 'spin-button'
        | 'spinner'
        | 'swatch-picker'
        | 'switch'
        | 'tabs'
        | 'table'
        | 'tag'
        | 'textarea'
        | 'toast'
        | 'toggle-button'
        | 'tooltip'
        | 'tree'
    }[]
  }
  tokens: {
    eyebrow: string
    descBeforeCode: string
    descMidCode: string
    descAfterCode: string
    tabsAriaLabel: string
    tabColors: string
    tabSurfaces: string
    tabTypography: string
    tabElevation: string
    tabSpacing: string
    filterPlaceholder: string
    filterAriaLabel: string
    clearFilterAriaLabel: string
    emptyFilterPrefix: string
    emptyFilterSuffix: string
    colorGroups: {
      background: string
      foregroundStroke: string
      brand: string
      status: string
    }
    colorLabels: Record<string, string>
    surfacesTitle: string
    surfacesSub: string
    acrylicTitle: string
    acrylicDesc: string
    micaTitle: string
    micaDesc: string
    surfaceListTitle: string
    surfaceNotes: Record<string, string>
    indicatorTitle: string
    indicatorSub: string
    indicatorVerticalTitle: string
    indicatorHorizontalTitle: string
    indicatorSlotTitle: string
    indicatorStickyTitle: string
    indicatorSingleLine: string
    indicatorMultiLine: string
    indicatorTopLabel: string
    indicatorBottomLabel: string
    indicatorSlotLabel: string
    indicatorSlotHint: string
    indicatorStickyColHead: string
    indicatorStickyColExtra: string
    indicatorStickyHint: string
    indicatorLeftToggle: string
    indicatorRightToggle: string
    typeSamples: Record<string, string>
    shadowsTitle: string
    shadowNotes: Record<string, string>
    radiusTitle: string
    radiusControlSub: string
    radiusCompareTitle: string
    radiusCompareSub: string
    radiusCompareSampleInput: string
    radiusCompareSampleCheck: string
    radiusCompareSampleButton: string
    neutralTitle: string
    neutralSub: string
    neutralGroupAriaLabel: string
    neutralResetLabel: string
    neutralPresets: {
      default: string
      slate: string
      highContrast: string
    }
    neutralCompareDefaultTitle: string
    neutralCompareScopedTitle: string
    neutralCompareSampleInput: string
    neutralCompareSampleButton: string
    neutralCompareSampleSubtle: string
  }
}

const zhCN: DemoMessages = {
  common: {
    onThisPage: '本页目录',
    copy: '复制',
    copied: '已复制',
    copiedVar: '已复制 var(...)',
    copyFontSize: '复制字号',
    showCode: '显示代码',
    hideCode: '收起代码',
    liveCode: '实时代码',
    liveCanvas: '实时画布',
    controlsPanel: '属性面板',
    themeFollow: '跟随',
    themeLight: '浅色',
    themeDark: '深色',
    themeSystem: '系统',
    apiKindProp: '属性',
    apiType: '类型',
    apiDefault: '默认值',
    apiDescription: '说明',
  },
  shell: {
    navAriaLabel: '组件导航',
    searchPlaceholder: '查找组件或变量...',
    searchAriaLabel: '查找组件或变量',
    clearSearchAriaLabel: '清空查找',
    emptySearchPrefix: '未找到与「',
    emptySearchSuffix: '」匹配的条目',
    openMenuAriaLabel: '打开导航菜单',
    docsTab: '文档',
    breadcrumbAriaLabel: '当前位置',
    themeSwitchAriaLabel: '切换主题',
    langSwitchAriaLabel: '切换语言',
    groupOverview: '概览',
    groupComponents: '基础控件',
    groupDesignSystem: '设计系统',
    navOverviewTitle: 'Introduction',
    navOverviewSub: '概览',
    navAccordionSub: '手风琴',
    navAnchorButtonSub: '链接按钮',
    navAvatarSub: '头像',
    navBadgeSub: '徽标',
    navButtonSub: '按钮',
    navCompoundButtonSub: '复合按钮',
    navCardSub: '卡片',
    navToggleButtonSub: '切换按钮',
    navInputSub: '输入框',
    navLabelSub: '标签',
    navLinkSub: '文字链接',
    navSearchBoxSub: '搜索框',
    navSelectSub: '下拉选择',
    navSkeletonSub: '骨架屏',
    navSwatchPickerSub: '色板单选',
    navSpinnerSub: '加载指示器',
    navImageSub: '图片',
    navRatingDisplaySub: '评分展示',
    navSliderSub: '滑块',
    navCheckboxSub: '复选框',
    navComboboxSub: '可输入下拉框',
    navCounterBadgeSub: '计数徽标',
    navDatePickerSub: '日期选择',
    navDialogSub: '对话框',
    navDrawerSub: '抽屉',
    navEmptyStateSub: '空状态占位',
    navDividerSub: '分隔线',
    navSwitchSub: '开关',
    navRadioSub: '单选组',
    navFieldSub: '表单字段',
    navFileUploadSub: '文件上传',
    navMenuSub: '浮层菜单',
    navMessageBarSub: '页面横幅',
    navMessageBubbleSub: '锚点提示气泡',
    navNavDrawerSub: '侧栏导航',
    navNavDropdownSub: '顶栏下拉导航',
    navPopoverSub: '气泡卡片',
    navProgressBarSub: '进度条',
    navTabsSub: '标签页',
    navTableSub: '表格',
    navTagSub: '标签与筛选',
    navTextareaSub: '多行文本',
    navToastSub: '消息提示',
    navTooltipSub: '文字提示',
    navTreeSub: '树形控件',
    navSpinButtonSub: '步进输入框',
    navTokensTitle: 'Design Tokens',
    navTokensSub: '变量与材质',
  },
  controls: controlsZhCN,
  brands: {
    default: 'Fluent 蓝',
    teal: 'Teal 青碧',
    violet: 'Violet 堇紫',
    forest: 'Forest 森绿',
  },
  radiusPresets: {
    none: '直角 0px',
    small: '紧凑 2px',
    medium: '默认 4px',
    large: '柔和 6px',
    xlarge: '圆润 8px',
    '2xlarge': '大圆角 12px',
  },
  overview: {
    tocHighlights: '核心架构',
    tocTheming: '主题、品牌色与材质',
    tocShadowRules: 'Shadow DOM 规范',
    tocRoadmap: '按需封装路线',
    descBeforeCode: '基于官方 ',
    descMidCode: '（Fluent 2 规范）的 Vue 3 轻量二次封装组件库。保留官方交互与无障碍逻辑，聚焦 ',
    descAfterCode: ' 双向绑定、TypeScript 类型提示与独立 Design Tokens 主题体系。',
    bannerTitle: 'Fluent 2 Web Components for Vue 3',
    bannerSub: '开箱即用依赖 @fluentui/web-components v3 · 459+ 官方变量 · Acrylic / Mica 材质',
    ctaTokens: '查看 Design Tokens',
    ctaGithub: 'GitHub 源码',
    highlightsTitle: '核心架构',
    highlights: {
      thinTitle: '薄封装策略',
      thinDescBefore: '不重写底层交互与无障碍，仅封装 Vue ',
      thinDescAfter: '、Props/Emits/Slots 类型与默认属性。',
      tokensTitle: '独立 Design Tokens',
      tokensDescBefore: '拆分语义变量、品牌色与 Acrylic/Mica 材质层，支持 ',
      tokensDescAfter: ' 全局切换与局部嵌套。',
      reuseTitle: '按需扩充与复用',
      reuseDescBefore: '已配置 Vite ',
      reuseDescAfter: ' 与多入口子路径导出，开箱即用，便于作为私有包或 Monorepo 子包复用。',
    },
    themingTitle: '主题、品牌色与材质',
    themingSubPrefix: '当前解析主题：',
    themingSubMid: '。切换品牌色阶或圆角基准值可实时覆盖全站样式，下方同时演示 ',
    themingSubSuffix: ' 局部反色与 Acrylic 浮层材质。',
    brandGroupAriaLabel: '选择品牌色',
    radiusGroupAriaLabel: '选择全站圆角预设',
    radiusCustomLabel: '自定义基准 (px)',
    radiusResetLabel: '重置默认',
    radiusResolvedLabel: '当前解析圆角',
    scopedLightTag: '浅色区域',
    scopedDarkTag: '深色区域',
    scopedAcrylicTitle: 'Acrylic 浮层 + Mica 底板',
    scopedLightSub: '半透明毛玻璃 + 细高光描边',
    scopedDarkSub: '任意层级局部嵌套反色',
    shadowTitle: 'Shadow DOM 样式覆盖规范',
    shadowSub: '统一遵循以下四级优先级，避免强行穿透内部私有结构导致官方升级失效。',
    shadowRules: [
      {
        level: 'L1 首选',
        title: '覆写 Design Tokens',
        desc: 'CSS 变量天然穿透 Shadow DOM，颜色、圆角、字体与间距统一通过 Token 覆盖。',
        sample: '--colorBrandBackground: #6b4fbb;',
      },
      {
        level: 'L2 推荐',
        title: '官方 ::part() 局部微调',
        desc: '需要调整内部节点样式时，仅使用官方公开暴露的 part 名称，不依赖私有结构。',
        sample: 'fluent-text-input::part(control) { ... }',
      },
      {
        level: 'L3 常规',
        title: '宿主与插槽布局样式',
        desc: '尺寸、外边距以及 Acrylic / Mica 材质表面直接作用于宿主标签与插槽内容。',
        sample: '.vfk-surface-acrylic { backdrop-filter: ... }',
      },
      {
        level: 'L4 禁止',
        title: '禁止强行穿透内部结构',
        desc: '不通过脚本修改 shadowRoot，不依赖未声明的内部类名；Vue 的 :deep() 对 Shadow DOM 无效。',
        sample: '× shadowRoot / :deep()',
      },
    ],
    roadmapTitle: '按需封装路线',
    roadmapSub: '基础按钮、全套表单与输入控件、日期选择、步进输入框、色板单选、树形控件、标签页与浮层菜单、对话框与抽屉、徽标、多行文本框、消息提示、气泡卡片、骨架屏、文字提示、计数徽标、页面横幅、锚点提示气泡、进度条、文本标签、标签与可交互标签、链接与头像、手风琴、分隔线、加载指示器、滑块、评分展示、图片、链接按钮、复合按钮、卡片、侧栏与顶栏下拉导航、表格、文件上传、空状态占位（46 组组件）已完成，后续按需扩充其余控件。',
    roadmapStatusDone: '已实现',
    roadmapStatusPlanned: '计划中',
    roadmapItems: [
      {
        name: 'VfkButton / VfkToggleButton',
        tag: '<fluent-button>',
        desc: '操作按钮与按压切换按钮，支持外观/尺寸/形状、图标插槽与 disabledFocusable',
        status: 'done',
        page: 'button',
      },
      {
        name: 'VfkInput / VfkSelect',
        tag: '<fluent-text-input>',
        desc: '受控文本输入与下拉选择器，支持 v-model、前后缀与富内容选项',
        status: 'done',
        page: 'select',
      },
      {
        name: 'VfkCombobox',
        tag: '<fluent-dropdown type="combobox">',
        desc: '可输入下拉框，支持实时前缀过滤、freeform 自定义输入与键盘导航',
        status: 'done',
        page: 'combobox',
      },
      {
        name: 'VfkSearchBox',
        tag: 'VfkInput + dismiss',
        desc: '基于 VfkInput 扩展的搜索框，内置前置搜索图标、聚焦/有值清除按钮（还原焦点）与 Enter/Escape 快捷键',
        status: 'done',
        page: 'search-box',
      },
      {
        name: 'VfkCheckbox / VfkSwitch',
        tag: '<fluent-switch>',
        desc: '三态复选框与布尔开关，自动关联标签并支持左右标签位置',
        status: 'done',
        page: 'switch',
      },
      {
        name: 'VfkRadioGroup / VfkRadio',
        tag: '<fluent-radio-group>',
        desc: '受控单选组，支持垂直/水平排列、圆形与分段两种外观、方向键导航与整组禁用',
        status: 'done',
        page: 'radio',
      },
      {
        name: 'VfkField',
        tag: '<fluent-field>',
        desc: '表单字段容器，统一承载标签、控件、校验反馈图标与提示文字',
        status: 'done',
        page: 'field',
      },
      {
        name: 'VfkTree / VfkTreeItem',
        tag: '<fluent-tree>',
        desc: '多级树形控件，支持 v-model 选中、分组展开收起与前后缀/右侧插槽（已用于左侧菜单）',
        status: 'done',
        page: 'tree',
      },
      {
        name: 'VfkSwatchPicker',
        tag: 'radiogroup / radio',
        desc: '色板单选组件，支持 4 档尺寸、3 种形状、网格布局与 roving tabindex 方向键导航',
        status: 'done',
        page: 'swatch-picker',
      },
      {
        name: 'VfkTabList / VfkMenu',
        tag: '<fluent-tablist>',
        desc: '水平/垂直标签页与原生 Popover 浮层菜单（支持拆分按钮、多选/单选项、子菜单与右键菜单）',
        status: 'done',
        page: 'tabs',
      },
      {
        name: 'VfkDialog / VfkDrawer',
        tag: '<fluent-dialog>',
        desc: '模态、非模态与警报对话框，以及左右滑出的抽屉，基于原生 <dialog> 提供焦点陷阱与 Escape 关闭',
        status: 'done',
        page: 'dialog',
      },
      {
        name: 'VfkBadge',
        tag: '<fluent-badge>',
        desc: '徽标控件，支持四种外观、八种语义颜色、六档尺寸与三种形状',
        status: 'done',
        page: 'badge',
      },
      {
        name: 'VfkTextarea',
        tag: '<fluent-textarea>',
        desc: '多行文本框，支持受控 v-model、三种外观、拖拽缩放与随内容自动增高',
        status: 'done',
        page: 'textarea',
      },
      {
        name: 'VfkToaster / VfkToast',
        tag: 'Light DOM',
        desc: '消息提示，四种语义、bar/body 两种外观与六向定位，声明式 v-model 与 useToaster() 命令式双用法',
        status: 'done',
        page: 'toast',
      },
      {
        name: 'VfkTooltip',
        tag: '<fluent-tooltip>',
        desc: '文字提示，基于原生 Popover 与锚点定位，悬停或聚焦触发并自动关联 aria-describedby',
        status: 'done',
        page: 'tooltip',
      },
      {
        name: 'VfkCounterBadge',
        tag: '<fluent-counter-badge>',
        desc: '计数徽标，支持超量截断、showZero 与圆点模式，外观体系复用 VfkBadge',
        status: 'done',
        page: 'counter-badge',
      },
      {
        name: 'VfkMessageBar',
        tag: '<fluent-message-bar>',
        desc: '页面内横幅，支持四种语义、单行/多行排版、内置状态图标与关闭按钮',
        status: 'done',
        page: 'message-bar',
      },
      {
        name: 'VfkMessageBubble',
        tag: 'Light DOM',
        desc: '锚点跟随自动消失提示气泡，支持 DOM/坐标锚定、五档语义色与全局交互收起',
        status: 'done',
        page: 'message-bubble',
      },
      {
        name: 'VfkProgressBar',
        tag: '<fluent-progress-bar>',
        desc: '进度条，支持确定/不确定进度、自定义区间、三档厚度（含 extra-large）、自定义高度变量与三种状态配色',
        status: 'done',
        page: 'progress-bar',
      },
      {
        name: 'VfkLabel / VfkLink',
        tag: '<fluent-label>',
        desc: '表单标签与文字链接：三档尺寸、两种字重、必填星号，以及 subtle 外观、行内模式与起止图标',
        status: 'done',
        page: 'label',
      },
      {
        name: 'VfkAvatar',
        tag: '<fluent-avatar>',
        desc: '头像：图片、自动/自定义首字母、14 档尺寸、colorful 哈希配色、在线状态与角标插槽',
        status: 'done',
        page: 'avatar',
      },
      {
        name: 'VfkAccordion / VfkAccordionItem',
        tag: '<fluent-accordion>',
        desc: '手风琴，支持 single / multi 展开模式、v-model 受控、四档字号、箭头位置与自定义箭头',
        status: 'done',
        page: 'accordion',
      },
      {
        name: 'VfkDivider',
        tag: '<fluent-divider>',
        desc: '分隔线，支持水平 / 垂直、三种外观、两端留白与带文字排版',
        status: 'done',
        page: 'divider',
      },
      {
        name: 'VfkSpinner',
        tag: '<fluent-spinner>',
        desc: '加载指示器，七档尺寸与 primary / inverted 两种外观',
        status: 'done',
        page: 'spinner',
      },
      {
        name: 'VfkSlider',
        tag: '<fluent-slider>',
        desc: '滑块，数值 v-model、两档尺寸、水平 / 垂直方向与步进刻度',
        status: 'done',
        page: 'slider',
      },
      {
        name: 'VfkRatingDisplay',
        tag: '<fluent-rating-display>',
        desc: '评分展示，三种颜色、三档尺寸与自定义图标',
        status: 'done',
        page: 'rating-display',
      },
      {
        name: 'VfkImage',
        tag: '<fluent-image>',
        desc: '图片，四种填充方式、三种形状与边框 / 阴影',
        status: 'done',
        page: 'image',
      },
      {
        name: 'VfkAnchorButton',
        tag: '<fluent-anchor-button>',
        desc: '链接按钮，外观为按钮、语义为链接，5 种外观与原生链接属性',
        status: 'done',
        page: 'anchor-button',
      },
      {
        name: 'VfkCompoundButton',
        tag: '<fluent-compound-button>',
        desc: '复合按钮，主文案加说明文字，接口与 VfkButton 一致',
        status: 'done',
        page: 'compound-button',
      },
      {
        name: 'VfkPopover',
        tag: 'Light DOM',
        desc: '气泡卡片，支持八个方位自动翻转、三种外观、箭头、悬停触发与受控开合',
        status: 'done',
        page: 'popover',
      },
      {
        name: 'VfkSkeleton / VfkSkeletonItem',
        tag: 'Light DOM',
        desc: '骨架屏，三种形状、20 档尺寸、扫光与脉冲动画，支持实色与半透明外观',
        status: 'done',
        page: 'skeleton',
      },
      {
        name: 'VfkTag / VfkInteractionTag',
        tag: 'Light DOM',
        desc: '标签与可交互标签，支持三种外观、三档尺寸、两种形状、选中态与关闭按钮',
        status: 'done',
        page: 'tag',
      },
      {
        name: 'VfkCard / VfkCardHeader / VfkCardPreview / VfkCardFooter',
        tag: 'Light DOM',
        desc: '卡片容器，四种外观、三档尺寸、选中与禁用态，支持整卡点击、键盘触发与图片预览贴边',
        status: 'done',
        page: 'card',
      },
      {
        name: 'VfkNavDrawer / VfkNavItem',
        tag: 'Light DOM',
        desc: '侧栏导航，组合内嵌抽屉与树形控件，支持 v-model 选中、可展开分组、头部与底部区域',
        status: 'done',
        page: 'nav-drawer',
      },
      {
        name: 'VfkNavDropdown / VfkNavDropdownItem',
        tag: 'Light DOM',
        desc: '顶栏下拉导航，基于 VfkPopover 支持桌面悬停展开、点击直达、触屏首次轻触展开与原生链接插槽',
        status: 'done',
        page: 'nav-dropdown',
      },
      {
        name: 'VfkTable',
        tag: 'Light DOM',
        desc: '配置式基础表格，支持三档尺寸、受控/非受控排序、选中行外观、吸顶表头与空状态',
        status: 'done',
        page: 'table',
      },
      {
        name: 'VfkDatePicker',
        tag: 'VfkInput + VfkPopover',
        desc: '单日选择器，支持本地整数日期校验、min / max 范围限制、清空、每周起始日与完整键盘导航',
        status: 'done',
        page: 'date-picker',
      },
      {
        name: 'VfkSpinButton',
        tag: 'VfkInput',
        desc: '步进输入框，支持小数精度舍入、边界裁剪、翻页步进、隐藏按钮与完整键盘导航',
        status: 'done',
        page: 'spin-button',
      },
      {
        name: 'VfkFileUpload',
        tag: 'Light DOM',
        desc: '文件上传组件，支持 dropzone / button / overlay 三种形态及类型、体积与数量校验',
        status: 'done',
        page: 'file-upload',
      },
      {
        name: 'VfkEmptyState',
        tag: 'Light DOM',
        desc: '空状态占位容器，支持 dashed / plain 外观、三档尺寸、居中/起始对齐、自定义背景与按需插槽',
        status: 'done',
        page: 'empty-state',
      },
      {
        name: 'VfkTable 多选与键盘导航',
        tag: '后续',
        desc: '行多选、全选 / 半选与方向键网格导航',
        status: 'planned',
      },
    ],
  },
  tokens: {
    eyebrow: '主题与变量',
    descBeforeCode: '所有颜色、字号、间距、圆角、阴影与材质变量统一维护在独立样式层，天然穿透 ',
    descMidCode: ' 的 Shadow DOM。点击任意条目即可复制 ',
    descAfterCode: '。',
    tabsAriaLabel: '变量分类',
    tabColors: '颜色变量',
    tabSurfaces: '材质表面',
    tabTypography: '排版刻度',
    tabElevation: '圆角与阴影',
    tabSpacing: '间距刻度',
    filterPlaceholder: '筛选颜色变量...',
    filterAriaLabel: '筛选颜色变量',
    clearFilterAriaLabel: '清空筛选',
    emptyFilterPrefix: '没有匹配「',
    emptyFilterSuffix: '」的颜色变量。',
    colorGroups: {
      background: '中性背景（Background）',
      foregroundStroke: '中性文字与描边（Foreground & Stroke）',
      brand: '品牌色（Brand）',
      status: '语义状态色（Status）',
    },
    colorLabels: {
      '--colorNeutralBackground1': '主面板 / 卡片',
      '--colorNeutralBackground2': '画布 / 次级面板',
      '--colorNeutralBackground3': '填充输入 / 侧栏',
      '--colorNeutralBackground4': '深层背景',
      '--colorNeutralBackgroundDisabled': '禁用背景',
      '--colorNeutralBackgroundInverted': '反色背景',
      '--colorNeutralForeground1': '主正文',
      '--colorNeutralForeground2': '次要文字',
      '--colorNeutralForeground3': '说明文字',
      '--colorNeutralForegroundDisabled': '禁用文字',
      '--colorNeutralStroke1': '默认描边',
      '--colorNeutralStroke2': '分割线描边',
      '--colorNeutralStrokeAccessible': '高对比控件描边',
      '--colorStrokeFocus2': '键盘焦点外框',
      '--colorBrandBackground': '品牌主底色',
      '--colorBrandBackgroundHover': '品牌悬停底色',
      '--colorBrandBackgroundPressed': '品牌按下底色',
      '--colorBrandBackground2': '品牌浅底色',
      '--colorBrandForeground1': '品牌主前景',
      '--colorCompoundBrandStroke': '品牌激活指示线',
      '--colorStatusSuccessBackground1': '成功浅底',
      '--colorStatusSuccessBackground3': '成功实心',
      '--colorStatusWarningBackground1': '警告浅底',
      '--colorStatusWarningBackground3': '警告实心',
      '--colorStatusDangerBackground1': '错误浅底',
      '--colorStatusDangerBackground3': '错误实心',
    },
    surfacesTitle: 'Acrylic（亚克力）与 Mica（云母）材质',
    surfacesSub: '自动适配浅色/深色主题，在不支持 backdrop-filter 或开启「减少透明效果」时自动回退。',
    acrylicTitle: 'Acrylic 亚克力浮层',
    acrylicDesc: '适合顶栏、浮层菜单、侧边抽屉与上下文卡片',
    micaTitle: 'Mica 云母画布',
    micaDesc: '低饱和品牌色微染色，适合应用主底板与大面积容器',
    surfaceListTitle: '材质变量列表',
    surfaceNotes: {
      '--vfkSurfaceAcrylicBg': '亚克力半透明填充色',
      '--vfkSurfaceAcrylicBlur': '亚克力背景模糊半径（24px）',
      '--vfkSurfaceAcrylicBorder': '亚克力细高光描边',
      '--vfkSurfaceMicaBg': '云母画布柔和渐变底色',
      '--vfkSurfaceMicaCardBg': '云母次级卡片表面色',
    },
    indicatorTitle: '通用选中指示条（.vfk-selection-indicator）',
    indicatorSub: '不修改宿主内边距，支持四边方向、6 种激活状态、--slot 插槽模式与 sticky 冻结列兼容；点击下方条目切换选中态。',
    indicatorVerticalTitle: '竖条模式（左 / 右自适应长度）',
    indicatorHorizontalTitle: '横条模式（顶 / 底对齐内边距）',
    indicatorSlotTitle: '插槽模式（双伪元素被占用）',
    indicatorStickyTitle: '冻结列兼容（:where 0 权重定位）',
    indicatorSingleLine: '单行条目：高度较低时自动居中并保底 16px。',
    indicatorMultiLine: '多行条目：指示条随上下内边距与首末行中线自动拉长，始终贴合正文视觉高度。',
    indicatorTopLabel: '顶部横条（--top）与文字内边距对齐',
    indicatorBottomLabel: '底部横条（--bottom）与文字内边距对齐',
    indicatorSlotLabel: '已使用 ::before 红点与 ::after 计数',
    indicatorSlotHint: '附加 .vfk-selection-indicator--slot 与直接子元素 __bar，并自定义橙色变量。',
    indicatorStickyColHead: '冻结列（sticky）',
    indicatorStickyColExtra: '滚动字段',
    indicatorStickyHint: '横向滚动表格，确认指示条宿主未破坏 sticky 吸左效果。',
    indicatorLeftToggle: '左侧',
    indicatorRightToggle: '右侧',
    typeSamples: {
      caption1: '辅助说明、表单提示与标注文本',
      body1: '默认正文与表单控件内容排版',
      body1Strong: '按钮文字与强调型列表项',
      body2: '大号控件与引导段落文字',
      subtitle1: '章节标题与对话框标题',
      title3: '模块主标题',
      title2: '页面级大标题',
    },
    shadowsTitle: '阴影层级（Shadows）',
    shadowNotes: {
      '--shadow2': '卡片默认轻阴影',
      '--shadow4': '卡片标准高度',
      '--shadow8': '悬停卡片 / Tooltip / Toast',
      '--shadow16': '菜单 / 下拉浮层 / Popover',
      '--shadow28': '抽屉面板',
      '--shadow64': '模态对话框',
    },
    radiusTitle: '圆角刻度（Border Radius）',
    radiusControlSub: '切换全站圆角预设或输入自定义 px 基准值，下方 11 档刻度会实时重新计算。',
    radiusCompareTitle: '局部圆角覆盖对比（VfkThemeProvider）',
    radiusCompareSub: '通过 :radius 属性为局部容器单独设置圆角档位，不影响外部全局样式。',
    radiusCompareSampleInput: '输入示例文本',
    radiusCompareSampleCheck: '记住选择',
    radiusCompareSampleButton: '确定',
    neutralTitle: '中性表面与描边色板（Neutral Surface & Stroke）',
    neutralSub: '切换全局中性色板预设，或通过 VfkThemeProvider 的 :neutral 属性在局部作用域覆盖表面与描边变量',
    neutralGroupAriaLabel: '选择全局中性色板预设',
    neutralResetLabel: '重置默认',
    neutralPresets: {
      default: '默认 Fluent',
      slate: '深炭面板',
      highContrast: '高对比描边',
    },
    neutralCompareDefaultTitle: '当前全局样式',
    neutralCompareScopedTitle: '局部 :neutral 作用域',
    neutralCompareSampleInput: '对比中性描边与输入背景',
    neutralCompareSampleButton: '主要操作',
    neutralCompareSampleSubtle: '次要操作',
  },
}

const zhTW: DemoMessages = {
  common: {
    onThisPage: '本頁目錄',
    copy: '複製',
    copied: '已複製',
    copiedVar: '已複製 var(...)',
    copyFontSize: '複製字級',
    showCode: '顯示程式碼',
    hideCode: '收合程式碼',
    liveCode: '即時程式碼',
    liveCanvas: '即時畫布',
    controlsPanel: '屬性面板',
    themeFollow: '跟隨',
    themeLight: '淺色',
    themeDark: '深色',
    themeSystem: '系統',
    apiKindProp: '屬性',
    apiType: '型別',
    apiDefault: '預設值',
    apiDescription: '說明',
  },
  shell: {
    navAriaLabel: '元件導覽',
    searchPlaceholder: '搜尋元件或變數...',
    searchAriaLabel: '搜尋元件或變數',
    clearSearchAriaLabel: '清除搜尋',
    emptySearchPrefix: '找不到與「',
    emptySearchSuffix: '」相符的項目',
    openMenuAriaLabel: '開啟導覽選單',
    docsTab: '文件',
    breadcrumbAriaLabel: '目前位置',
    themeSwitchAriaLabel: '切換主題',
    langSwitchAriaLabel: '切換語言',
    groupOverview: '概覽',
    groupComponents: '基礎元件',
    groupDesignSystem: '設計系統',
    navOverviewTitle: 'Introduction',
    navOverviewSub: '概覽',
    navAccordionSub: '手風琴',
    navAnchorButtonSub: '連結按鈕',
    navAvatarSub: '頭像',
    navBadgeSub: '徽章',
    navButtonSub: '按鈕',
    navCompoundButtonSub: '複合按鈕',
    navCardSub: '卡片',
    navToggleButtonSub: '切換按鈕',
    navInputSub: '輸入框',
    navLabelSub: '標籤',
    navLinkSub: '文字連結',
    navSearchBoxSub: '搜尋框',
    navSelectSub: '下拉選擇',
    navSkeletonSub: '骨架屏',
    navSwatchPickerSub: '色板單選',
    navSpinnerSub: '載入指示器',
    navImageSub: '圖片',
    navRatingDisplaySub: '評分顯示',
    navSliderSub: '滑桿',
    navCheckboxSub: '核取方塊',
    navComboboxSub: '可輸入下拉框',
    navCounterBadgeSub: '計數徽章',
    navDatePickerSub: '日期選擇',
    navDialogSub: '對話方塊',
    navDrawerSub: '抽屜',
    navEmptyStateSub: '空狀態佔位',
    navDividerSub: '分隔線',
    navSwitchSub: '開關',
    navRadioSub: '單選組',
    navFieldSub: '表單欄位',
    navFileUploadSub: '檔案上傳',
    navMenuSub: '浮層選單',
    navMessageBarSub: '頁面橫幅',
    navMessageBubbleSub: '錨點提示氣泡',
    navNavDrawerSub: '側欄導覽',
    navNavDropdownSub: '頂欄下拉導覽',
    navPopoverSub: '氣泡卡片',
    navProgressBarSub: '進度條',
    navTabsSub: '分頁列',
    navTableSub: '表格',
    navTagSub: '標籤與篩選',
    navTextareaSub: '多行文字',
    navToastSub: '訊息提示',
    navTooltipSub: '文字提示',
    navTreeSub: '樹狀元件',
    navSpinButtonSub: '步進輸入框',
    navTokensTitle: 'Design Tokens',
    navTokensSub: '變數與材質',
  },
  controls: controlsZhTW,
  brands: {
    default: 'Fluent 藍',
    teal: 'Teal 青碧',
    violet: 'Violet 堇紫',
    forest: 'Forest 森綠',
  },
  radiusPresets: {
    none: '直角 0px',
    small: '緊湊 2px',
    medium: '預設 4px',
    large: '柔和 6px',
    xlarge: '圓潤 8px',
    '2xlarge': '大圓角 12px',
  },
  overview: {
    tocHighlights: '核心架構',
    tocTheming: '主題、品牌色與材質',
    tocShadowRules: 'Shadow DOM 規範',
    tocRoadmap: '按需封裝路線',
    descBeforeCode: '基於官方 ',
    descMidCode: '（Fluent 2 規範）的 Vue 3 輕量二次封裝元件庫。保留官方互動與無障礙邏輯，聚焦 ',
    descAfterCode: ' 雙向繫結、TypeScript 型別提示與獨立 Design Tokens 主題體系。',
    bannerTitle: 'Fluent 2 Web Components for Vue 3',
    bannerSub: '開箱即用依賴 @fluentui/web-components v3 · 459+ 官方變數 · Acrylic / Mica 材質',
    ctaTokens: '檢視 Design Tokens',
    ctaGithub: 'GitHub 原始碼',
    highlightsTitle: '核心架構',
    highlights: {
      thinTitle: '薄封裝策略',
      thinDescBefore: '不重寫底層互動與無障礙，僅封裝 Vue ',
      thinDescAfter: '、Props/Emits/Slots 型別與預設屬性。',
      tokensTitle: '獨立 Design Tokens',
      tokensDescBefore: '拆分語意變數、品牌色與 Acrylic/Mica 材質層，支援 ',
      tokensDescAfter: ' 全域切換與局部巢狀。',
      reuseTitle: '按需擴充與複用',
      reuseDescBefore: '已設定 Vite ',
      reuseDescAfter: ' 與多入口子路徑匯出，開箱即用，便於作為私有套件或 Monorepo 子套件複用。',
    },
    themingTitle: '主題、品牌色與材質',
    themingSubPrefix: '目前解析主題：',
    themingSubMid: '。切換品牌色階或圓角基準值可即時覆寫全站樣式，下方同時示範 ',
    themingSubSuffix: ' 局部反色與 Acrylic 浮層材質。',
    brandGroupAriaLabel: '選擇品牌色',
    radiusGroupAriaLabel: '選擇全站圓角預設',
    radiusCustomLabel: '自訂基準 (px)',
    radiusResetLabel: '重設預設',
    radiusResolvedLabel: '目前解析圓角',
    scopedLightTag: '淺色區域',
    scopedDarkTag: '深色區域',
    scopedAcrylicTitle: 'Acrylic 浮層 + Mica 底板',
    scopedLightSub: '半透明毛玻璃 + 細高光描邊',
    scopedDarkSub: '任意層級局部巢狀反色',
    shadowTitle: 'Shadow DOM 樣式覆蓋規範',
    shadowSub: '統一遵循以下四級優先順序，避免強行穿透內部私有結構導致官方升級失效。',
    shadowRules: [
      {
        level: 'L1 首選',
        title: '覆寫 Design Tokens',
        desc: 'CSS 變數天然穿透 Shadow DOM，色彩、圓角、字體與間距統一透過 Token 覆寫。',
        sample: '--colorBrandBackground: #6b4fbb;',
      },
      {
        level: 'L2 推薦',
        title: '官方 ::part() 局部微調',
        desc: '需要調整內部節點樣式時，僅使用官方公開暴露的 part 名稱，不依賴私有結構。',
        sample: 'fluent-text-input::part(control) { ... }',
      },
      {
        level: 'L3 常規',
        title: '宿主與插槽版面樣式',
        desc: '尺寸、外距以及 Acrylic / Mica 材質表面直接作用於宿主標籤與插槽內容。',
        sample: '.vfk-surface-acrylic { backdrop-filter: ... }',
      },
      {
        level: 'L4 禁止',
        title: '禁止強行穿透內部結構',
        desc: '不透過腳本修改 shadowRoot，不依賴未宣告的內部類別名稱；Vue 的 :deep() 對 Shadow DOM 無效。',
        sample: '× shadowRoot / :deep()',
      },
    ],
    roadmapTitle: '按需封裝路線',
    roadmapSub: '基礎按鈕、全套表單與輸入元件、日期選擇、步進輸入框、色板單選、樹狀元件、分頁列與浮層選單、對話方塊與抽屜、徽章、多行文字框、訊息提示、氣泡卡片、骨架屏、文字提示、計數徽章、頁面橫幅、錨點提示氣泡、進度條、文字標籤、標籤與可互動標籤、連結與頭像、手風琴、分隔線、載入指示器、滑桿、評分顯示、圖片、連結按鈕、複合按鈕、卡片、側欄與頂欄下拉導覽、表格、檔案上傳、空狀態佔位（46 組元件）已完成，後續按需擴充其餘元件。',
    roadmapStatusDone: '已實作',
    roadmapStatusPlanned: '規劃中',
    roadmapItems: [
      {
        name: 'VfkButton / VfkToggleButton',
        tag: '<fluent-button>',
        desc: '操作按鈕與按壓切換按鈕，支援外觀/尺寸/形狀、圖示插槽與 disabledFocusable',
        status: 'done',
        page: 'button',
      },
      {
        name: 'VfkInput / VfkSelect',
        tag: '<fluent-text-input>',
        desc: '受控文字輸入與下拉選擇器，支援 v-model、前後綴與富內容選項',
        status: 'done',
        page: 'select',
      },
      {
        name: 'VfkCombobox',
        tag: '<fluent-dropdown type="combobox">',
        desc: '可輸入下拉框，支援即時前綴篩選、freeform 自訂輸入與鍵盤導覽',
        status: 'done',
        page: 'combobox',
      },
      {
        name: 'VfkSearchBox',
        tag: 'VfkInput + dismiss',
        desc: '基於 VfkInput 擴充的搜尋框，內建前置搜尋圖示、聚焦/有值清除按鈕（還原焦點）與 Enter/Escape 快捷鍵',
        status: 'done',
        page: 'search-box',
      },
      {
        name: 'VfkCheckbox / VfkSwitch',
        tag: '<fluent-switch>',
        desc: '三態核取方塊與布林開關，自動關聯標籤並支援左右標籤位置',
        status: 'done',
        page: 'switch',
      },
      {
        name: 'VfkRadioGroup / VfkRadio',
        tag: '<fluent-radio-group>',
        desc: '受控單選組，支援垂直/水平排列、圓形與分段兩種外觀、方向鍵導覽與整組停用',
        status: 'done',
        page: 'radio',
      },
      {
        name: 'VfkField',
        tag: '<fluent-field>',
        desc: '表單欄位容器，統一承載標籤、元件、校驗回饋圖示與提示文字',
        status: 'done',
        page: 'field',
      },
      {
        name: 'VfkTree / VfkTreeItem',
        tag: '<fluent-tree>',
        desc: '多層樹狀元件，支援 v-model 選取、分組展開收合與前後綴/右側插槽（已用於左側選單）',
        status: 'done',
        page: 'tree',
      },
      {
        name: 'VfkSwatchPicker',
        tag: 'radiogroup / radio',
        desc: '色板單選元件，支援 4 檔尺寸、3 種形狀、格狀版面與 roving tabindex 方向鍵導覽',
        status: 'done',
        page: 'swatch-picker',
      },
      {
        name: 'VfkTabList / VfkMenu',
        tag: '<fluent-tablist>',
        desc: '水平/垂直分頁列與原生 Popover 浮層選單（支援拆分按鈕、多選/單選項、子選單與右鍵選單）',
        status: 'done',
        page: 'tabs',
      },
      {
        name: 'VfkDialog / VfkDrawer',
        tag: '<fluent-dialog>',
        desc: '模態、非模態與警報對話方塊，以及左右滑出的抽屜，基於原生 <dialog> 提供焦點陷阱與 Escape 關閉',
        status: 'done',
        page: 'dialog',
      },
      {
        name: 'VfkBadge',
        tag: '<fluent-badge>',
        desc: '徽章元件，支援四種外觀、八種語意顏色、六段尺寸與三種形狀',
        status: 'done',
        page: 'badge',
      },
      {
        name: 'VfkTextarea',
        tag: '<fluent-textarea>',
        desc: '多行文字框，支援受控 v-model、三種外觀、拖曳縮放與隨內容自動增高',
        status: 'done',
        page: 'textarea',
      },
      {
        name: 'VfkToaster / VfkToast',
        tag: 'Light DOM',
        desc: '訊息提示，四種語意、bar/body 兩種外觀與六向定位，宣告式 v-model 與 useToaster() 命令式雙用法',
        status: 'done',
        page: 'toast',
      },
      {
        name: 'VfkTooltip',
        tag: '<fluent-tooltip>',
        desc: '文字提示，基於原生 Popover 與錨點定位，懸停或聚焦觸發並自動關聯 aria-describedby',
        status: 'done',
        page: 'tooltip',
      },
      {
        name: 'VfkCounterBadge',
        tag: '<fluent-counter-badge>',
        desc: '計數徽章，支援超量截斷、showZero 與圓點模式，外觀體系沿用 VfkBadge',
        status: 'done',
        page: 'counter-badge',
      },
      {
        name: 'VfkMessageBar',
        tag: '<fluent-message-bar>',
        desc: '頁面內橫幅，支援四種語意、單列/多列排版、內建狀態圖示與關閉按鈕',
        status: 'done',
        page: 'message-bar',
      },
      {
        name: 'VfkMessageBubble',
        tag: 'Light DOM',
        desc: '錨點跟隨自動消失提示氣泡，支援 DOM/座標錨定、五檔語意色與全域互動收合',
        status: 'done',
        page: 'message-bubble',
      },
      {
        name: 'VfkProgressBar',
        tag: '<fluent-progress-bar>',
        desc: '進度條，支援確定/不確定進度、自訂區間、三段厚度（含 extra-large）、自訂高度變數與三種狀態配色',
        status: 'done',
        page: 'progress-bar',
      },
      {
        name: 'VfkLabel / VfkLink',
        tag: '<fluent-label>',
        desc: '表單標籤與文字連結：三段尺寸、兩種字重、必填星號，以及 subtle 外觀、行內模式與前後圖示',
        status: 'done',
        page: 'label',
      },
      {
        name: 'VfkAvatar',
        tag: '<fluent-avatar>',
        desc: '頭像：圖片、自動/自訂首字母、14 段尺寸、colorful 雜湊配色、線上狀態與角標插槽',
        status: 'done',
        page: 'avatar',
      },
      {
        name: 'VfkAccordion / VfkAccordionItem',
        tag: '<fluent-accordion>',
        desc: '手風琴，支援 single / multi 展開模式、v-model 受控、四段字號、箭頭位置與自訂箭頭',
        status: 'done',
        page: 'accordion',
      },
      {
        name: 'VfkDivider',
        tag: '<fluent-divider>',
        desc: '分隔線，支援水平 / 垂直、三種外觀、兩側留白與帶文字排版',
        status: 'done',
        page: 'divider',
      },
      {
        name: 'VfkSpinner',
        tag: '<fluent-spinner>',
        desc: '載入指示器，七段尺寸與 primary / inverted 兩種外觀',
        status: 'done',
        page: 'spinner',
      },
      {
        name: 'VfkSlider',
        tag: '<fluent-slider>',
        desc: '滑桿，數值 v-model、兩段尺寸、水平 / 垂直方向與步進刻度',
        status: 'done',
        page: 'slider',
      },
      {
        name: 'VfkRatingDisplay',
        tag: '<fluent-rating-display>',
        desc: '評分顯示，三種顏色、三段尺寸與自訂圖示',
        status: 'done',
        page: 'rating-display',
      },
      {
        name: 'VfkImage',
        tag: '<fluent-image>',
        desc: '圖片，四種填滿方式、三種形狀與邊框 / 陰影',
        status: 'done',
        page: 'image',
      },
      {
        name: 'VfkAnchorButton',
        tag: '<fluent-anchor-button>',
        desc: '連結按鈕，外觀為按鈕、語意為連結，5 種外觀與原生連結屬性',
        status: 'done',
        page: 'anchor-button',
      },
      {
        name: 'VfkCompoundButton',
        tag: '<fluent-compound-button>',
        desc: '複合按鈕，主文案加說明文字，介面與 VfkButton 一致',
        status: 'done',
        page: 'compound-button',
      },
      {
        name: 'VfkPopover',
        tag: 'Light DOM',
        desc: '氣泡卡片，支援八個方位自動翻轉、三種外觀、箭頭、懸停觸發與受控開合',
        status: 'done',
        page: 'popover',
      },
      {
        name: 'VfkSkeleton / VfkSkeletonItem',
        tag: 'Light DOM',
        desc: '骨架屏，三種形狀、20 檔尺寸、掃光與脈衝動畫，支援實色與半透明外觀',
        status: 'done',
        page: 'skeleton',
      },
      {
        name: 'VfkTag / VfkInteractionTag',
        tag: 'Light DOM',
        desc: '標籤與可互動標籤，支援三種外觀、三檔尺寸、兩種形狀、選取態與關閉按鈕',
        status: 'done',
        page: 'tag',
      },
      {
        name: 'VfkCard / VfkCardHeader / VfkCardPreview / VfkCardFooter',
        tag: 'Light DOM',
        desc: '卡片容器，四種外觀、三檔尺寸、選取與停用態，支援整卡點擊、鍵盤觸發與圖片預覽貼邊',
        status: 'done',
        page: 'card',
      },
      {
        name: 'VfkNavDrawer / VfkNavItem',
        tag: 'Light DOM',
        desc: '側欄導覽，組合內嵌抽屜與樹狀元件，支援 v-model 選取、可展開分組、頭部與底部區域',
        status: 'done',
        page: 'nav-drawer',
      },
      {
        name: 'VfkNavDropdown / VfkNavDropdownItem',
        tag: 'Light DOM',
        desc: '頂欄下拉導覽，基於 VfkPopover 支援桌面懸停展開、點擊直達、觸控首次輕觸展開與原生連結插槽',
        status: 'done',
        page: 'nav-dropdown',
      },
      {
        name: 'VfkTable',
        tag: 'Light DOM',
        desc: '設定式基礎表格，支援三種尺寸、受控/非受控排序、選取列外觀、吸頂表頭與空狀態',
        status: 'done',
        page: 'table',
      },
      {
        name: 'VfkDatePicker',
        tag: 'VfkInput + VfkPopover',
        desc: '單日選擇器，支援本地整數日期校驗、min / max 範圍限制、清除、每週起始日與完整鍵盤導覽',
        status: 'done',
        page: 'date-picker',
      },
      {
        name: 'VfkSpinButton',
        tag: 'VfkInput',
        desc: '步進輸入框，支援小數精度捨入、邊界裁剪、翻頁步進、隱藏按鈕與完整鍵盤導覽',
        status: 'done',
        page: 'spin-button',
      },
      {
        name: 'VfkFileUpload',
        tag: 'Light DOM',
        desc: '檔案上傳元件，支援 dropzone / button / overlay 三種形態及類型、大小與數量校驗',
        status: 'done',
        page: 'file-upload',
      },
      {
        name: 'VfkEmptyState',
        tag: 'Light DOM',
        desc: '空狀態佔位容器，支援 dashed / plain 外觀、三段尺寸、置中/靠起始側對齊、自訂背景與按需插槽',
        status: 'done',
        page: 'empty-state',
      },
      {
        name: 'VfkTable 多選與鍵盤導覽',
        tag: '後續',
        desc: '列多選、全選 / 半選與方向鍵格線導覽',
        status: 'planned',
      },
    ],
  },
  tokens: {
    eyebrow: '主題與變數',
    descBeforeCode: '所有色彩、字級、間距、圓角、陰影與材質變數統一維護在獨立樣式層，天然穿透 ',
    descMidCode: ' 的 Shadow DOM。點選任意項目即可複製 ',
    descAfterCode: '。',
    tabsAriaLabel: '變數分類',
    tabColors: '色彩變數',
    tabSurfaces: '材質表面',
    tabTypography: '排版刻度',
    tabElevation: '圓角與陰影',
    tabSpacing: '間距刻度',
    filterPlaceholder: '篩選色彩變數...',
    filterAriaLabel: '篩選色彩變數',
    clearFilterAriaLabel: '清除篩選',
    emptyFilterPrefix: '沒有符合「',
    emptyFilterSuffix: '」的色彩變數。',
    colorGroups: {
      background: '中性背景（Background）',
      foregroundStroke: '中性文字與描邊（Foreground & Stroke）',
      brand: '品牌色（Brand）',
      status: '語意狀態色（Status）',
    },
    colorLabels: {
      '--colorNeutralBackground1': '主面板 / 卡片',
      '--colorNeutralBackground2': '畫布 / 次級面板',
      '--colorNeutralBackground3': '填充輸入 / 側欄',
      '--colorNeutralBackground4': '深層背景',
      '--colorNeutralBackgroundDisabled': '停用背景',
      '--colorNeutralBackgroundInverted': '反色背景',
      '--colorNeutralForeground1': '主正文',
      '--colorNeutralForeground2': '次要文字',
      '--colorNeutralForeground3': '說明文字',
      '--colorNeutralForegroundDisabled': '停用文字',
      '--colorNeutralStroke1': '預設描邊',
      '--colorNeutralStroke2': '分隔線描邊',
      '--colorNeutralStrokeAccessible': '高對比元件描邊',
      '--colorStrokeFocus2': '鍵盤焦點外框',
      '--colorBrandBackground': '品牌主底色',
      '--colorBrandBackgroundHover': '品牌懸停底色',
      '--colorBrandBackgroundPressed': '品牌按下底色',
      '--colorBrandBackground2': '品牌淺底色',
      '--colorBrandForeground1': '品牌主前景',
      '--colorCompoundBrandStroke': '品牌啟用指示線',
      '--colorStatusSuccessBackground1': '成功淺底',
      '--colorStatusSuccessBackground3': '成功實心',
      '--colorStatusWarningBackground1': '警告淺底',
      '--colorStatusWarningBackground3': '警告實心',
      '--colorStatusDangerBackground1': '錯誤淺底',
      '--colorStatusDangerBackground3': '錯誤實心',
    },
    surfacesTitle: 'Acrylic（亞克力）與 Mica（雲母）材質',
    surfacesSub: '自動適配淺色/深色主題，在不支援 backdrop-filter 或開啟「減少透明效果」時自動回退。',
    acrylicTitle: 'Acrylic 亞克力浮層',
    acrylicDesc: '適合頂欄、浮層選單、側邊抽屜與內容卡片',
    micaTitle: 'Mica 雲母畫布',
    micaDesc: '低飽和品牌色微染色，適合應用主底板與大面積容器',
    surfaceListTitle: '材質變數清單',
    surfaceNotes: {
      '--vfkSurfaceAcrylicBg': '亞克力半透明填充色',
      '--vfkSurfaceAcrylicBlur': '亞克力背景模糊半徑（24px）',
      '--vfkSurfaceAcrylicBorder': '亞克力細高光描邊',
      '--vfkSurfaceMicaBg': '雲母畫布柔和漸層底色',
      '--vfkSurfaceMicaCardBg': '雲母次級卡片表面色',
    },
    indicatorTitle: '通用選中指示條（.vfk-selection-indicator）',
    indicatorSub: '不修改宿主內距，支援四邊方向、6 種啟用狀態、--slot 插槽模式與 sticky 凍結欄相容；點擊下方項目切換選中態。',
    indicatorVerticalTitle: '豎條模式（左 / 右自適應長度）',
    indicatorHorizontalTitle: '橫條模式（頂 / 底對齊內距）',
    indicatorSlotTitle: '插槽模式（雙偽元素被佔用）',
    indicatorStickyTitle: '凍結欄相容（:where 0 權重定位）',
    indicatorSingleLine: '單行項目：高度較低時自動置中並保底 16px。',
    indicatorMultiLine: '多行項目：指示條隨上下內距與首末行中線自動拉長，始終貼合正文視覺高度。',
    indicatorTopLabel: '頂部橫條（--top）與文字內距對齊',
    indicatorBottomLabel: '底部橫條（--bottom）與文字內距對齊',
    indicatorSlotLabel: '已使用 ::before 紅點與 ::after 計數',
    indicatorSlotHint: '附加 .vfk-selection-indicator--slot 與直接子元素 __bar，並自訂橘色變數。',
    indicatorStickyColHead: '凍結欄（sticky）',
    indicatorStickyColExtra: '捲動欄位',
    indicatorStickyHint: '橫向捲動表格，確認指示條宿主未破壞 sticky 吸左效果。',
    indicatorLeftToggle: '左側',
    indicatorRightToggle: '右側',
    typeSamples: {
      caption1: '輔助說明、表單提示與標註文字',
      body1: '預設正文與表單元件內容排版',
      body1Strong: '按鈕文字與強調型清單項目',
      body2: '大號元件與引導段落文字',
      subtitle1: '章節標題與對話框標題',
      title3: '模組主標題',
      title2: '頁面級大標題',
    },
    shadowsTitle: '陰影層級（Shadows）',
    shadowNotes: {
      '--shadow2': '卡片預設輕陰影',
      '--shadow4': '卡片標準高度',
      '--shadow8': '懸停卡片 / Tooltip / Toast',
      '--shadow16': '選單 / 下拉浮層 / Popover',
      '--shadow28': '抽屜面板',
      '--shadow64': '模態對話框',
    },
    radiusTitle: '圓角刻度（Border Radius）',
    radiusControlSub: '切換全站圓角預設或輸入自訂 px 基準值，下方 11 檔刻度會即時重新計算。',
    radiusCompareTitle: '局部圓角覆蓋對比（VfkThemeProvider）',
    radiusCompareSub: '透過 :radius 屬性為局部容器單獨設定圓角檔位，不影響外部全域樣式。',
    radiusCompareSampleInput: '輸入範例文字',
    radiusCompareSampleCheck: '記住選擇',
    radiusCompareSampleButton: '確定',
    neutralTitle: '中性表面與描邊色板（Neutral Surface & Stroke）',
    neutralSub: '切換全域中性色板預設，或透過 VfkThemeProvider 的 :neutral 屬性在局部作用域覆寫表面與描邊變數',
    neutralGroupAriaLabel: '選擇全域中性色板預設',
    neutralResetLabel: '重設預設',
    neutralPresets: {
      default: '預設 Fluent',
      slate: '深炭面板',
      highContrast: '高對比描邊',
    },
    neutralCompareDefaultTitle: '目前全域樣式',
    neutralCompareScopedTitle: '局部 :neutral 作用域',
    neutralCompareSampleInput: '對比中性描邊與輸入背景',
    neutralCompareSampleButton: '主要操作',
    neutralCompareSampleSubtle: '次要操作',
  },
}

const enUS: DemoMessages = {
  common: {
    onThisPage: 'On this page',
    copy: 'Copy',
    copied: 'Copied',
    copiedVar: 'Copied var(...)',
    copyFontSize: 'Copy size',
    showCode: 'Show code',
    hideCode: 'Hide code',
    liveCode: 'Live code',
    liveCanvas: 'Live canvas',
    controlsPanel: 'Controls',
    themeFollow: 'Inherit',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    apiKindProp: 'Prop',
    apiType: 'Type',
    apiDefault: 'Default',
    apiDescription: 'Description',
  },
  shell: {
    navAriaLabel: 'Component navigation',
    searchPlaceholder: 'Search components or tokens...',
    searchAriaLabel: 'Search components or tokens',
    clearSearchAriaLabel: 'Clear search',
    emptySearchPrefix: 'No results matching "',
    emptySearchSuffix: '"',
    openMenuAriaLabel: 'Toggle navigation menu',
    docsTab: 'Docs',
    breadcrumbAriaLabel: 'Breadcrumb',
    themeSwitchAriaLabel: 'Switch theme',
    langSwitchAriaLabel: 'Switch language',
    groupOverview: 'Overview',
    groupComponents: 'Components',
    groupDesignSystem: 'Design System',
    navOverviewTitle: 'Introduction',
    navOverviewSub: 'Start',
    navAccordionSub: 'Accordion',
    navAnchorButtonSub: 'Anchor',
    navAvatarSub: 'Portrait',
    navBadgeSub: 'Label',
    navButtonSub: 'Action',
    navCompoundButtonSub: 'Compound',
    navCardSub: 'Card',
    navToggleButtonSub: 'Toggle',
    navInputSub: 'Text Field',
    navLabelSub: 'Form Label',
    navLinkSub: 'Hyperlink',
    navSearchBoxSub: 'Search',
    navSelectSub: 'Dropdown',
    navSkeletonSub: 'Skeleton',
    navSwatchPickerSub: 'Color Swatch',
    navSpinnerSub: 'Spinner',
    navImageSub: 'Image',
    navRatingDisplaySub: 'Rating Display',
    navSliderSub: 'Slider',
    navCheckboxSub: 'Tri-state',
    navComboboxSub: 'Autocomplete',
    navCounterBadgeSub: 'Count',
    navDatePickerSub: 'Date picker',
    navDialogSub: 'Modal',
    navDrawerSub: 'Side Panel',
    navEmptyStateSub: 'Empty State',
    navDividerSub: 'Divider',
    navSwitchSub: 'Toggle',
    navRadioSub: 'Single Choice',
    navFieldSub: 'Form Wrapper',
    navFileUploadSub: 'File upload',
    navMenuSub: 'Popover Menu',
    navMessageBarSub: 'Banner',
    navMessageBubbleSub: 'Anchor bubble',
    navNavDrawerSub: 'Side nav',
    navNavDropdownSub: 'Navbar dropdown',
    navPopoverSub: 'Popover',
    navProgressBarSub: 'Progress',
    navTabsSub: 'TabList',
    navTableSub: 'Table',
    navTagSub: 'Tag & Filter',
    navTextareaSub: 'Multiline',
    navToastSub: 'Toast',
    navTooltipSub: 'Hint',
    navTreeSub: 'Hierarchy',
    navSpinButtonSub: 'Spin button',
    navTokensTitle: 'Design Tokens',
    navTokensSub: 'Tokens & Surfaces',
  },
  controls: controlsEnUS,
  brands: {
    default: 'Fluent Blue',
    teal: 'Teal',
    violet: 'Violet',
    forest: 'Forest',
  },
  radiusPresets: {
    none: 'None 0px',
    small: 'Small 2px',
    medium: 'Medium 4px',
    large: 'Large 6px',
    xlarge: 'XLarge 8px',
    '2xlarge': '2XLarge 12px',
  },
  overview: {
    tocHighlights: 'Architecture',
    tocTheming: 'Theming, Brand & Surfaces',
    tocShadowRules: 'Shadow DOM Rules',
    tocRoadmap: 'Component Roadmap',
    descBeforeCode: 'A lightweight Vue 3 thin-wrapper component library built on official ',
    descMidCode: ' (Fluent 2). Keeps native interaction and accessibility intact while adding ',
    descAfterCode: ', TypeScript types, and an independent Design Tokens theme layer.',
    bannerTitle: 'Fluent 2 Web Components for Vue 3',
    bannerSub: 'Ready-to-use @fluentui/web-components v3 · 459+ Tokens · Acrylic & Mica Surfaces',
    ctaTokens: 'Explore Design Tokens',
    ctaGithub: 'GitHub',
    highlightsTitle: 'Core Architecture',
    highlights: {
      thinTitle: 'Thin Wrapper Strategy',
      thinDescBefore: 'Delegates interaction and ARIA to official elements, focusing on Vue ',
      thinDescAfter: ', typed Props/Emits/Slots, and consistent defaults.',
      tokensTitle: 'Independent Design Tokens',
      tokensDescBefore: 'Separates semantic tokens, brand ramps, and Acrylic/Mica surfaces with ',
      tokensDescAfter: ' switching and scoped nesting.',
      reuseTitle: 'Incremental & Reusable',
      reuseDescBefore: 'Preconfigured with Vite ',
      reuseDescAfter: ' and subpath exports for private packages or Monorepo workspaces.',
    },
    themingTitle: 'Theming, Brand & Surfaces',
    themingSubPrefix: 'Resolved theme: ',
    themingSubMid: '. Pick a brand ramp or radius base value to update styles globally, and preview ',
    themingSubSuffix: ' scoped nesting with Acrylic & Mica surfaces below.',
    brandGroupAriaLabel: 'Select brand color',
    radiusGroupAriaLabel: 'Select global border radius preset',
    radiusCustomLabel: 'Custom base (px)',
    radiusResetLabel: 'Reset default',
    radiusResolvedLabel: 'Resolved radii',
    scopedLightTag: 'Light Scope',
    scopedDarkTag: 'Dark Scope',
    scopedAcrylicTitle: 'Acrylic Panel + Mica Canvas',
    scopedLightSub: 'Translucent blur with subtle highlight stroke',
    scopedDarkSub: 'Nested dark scope at any container level',
    shadowTitle: 'Shadow DOM Styling Rules',
    shadowSub: 'Follow these four priority levels to customize safely without breaking on upstream updates.',
    shadowRules: [
      {
        level: 'L1 Preferred',
        title: 'Override Design Tokens',
        desc: 'CSS variables pierce Shadow DOM naturally. Customize colors, radii, fonts, and spacing via tokens first.',
        sample: '--colorBrandBackground: #6b4fbb;',
      },
      {
        level: 'L2 Recommended',
        title: 'Official ::part() Selectors',
        desc: 'Use only officially exposed part names when adjusting internal layout or styling.',
        sample: 'fluent-text-input::part(control) { ... }',
      },
      {
        level: 'L3 Standard',
        title: 'Host & Slotted Styling',
        desc: 'Apply dimensions, spacing, and Acrylic/Mica surface classes directly to host elements and Light DOM slots.',
        sample: '.vfk-surface-acrylic { backdrop-filter: ... }',
      },
      {
        level: 'L4 Avoid',
        title: 'No Private DOM Piercing',
        desc: 'Never mutate shadowRoot internals or target undocumented classes; Vue :deep() does not cross Shadow DOM.',
        sample: '× shadowRoot / :deep()',
      },
    ],
    roadmapTitle: 'Incremental Wrapper Roadmap',
    roadmapSub: 'Core buttons, the full form and picker set, DatePicker, SpinButton, Tree, Tabs, Menu, Dialog, Drawer, Badge, Textarea, Toast, Popover, Skeleton, Tooltip, CounterBadge, MessageBar, MessageBubble, ProgressBar, Label, Tag, Link, Avatar, Accordion, Divider, Spinner, Slider, RatingDisplay, Image, AnchorButton, CompoundButton, Card, NavDrawer, NavDropdown, Table, FileUpload, and EmptyState (46 component suites) are implemented; remaining controls follow on demand.',
    roadmapStatusDone: 'Done',
    roadmapStatusPlanned: 'Planned',
    roadmapItems: [
      {
        name: 'VfkButton / VfkToggleButton',
        tag: '<fluent-button>',
        desc: 'Action and toggle buttons with appearances, sizes, shapes, icon slots, and disabledFocusable',
        status: 'done',
        page: 'button',
      },
      {
        name: 'VfkInput / VfkSelect',
        tag: '<fluent-text-input>',
        desc: 'Controlled text input and dropdown select with v-model, prefix/suffix, and rich options',
        status: 'done',
        page: 'select',
      },
      {
        name: 'VfkCombobox',
        tag: '<fluent-dropdown type="combobox">',
        desc: 'Editable combobox with live prefix filtering, freeform input, and keyboard navigation',
        status: 'done',
        page: 'combobox',
      },
      {
        name: 'VfkSearchBox',
        tag: 'VfkInput + dismiss',
        desc: 'Search input extending VfkInput with leading search icon, focus/value-driven clear button, and Enter/Escape shortcuts',
        status: 'done',
        page: 'search-box',
      },
      {
        name: 'VfkCheckbox / VfkSwitch',
        tag: '<fluent-switch>',
        desc: 'Tri-state checkbox and boolean switch with automatic label pairing and labelPosition',
        status: 'done',
        page: 'switch',
      },
      {
        name: 'VfkRadioGroup / VfkRadio',
        tag: '<fluent-radio-group>',
        desc: 'Controlled radio group with vertical/horizontal layout, circle and segmented appearances, arrow-key navigation, and disabled states',
        status: 'done',
        page: 'radio',
      },
      {
        name: 'VfkField',
        tag: '<fluent-field>',
        desc: 'Form field wrapper pairing label, control, validation status icon/message, and hint',
        status: 'done',
        page: 'field',
      },
      {
        name: 'VfkTree / VfkTreeItem',
        tag: '<fluent-tree>',
        desc: 'Hierarchical tree with v-model selection, expand-only groups, and start/end/aside slots (used in this sidebar)',
        status: 'done',
        page: 'tree',
      },
      {
        name: 'VfkSwatchPicker',
        tag: 'radiogroup / radio',
        desc: 'Single-select color swatch picker with 4 sizes, 3 shapes, grid layout, and roving tabindex navigation',
        status: 'done',
        page: 'swatch-picker',
      },
      {
        name: 'VfkTabList / VfkMenu',
        tag: '<fluent-tablist>',
        desc: 'Horizontal/vertical tabs and native Popover menus with split buttons, checkable items, submenus, and context menus',
        status: 'done',
        page: 'tabs',
      },
      {
        name: 'VfkDialog / VfkDrawer',
        tag: '<fluent-dialog>',
        desc: 'Modal, non-modal, and alert dialogs plus start/end drawers, with native <dialog> focus trapping and Escape dismissal',
        status: 'done',
        page: 'dialog',
      },
      {
        name: 'VfkBadge',
        tag: '<fluent-badge>',
        desc: 'Badge with four appearances, eight semantic colors, six sizes, and three shapes',
        status: 'done',
        page: 'badge',
      },
      {
        name: 'VfkTextarea',
        tag: '<fluent-textarea>',
        desc: 'Multi-line textarea with controlled v-model, three appearances, resize handles, and auto-resize',
        status: 'done',
        page: 'textarea',
      },
      {
        name: 'VfkToaster / VfkToast',
        tag: 'Light DOM',
        desc: 'Toast notifications with four intents, bar/body appearances, six positions, and both declarative v-model and imperative useToaster() APIs',
        status: 'done',
        page: 'toast',
      },
      {
        name: 'VfkTooltip',
        tag: '<fluent-tooltip>',
        desc: 'Tooltip positioned by native Popover and anchor positioning, triggered on hover or focus',
        status: 'done',
        page: 'tooltip',
      },
      {
        name: 'VfkCounterBadge',
        tag: '<fluent-counter-badge>',
        desc: 'Counter badge with overflow truncation, showZero, and dot mode on the VfkBadge appearance system',
        status: 'done',
        page: 'counter-badge',
      },
      {
        name: 'VfkMessageBar',
        tag: '<fluent-message-bar>',
        desc: 'Inline banner with four intents, single/multi-line layouts, built-in status icon, and dismiss button',
        status: 'done',
        page: 'message-bar',
      },
      {
        name: 'VfkMessageBubble',
        tag: 'Light DOM',
        desc: 'Anchor-following auto-dismiss bubble with DOM/point anchoring, five intents, and global interaction dismissal',
        status: 'done',
        page: 'message-bubble',
      },
      {
        name: 'VfkProgressBar',
        tag: '<fluent-progress-bar>',
        desc: 'Progress bar with determinate/indeterminate states, custom ranges, three thicknesses (including extra-large), custom height variable, and validation colors',
        status: 'done',
        page: 'progress-bar',
      },
      {
        name: 'VfkLabel / VfkLink',
        tag: '<fluent-label>',
        desc: 'Form label and hyperlink: three sizes, two weights, required asterisk, subtle appearance, inline mode, and start/end icons',
        status: 'done',
        page: 'label',
      },
      {
        name: 'VfkAvatar',
        tag: '<fluent-avatar>',
        desc: 'Avatar with images, generated or custom initials, 14 sizes, colorful hashed colors, presence state, and a badge slot',
        status: 'done',
        page: 'avatar',
      },
      {
        name: 'VfkAccordion / VfkAccordionItem',
        tag: '<fluent-accordion>',
        desc: 'Accordion with single / multi expand modes, v-model, four sizes, marker position, and custom markers',
        status: 'done',
        page: 'accordion',
      },
      {
        name: 'VfkDivider',
        tag: '<fluent-divider>',
        desc: 'Divider with horizontal / vertical orientation, three appearances, inset, and with-content layout',
        status: 'done',
        page: 'divider',
      },
      {
        name: 'VfkSpinner',
        tag: '<fluent-spinner>',
        desc: 'Spinner with seven sizes and primary / inverted appearances',
        status: 'done',
        page: 'spinner',
      },
      {
        name: 'VfkSlider',
        tag: '<fluent-slider>',
        desc: 'Slider with numeric v-model, two sizes, horizontal / vertical orientation, and step ticks',
        status: 'done',
        page: 'slider',
      },
      {
        name: 'VfkRatingDisplay',
        tag: '<fluent-rating-display>',
        desc: 'Rating display with three colors, three sizes, and a custom icon',
        status: 'done',
        page: 'rating-display',
      },
      {
        name: 'VfkImage',
        tag: '<fluent-image>',
        desc: 'Image with four fits, three shapes, and border / shadow',
        status: 'done',
        page: 'image',
      },
      {
        name: 'VfkAnchorButton',
        tag: '<fluent-anchor-button>',
        desc: 'Anchor button with button appearance, link semantics, five appearances, and native link attributes',
        status: 'done',
        page: 'anchor-button',
      },
      {
        name: 'VfkCompoundButton',
        tag: '<fluent-compound-button>',
        desc: 'Compound button with a description under the label, same API as VfkButton',
        status: 'done',
        page: 'compound-button',
      },
      {
        name: 'VfkPopover',
        tag: 'Light DOM',
        desc: 'Popover with eight auto-flipping placements, three appearances, an arrow, hover opening, and controlled state',
        status: 'done',
        page: 'popover',
      },
      {
        name: 'VfkSkeleton / VfkSkeletonItem',
        tag: 'Light DOM',
        desc: 'Skeleton with three shapes, 20 sizes, wave / pulse animations, and opaque or translucent appearance',
        status: 'done',
        page: 'skeleton',
      },
      {
        name: 'VfkTag / VfkInteractionTag',
        tag: 'Light DOM',
        desc: 'Tags and interactive tags with three appearances, three sizes, two shapes, selection, and dismiss buttons',
        status: 'done',
        page: 'tag',
      },
      {
        name: 'VfkCard / VfkCardHeader / VfkCardPreview / VfkCardFooter',
        tag: 'Light DOM',
        desc: 'Card container with four appearances, three sizes, selected and disabled states, whole-card interaction, keyboard activation, and edge-to-edge previews',
        status: 'done',
        page: 'card',
      },
      {
        name: 'VfkNavDrawer / VfkNavItem',
        tag: 'Light DOM',
        desc: 'Side navigation composed from an inline drawer and tree, with v-model selection, expandable groups, and header / footer areas',
        status: 'done',
        page: 'nav-drawer',
      },
      {
        name: 'VfkNavDropdown / VfkNavDropdownItem',
        tag: 'Light DOM',
        desc: 'Top navbar dropdown built on VfkPopover with desktop hover-open, direct link click-through, touch first-tap open, and native link slots',
        status: 'done',
        page: 'nav-dropdown',
      },
      {
        name: 'VfkTable',
        tag: 'Light DOM',
        desc: 'Configuration-driven table with three sizes, controlled or uncontrolled sorting, selected rows, a sticky header, and an empty state',
        status: 'done',
        page: 'table',
      },
      {
        name: 'VfkDatePicker',
        tag: 'VfkInput + VfkPopover',
        desc: 'Single-day date picker with local integer date validation, min / max bounds, clearable state, firstDayOfWeek toggle, and full keyboard navigation',
        status: 'done',
        page: 'date-picker',
      },
      {
        name: 'VfkSpinButton',
        tag: 'VfkInput',
        desc: 'Numeric stepper input with decimal precision rounding, min / max clamping, stepPage support, hideControls, and keyboard navigation',
        status: 'done',
        page: 'spin-button',
      },
      {
        name: 'VfkFileUpload',
        tag: 'Light DOM',
        desc: 'File upload control with dropzone, button, and overlay variants plus accept / maxSize / maxFiles validation',
        status: 'done',
        page: 'file-upload',
      },
      {
        name: 'VfkEmptyState',
        tag: 'Light DOM',
        desc: 'Empty-state placeholder container with dashed / plain appearance, three sizes, center / start alignment, custom background, and on-demand slots',
        status: 'done',
        page: 'empty-state',
      },
      {
        name: 'VfkTable multi-select & keyboard navigation',
        tag: 'Upcoming',
        desc: 'Row multi-select, select-all / indeterminate states, and arrow-key grid navigation',
        status: 'planned',
      },
    ],
  },
  tokens: {
    eyebrow: 'Theme',
    descBeforeCode: 'Colors, typography, spacing, radii, shadows, and surfaces live in an independent CSS layer that flows into ',
    descMidCode: ' Shadow DOM. Click any item to copy ',
    descAfterCode: '.',
    tabsAriaLabel: 'Token categories',
    tabColors: 'Colors',
    tabSurfaces: 'Surfaces',
    tabTypography: 'Typography',
    tabElevation: 'Radius & Shadows',
    tabSpacing: 'Spacing',
    filterPlaceholder: 'Filter color tokens...',
    filterAriaLabel: 'Filter color tokens',
    clearFilterAriaLabel: 'Clear filter',
    emptyFilterPrefix: 'No color tokens matching "',
    emptyFilterSuffix: '".',
    colorGroups: {
      background: 'Neutral Background',
      foregroundStroke: 'Neutral Foreground & Stroke',
      brand: 'Brand',
      status: 'Status',
    },
    colorLabels: {
      '--colorNeutralBackground1': 'Primary Surface / Card',
      '--colorNeutralBackground2': 'Canvas / Secondary Surface',
      '--colorNeutralBackground3': 'Filled Input / Sidebar',
      '--colorNeutralBackground4': 'Deep Surface',
      '--colorNeutralBackgroundDisabled': 'Disabled Surface',
      '--colorNeutralBackgroundInverted': 'Inverted Surface',
      '--colorNeutralForeground1': 'Primary Text',
      '--colorNeutralForeground2': 'Secondary Text',
      '--colorNeutralForeground3': 'Caption / Helper Text',
      '--colorNeutralForegroundDisabled': 'Disabled Text',
      '--colorNeutralStroke1': 'Default Stroke',
      '--colorNeutralStroke2': 'Divider Stroke',
      '--colorNeutralStrokeAccessible': 'Accessible Control Stroke',
      '--colorStrokeFocus2': 'Focus Ring Stroke',
      '--colorBrandBackground': 'Brand Primary Fill',
      '--colorBrandBackgroundHover': 'Brand Hover Fill',
      '--colorBrandBackgroundPressed': 'Brand Pressed Fill',
      '--colorBrandBackground2': 'Brand Subtle Fill',
      '--colorBrandForeground1': 'Brand Foreground',
      '--colorCompoundBrandStroke': 'Active Brand Indicator',
      '--colorStatusSuccessBackground1': 'Success Subtle',
      '--colorStatusSuccessBackground3': 'Success Solid',
      '--colorStatusWarningBackground1': 'Warning Subtle',
      '--colorStatusWarningBackground3': 'Warning Solid',
      '--colorStatusDangerBackground1': 'Danger Subtle',
      '--colorStatusDangerBackground3': 'Danger Solid',
    },
    surfacesTitle: 'Acrylic & Mica Surfaces',
    surfacesSub: 'Adapts automatically to Light/Dark themes and falls back cleanly when backdrop-filter is unsupported or prefers-reduced-transparency is enabled.',
    acrylicTitle: 'Acrylic Surface',
    acrylicDesc: 'Ideal for toolbars, popovers, drawers, and floating context cards',
    micaTitle: 'Mica Canvas',
    micaDesc: 'Subtle brand-tinted backdrop tailored for application shells and containers',
    surfaceListTitle: 'Surface Tokens',
    surfaceNotes: {
      '--vfkSurfaceAcrylicBg': 'Translucent acrylic fill color',
      '--vfkSurfaceAcrylicBlur': 'Acrylic backdrop blur radius (24px)',
      '--vfkSurfaceAcrylicBorder': 'Subtle acrylic highlight stroke',
      '--vfkSurfaceMicaBg': 'Soft gradient mica canvas background',
      '--vfkSurfaceMicaCardBg': 'Translucent card fill over mica canvas',
    },
    indicatorTitle: 'Shared Selection Indicator (.vfk-selection-indicator)',
    indicatorSub: 'Leaves host padding untouched, supports four edges, six activation states, --slot mode, and sticky frozen columns. Click items below to toggle selection.',
    indicatorVerticalTitle: 'Vertical Bars (Left / Right Adaptive Length)',
    indicatorHorizontalTitle: 'Horizontal Bars (Top / Bottom Padding Aligned)',
    indicatorSlotTitle: 'Slot Mode (Both Pseudo-elements Occupied)',
    indicatorStickyTitle: 'Sticky Column Compatibility (:where 0 Specificity)',
    indicatorSingleLine: 'Single-line item (16px minimum).',
    indicatorMultiLine: 'Multi-line item: stretches between vertical padding and line midpoints to match the content block.',
    indicatorTopLabel: 'Top bar (--top) aligned with inline padding',
    indicatorBottomLabel: 'Bottom bar (--bottom) aligned with inline padding',
    indicatorSlotLabel: 'Uses ::before dot and ::after counter',
    indicatorSlotHint: 'Adds .vfk-selection-indicator--slot with direct child __bar and custom warning color.',
    indicatorStickyColHead: 'Frozen Column (sticky)',
    indicatorStickyColExtra: 'Scroll Column',
    indicatorStickyHint: 'Scroll horizontally to confirm sticky positioning stays intact.',
    indicatorLeftToggle: 'Left',
    indicatorRightToggle: 'Right',
    typeSamples: {
      caption1: 'Helper copy, form hints, and subtle annotations',
      body1: 'Default body text and form control content',
      body1Strong: 'Button labels and emphasized list items',
      body2: 'Large controls and introductory paragraphs',
      subtitle1: 'Section headings and dialog titles',
      title3: 'Module primary heading',
      title2: 'Page-level display heading',
    },
    shadowsTitle: 'Shadows',
    shadowNotes: {
      '--shadow2': 'Subtle resting card shadow',
      '--shadow4': 'Standard card elevation',
      '--shadow8': 'Hovered card / Tooltip / Toast',
      '--shadow16': 'Menu / Dropdown / Popover',
      '--shadow28': 'Drawer surface',
      '--shadow64': 'Modal dialog',
    },
    radiusTitle: 'Border Radius',
    radiusControlSub: 'Pick a global radius preset or enter a custom px base value to recalculate all 11 tiers live.',
    radiusCompareTitle: 'Scoped radius override (VfkThemeProvider)',
    radiusCompareSub: 'Use the :radius prop on a local container without affecting global styles.',
    radiusCompareSampleInput: 'Sample input',
    radiusCompareSampleCheck: 'Remember choice',
    radiusCompareSampleButton: 'Confirm',
    neutralTitle: 'Neutral Surface & Stroke',
    neutralSub: 'Switch global neutral presets or apply scoped overrides via VfkThemeProvider :neutral',
    neutralGroupAriaLabel: 'Select global neutral palette preset',
    neutralResetLabel: 'Reset default',
    neutralPresets: {
      default: 'Default Fluent',
      slate: 'Slate panels',
      highContrast: 'High-contrast stroke',
    },
    neutralCompareDefaultTitle: 'Current global style',
    neutralCompareScopedTitle: 'Scoped :neutral container',
    neutralCompareSampleInput: 'Compare neutral border and fill',
    neutralCompareSampleButton: 'Primary action',
    neutralCompareSampleSubtle: 'Secondary',
  },
}

export const demoMessages: Record<DemoLocale, DemoMessages> = {
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  'en-US': enUS,
}
