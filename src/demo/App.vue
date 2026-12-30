<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { useTheme, version, VfkSearchBox, VfkTree, VfkTreeItem, type ThemeMode } from '../index'
import '../styles/index.css'
import './styles.css'
import DemoIcons, { type DemoIconName } from './components/DemoIcons.vue'
import DemoLogo from './components/DemoLogo.vue'
import { useDemoI18n } from './i18n'
import AccordionPage from './pages/AccordionPage.vue'
import AnchorButtonPage from './pages/AnchorButtonPage.vue'
import AvatarPage from './pages/AvatarPage.vue'
import BadgePage from './pages/BadgePage.vue'
import ButtonPage from './pages/ButtonPage.vue'
import CardPage from './pages/CardPage.vue'
import CheckboxPage from './pages/CheckboxPage.vue'
import ComboboxPage from './pages/ComboboxPage.vue'
import CompoundButtonPage from './pages/CompoundButtonPage.vue'
import CounterBadgePage from './pages/CounterBadgePage.vue'
import DatePickerPage from './pages/DatePickerPage.vue'
import DialogPage from './pages/DialogPage.vue'
import DividerPage from './pages/DividerPage.vue'
import DrawerPage from './pages/DrawerPage.vue'
import EmptyStatePage from './pages/EmptyStatePage.vue'
import LabelPage from './pages/LabelPage.vue'
import LinkPage from './pages/LinkPage.vue'
import FieldPage from './pages/FieldPage.vue'
import FileUploadPage from './pages/FileUploadPage.vue'
import ImagePage from './pages/ImagePage.vue'
import InputPage from './pages/InputPage.vue'
import MenuPage from './pages/MenuPage.vue'
import MessageBarPage from './pages/MessageBarPage.vue'
import MessageBubblePage from './pages/MessageBubblePage.vue'
import NavDrawerPage from './pages/NavDrawerPage.vue'
import NavDropdownPage from './pages/NavDropdownPage.vue'
import PopoverPage from './pages/PopoverPage.vue'
import ProgressBarPage from './pages/ProgressBarPage.vue'
import OverviewPage, { type DemoPageId } from './pages/OverviewPage.vue'
import RatingDisplayPage from './pages/RatingDisplayPage.vue'
import RadioPage from './pages/RadioPage.vue'
import SearchBoxPage from './pages/SearchBoxPage.vue'
import SelectPage from './pages/SelectPage.vue'
import SkeletonPage from './pages/SkeletonPage.vue'
import SliderPage from './pages/SliderPage.vue'
import SpinButtonPage from './pages/SpinButtonPage.vue'
import SpinnerPage from './pages/SpinnerPage.vue'
import SwatchPickerPage from './pages/SwatchPickerPage.vue'
import SwitchPage from './pages/SwitchPage.vue'
import TabsPage from './pages/TabsPage.vue'
import TablePage from './pages/TablePage.vue'
import TagPage from './pages/TagPage.vue'
import TextareaPage from './pages/TextareaPage.vue'
import ToggleButtonPage from './pages/ToggleButtonPage.vue'
import TokensPage from './pages/TokensPage.vue'
import ToastPage from './pages/ToastPage.vue'
import TooltipPage from './pages/TooltipPage.vue'
import TreePage from './pages/TreePage.vue'

interface NavItem {
  id: DemoPageId
  title: string
  sub?: string
  folderKey?: string
  folderTitle?: string
  groupKey: 'overview' | 'components' | 'designSystem'
  groupLabel: string
  icon: DemoIconName
  keywords: string
}

interface NavFolderEntry {
  kind: 'folder'
  key: string
  title: string
  children: NavItem[]
}

interface NavLeafEntry {
  kind: 'leaf'
  item: NavItem
}

type NavEntry = NavFolderEntry | NavLeafEntry

const { mode, setTheme } = useTheme()
const { locale, messages, localeOptions, setLocale } = useDemoI18n()

const navItems = computed<NavItem[]>(() => [
  {
    id: 'overview',
    title: messages.value.shell.navOverviewTitle,
    sub: messages.value.shell.navOverviewSub,
    groupKey: 'overview',
    groupLabel: messages.value.shell.groupOverview,
    icon: 'grid',
    keywords: 'overview introduction home 概览 概覽 首页 首頁 架构 架構 主题 主題 品牌 材质 材質 logo',
  },
  {
    id: 'accordion',
    title: 'Accordion',
    sub: messages.value.shell.navAccordionSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'accordion',
    keywords:
      'accordion accordionitem vfkaccordion vfkaccordionitem fluent-accordion expand collapse 手风琴 手風琴 折叠 摺疊 展开 展開',
  },
  {
    id: 'anchor-button',
    title: 'AnchorButton',
    sub: messages.value.shell.navAnchorButtonSub,
    folderKey: 'button',
    folderTitle: 'Button',
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'anchor-button',
    keywords:
      'anchor button anchorbutton vfkanchorbutton fluent-anchor-button href link target 链接按钮 連結按鈕 链接 連結 跳转 跳轉 新窗口 新視窗',
  },
  {
    id: 'avatar',
    title: 'Avatar',
    sub: messages.value.shell.navAvatarSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'avatar',
    keywords: 'avatar vfkavatar fluent-avatar initials presence 头像 頭像 首字母 在线 線上 角标 角標',
  },
  {
    id: 'badge',
    title: 'Badge',
    sub: messages.value.shell.navBadgeSub,
    folderKey: 'badge',
    folderTitle: 'Badge',
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'badge',
    keywords: 'badge vfkbadge fluent-badge counter 徽标 徽章 标签 標籤 计数 計數',
  },
  {
    id: 'button',
    title: 'Button',
    sub: messages.value.shell.navButtonSub,
    folderKey: 'button',
    folderTitle: 'Button',
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'button',
    keywords: 'button vfkbutton fluent-button 按钮 按鈕 图标 圖示 action',
  },
  {
    id: 'compound-button',
    title: 'CompoundButton',
    sub: messages.value.shell.navCompoundButtonSub,
    folderKey: 'button',
    folderTitle: 'Button',
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'compound-button',
    keywords:
      'compound button compoundbutton vfkcompoundbutton fluent-compound-button description 复合按钮 複合按鈕 说明文字 說明文字 双行 雙行',
  },
  {
    id: 'toggle-button',
    title: 'ToggleButton',
    sub: messages.value.shell.navToggleButtonSub,
    folderKey: 'button',
    folderTitle: 'Button',
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'toggle',
    keywords: 'toggle button vfktogglebutton fluent-toggle-button pressed mixed 切换按钮 切換按鈕 按压 按壓',
  },
  {
    id: 'card',
    title: 'Card',
    sub: messages.value.shell.navCardSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'card',
    keywords:
      'card cardheader cardpreview cardfooter vfkcard 卡片 卡片容器 图片预览 圖片預覽 选中 選中 可交互 可互動 整卡点击',
  },
  {
    id: 'checkbox',
    title: 'Checkbox',
    sub: messages.value.shell.navCheckboxSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'checkbox',
    keywords: 'checkbox vfkcheckbox fluent-checkbox mixed indeterminate 复选框 核取方塊 勾选 勾選 半选 半選',
  },
  {
    id: 'combobox',
    title: 'Combobox',
    sub: messages.value.shell.navComboboxSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'select',
    keywords: 'combobox vfkcombobox fluent-dropdown autocomplete filter freeform 可输入下拉框 可輸入下拉框 自动完成 自動完成 筛选 篩選',
  },
  {
    id: 'counter-badge',
    title: 'CounterBadge',
    sub: messages.value.shell.navCounterBadgeSub,
    folderKey: 'badge',
    folderTitle: 'Badge',
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'counter-badge',
    keywords: 'counter badge counterbadge vfkcounterbadge fluent-counter-badge count overflow dot 计数 計數 徽标 徽章 角标 角標',
  },
  {
    id: 'date-picker',
    title: 'DatePicker',
    sub: messages.value.shell.navDatePickerSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'date-picker',
    keywords: 'date picker datepicker vfkdatepicker calendar day month year range clearable 日期 日期选择 日期選擇 日历 日曆',
  },
  {
    id: 'dialog',
    title: 'Dialog',
    sub: messages.value.shell.navDialogSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'dialog',
    keywords:
      'dialog modal alert non-modal vfkdialog fluent-dialog overlay backdrop 对话框 對話方塊 模态 模態 弹窗 彈窗',
  },
  {
    id: 'divider',
    title: 'Divider',
    sub: messages.value.shell.navDividerSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'divider',
    keywords:
      'divider vfkdivider fluent-divider separator horizontal vertical 分隔线 分隔線 分割线 分割線',
  },
  {
    id: 'drawer',
    title: 'Drawer',
    sub: messages.value.shell.navDrawerSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'drawer',
    keywords:
      'drawer inline vfkdrawer fluent-drawer side panel sheet 抽屉 抽屜 侧栏 側欄 滑出',
  },
  {
    id: 'empty-state',
    title: 'EmptyState',
    sub: messages.value.shell.navEmptyStateSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'empty-state',
    keywords:
      'empty state emptystate vfkemptystate placeholder blank no data 空状态 空狀態 占位 佔位 无数据 無資料 暂无 暫無',
  },
  {
    id: 'field',
    title: 'Field',
    sub: messages.value.shell.navFieldSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'field',
    keywords: 'field vfkfield fluent-field form label validation hint 表单字段 表單欄位 校验 校驗 提示',
  },
  {
    id: 'file-upload',
    title: 'FileUpload',
    sub: messages.value.shell.navFileUploadSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'file-upload',
    keywords: 'file upload vfkfileupload dropzone overlay accept drag drop 文件上传 檔案上傳 拖放 拖曳 上传 上傳',
  },
  {
    id: 'image',
    title: 'Image',
    sub: messages.value.shell.navImageSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'image',
    keywords:
      'image vfkimage fluent-image picture fit cover contain shape block bordered shadow 图片 圖片 图像 圖像 填充 填滿 圆形 圓形 裁剪',
  },
  {
    id: 'input',
    title: 'Input',
    sub: messages.value.shell.navInputSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'input',
    keywords: 'input vfkinput fluent-text-input text field 输入框 輸入框 文本 文字 v-model',
  },
  {
    id: 'label',
    title: 'Label',
    sub: messages.value.shell.navLabelSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'label',
    keywords: 'label vfklabel fluent-label form required asterisk 标签 標籤 表单标签 表單標籤 必填',
  },
  {
    id: 'link',
    title: 'Link',
    sub: messages.value.shell.navLinkSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'link',
    keywords: 'link vfklink fluent-link anchor href inline subtle 链接 連結 超链接 超連結 行内 行內',
  },
  {
    id: 'menu',
    title: 'Menu',
    sub: messages.value.shell.navMenuSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'menu',
    keywords: 'menu menulist menuitem menubutton popover submenu context vfkmenu fluent-menu 菜单 選單 浮层 浮層 右键 右鍵',
  },
  {
    id: 'message-bar',
    title: 'MessageBar',
    sub: messages.value.shell.navMessageBarSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'message-bar',
    keywords: 'message bar messagebar vfkmessagebar fluent-message-bar banner intent dismiss 横幅 橫幅 提示条 提示條 通知',
  },
  {
    id: 'message-bubble',
    title: 'MessageBubble',
    sub: messages.value.shell.navMessageBubbleSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'message-bubble',
    keywords: 'message bubble messagebubble vfkmessagebubble usemessagebubble anchor toast tip 锚点气泡 錨點氣泡 提示气泡 提示氣泡',
  },
  {
    id: 'nav-drawer',
    title: 'NavDrawer',
    sub: messages.value.shell.navNavDrawerSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'nav-drawer',
    keywords:
      'navdrawer nav item vfknavdrawer vfknavitem sidebar navigation tree menu 侧栏导航 側欄導覽 导航 導覽 侧边栏 側邊欄 抽屉 抽屜',
  },
  {
    id: 'nav-dropdown',
    title: 'NavDropdown',
    sub: messages.value.shell.navNavDropdownSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'menu',
    keywords:
      'navdropdown nav dropdown item vfknavdropdown vfknavdropdownitem top navbar hover menu touch link 顶栏导航 頂欄導覽 导航下拉 導覽下拉 悬停 懸停',
  },
  {
    id: 'popover',
    title: 'Popover',
    sub: messages.value.shell.navPopoverSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'popover',
    keywords:
      'popover vfkpopover floating overlay anchored arrow placement hover 气泡卡片 氣泡卡片 浮层 浮層 弹出卡片 彈出卡片 定位',
  },
  {
    id: 'progress-bar',
    title: 'ProgressBar',
    sub: messages.value.shell.navProgressBarSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'progress-bar',
    keywords: 'progress progressbar vfkprogressbar fluent-progress-bar loading indeterminate 进度条 進度條 加载 載入 进度 進度',
  },
  {
    id: 'radio',
    title: 'RadioGroup',
    sub: messages.value.shell.navRadioSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'radio',
    keywords:
      'radio radiogroup segmented vfkradio vfkradiogroup fluent-radio-group 单选 單選 单选组 單選組 分段',
  },
  {
    id: 'rating-display',
    title: 'RatingDisplay',
    sub: messages.value.shell.navRatingDisplaySub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'rating-display',
    keywords:
      'rating ratingdisplay vfkratingdisplay fluent-rating-display star score review count compact 评分 評分 评分展示 評分顯示 星级 星級 评价 評價',
  },
  {
    id: 'search-box',
    title: 'SearchBox',
    sub: messages.value.shell.navSearchBoxSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'search',
    keywords: 'search searchbox vfksearchbox clear dismiss query 搜索 搜尋 搜索框 搜尋框 清除',
  },
  {
    id: 'select',
    title: 'Select',
    sub: messages.value.shell.navSelectSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'select',
    keywords: 'select option dropdown vfkselect vfkoption fluent-dropdown 下拉 选择器 選擇器 选项 選項',
  },
  {
    id: 'skeleton',
    title: 'Skeleton',
    sub: messages.value.shell.navSkeletonSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'skeleton',
    keywords:
      'skeleton skeletonitem vfkskeleton placeholder loading shimmer wave pulse 骨架屏 骨架 占位 佔位 加载 載入',
  },
  {
    id: 'slider',
    title: 'Slider',
    sub: messages.value.shell.navSliderSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'slider',
    keywords:
      'slider vfkslider fluent-slider range thumb track step vertical 滑块 滑桿 滑动条 滑動條 拖动 拖曳 步进 步進',
  },
  {
    id: 'spin-button',
    title: 'SpinButton',
    sub: messages.value.shell.navSpinButtonSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'spin-button',
    keywords: 'spin button spinbutton vfkspinbutton numeric number stepper step precision 步进 步進 步进输入框 步進輸入框 数字 數字',
  },
  {
    id: 'spinner',
    title: 'Spinner',
    sub: messages.value.shell.navSpinnerSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'spinner',
    keywords:
      'spinner vfkspinner fluent-spinner loading progress indicator 加载 載入 加载中 加载指示器 載入指示器',
  },
  {
    id: 'swatch-picker',
    title: 'SwatchPicker',
    sub: messages.value.shell.navSwatchPickerSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'palette',
    keywords: 'swatch swatchpicker colorswatch vfkswatchpicker color palette picker 色板 色块 色塊 颜色 顏色 选色 選色',
  },
  {
    id: 'switch',
    title: 'Switch',
    sub: messages.value.shell.navSwitchSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'switch',
    keywords: 'switch vfkswitch fluent-switch toggle 开关 開關 切换 切換',
  },
  {
    id: 'tabs',
    title: 'Tabs',
    sub: messages.value.shell.navTabsSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'tabs',
    keywords: 'tab tabs tablist vfktab vfktablist fluent-tablist 标签页 分頁列 选项卡 選項卡',
  },
  {
    id: 'table',
    title: 'Table',
    sub: messages.value.shell.navTableSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'table',
    keywords:
      'table datatable vfktable columns rows sort sticky header 表格 数据表 資料表 排序 列 表头 表頭',
  },
  {
    id: 'tag',
    title: 'Tag',
    sub: messages.value.shell.navTagSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'tag',
    keywords:
      'tag tags interactiontag vfktag vfktaginteraction vfkinteractiontag chip chips dismiss 标签 標籤 标记 標記 筛选 篩選 可交互 可互動',
  },
  {
    id: 'textarea',
    title: 'Textarea',
    sub: messages.value.shell.navTextareaSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'textarea',
    keywords: 'textarea vfktextarea fluent-textarea multiline resize autoresize 多行 文本域 文字框 自動增高',
  },
  {
    id: 'toast',
    title: 'Toast',
    sub: messages.value.shell.navToastSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'toast',
    keywords:
      'toast toaster vfktoast vfktoaster useToaster notification snackbar alert message 消息提示 訊息提示 通知 提醒 弹出提示 彈出提示',
  },
  {
    id: 'tooltip',
    title: 'Tooltip',
    sub: messages.value.shell.navTooltipSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'tooltip',
    keywords: 'tooltip vfktooltip fluent-tooltip hint hover popover anchor 提示 文字提示 浮层 浮層',
  },
  {
    id: 'tree',
    title: 'Tree',
    sub: messages.value.shell.navTreeSub,
    groupKey: 'components',
    groupLabel: messages.value.shell.groupComponents,
    icon: 'tree',
    keywords: 'tree treeitem vfktree vfktreeitem fluent-tree hierarchy 树 樹 树形 樹狀 菜单 選單 目录 目錄',
  },
  {
    id: 'tokens',
    title: 'Design Tokens',
    sub: messages.value.shell.navTokensSub,
    groupKey: 'designSystem',
    groupLabel: messages.value.shell.groupDesignSystem,
    icon: 'palette',
    keywords:
      'token color theme typography spacing shadow surface acrylic mica 变量 變數 颜色 色彩 字体 字體 阴影 陰影 亚克力 亞克力 云母 雲母',
  },
])

const validPageIds = new Set<DemoPageId>([
  'overview',
  'accordion',
  'anchor-button',
  'avatar',
  'badge',
  'button',
  'card',
  'checkbox',
  'combobox',
  'compound-button',
  'counter-badge',
  'date-picker',
  'dialog',
  'divider',
  'drawer',
  'empty-state',
  'field',
  'file-upload',
  'image',
  'input',
  'label',
  'link',
  'menu',
  'message-bar',
  'message-bubble',
  'nav-drawer',
  'nav-dropdown',
  'popover',
  'progress-bar',
  'radio',
  'rating-display',
  'search-box',
  'select',
  'skeleton',
  'slider',
  'spin-button',
  'spinner',
  'swatch-picker',
  'switch',
  'tabs',
  'table',
  'tag',
  'textarea',
  'toast',
  'toggle-button',
  'tooltip',
  'tree',
  'tokens',
])

function parseHashPage(): DemoPageId {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase() as DemoPageId
  return validPageIds.has(raw) ? raw : 'overview'
}

const currentPage = ref<DemoPageId>(parseHashPage())
const searchQuery = ref('')
const sidebarOpen = ref(false)
const groupExpanded = reactive<Record<NavItem['groupKey'], boolean>>({
  overview: false,
  components: false,
  designSystem: false,
})
const folderExpanded = reactive<Record<string, boolean>>({})

const themeOptions = computed<{ value: ThemeMode; label: string; icon: DemoIconName }[]>(() => [
  { value: 'light', label: messages.value.common.themeLight, icon: 'sun' },
  { value: 'dark', label: messages.value.common.themeDark, icon: 'moon' },
  { value: 'system', label: messages.value.common.themeSystem, icon: 'monitor' },
])

const currentNavItem = computed(
  () => navItems.value.find((item) => item.id === currentPage.value) ?? navItems.value[0],
)

const navGroups = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const filtered = q
    ? navItems.value.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.folderTitle && item.folderTitle.toLowerCase().includes(q)) ||
          (item.sub && item.sub.toLowerCase().includes(q)) ||
          item.keywords.toLowerCase().includes(q),
      )
    : navItems.value

  const order: NavItem['groupKey'][] = ['overview', 'components', 'designSystem']
  return order
    .map((groupKey) => {
      const items = filtered.filter((item) => item.groupKey === groupKey)
      const entries: NavEntry[] = []
      const folderMap = new Map<string, NavFolderEntry>()

      for (const item of items) {
        if (item.folderKey && item.folderTitle) {
          let folder = folderMap.get(item.folderKey)
          if (!folder) {
            folder = {
              kind: 'folder',
              key: item.folderKey,
              title: item.folderTitle,
              children: [],
            }
            folderMap.set(item.folderKey, folder)
            entries.push(folder)
          }
          folder.children.push(item)
        } else {
          entries.push({ kind: 'leaf', item })
        }
      }

      return {
        key: groupKey,
        name: items[0]?.groupLabel ?? '',
        leafCount: items.length,
        entries,
      }
    })
    .filter((group) => group.leafCount > 0)
})

/** 只展开指定分组，同级的其他分组自动收起 */
function expandGroupOnly(target: NavItem['groupKey']) {
  for (const key of Object.keys(groupExpanded) as NavItem['groupKey'][]) {
    groupExpanded[key] = false
  }
  groupExpanded[target] = true
}

/** 只展开指定文件夹，其他文件夹自动收起；首次展开时需要显式写入键 */
function expandFolderOnly(target: string) {
  for (const key of Object.keys(folderExpanded)) {
    folderExpanded[key] = false
  }
  folderExpanded[target] = true
}

/** 收起全部文件夹 */
function collapseFolders() {
  for (const key of Object.keys(folderExpanded)) {
    folderExpanded[key] = false
  }
}

/** 跳到某个页面时展开它所在的分组与文件夹，保证当前条目可见；跳到平级叶子项时收起所有文件夹 */
function ensureGroupVisible(page: DemoPageId) {
  const matched = navItems.value.find((item) => item.id === page)
  if (!matched) return
  expandGroupOnly(matched.groupKey)
  if (matched.folderKey) {
    expandFolderOnly(matched.folderKey)
    return
  }
  collapseFolders()
}

function navigate(page: DemoPageId) {
  currentPage.value = page
  ensureGroupVisible(page)
  sidebarOpen.value = false
  if (window.location.hash !== `#${page}`) {
    window.history.replaceState(null, '', `#${page}`)
  }
  window.scrollTo({ top: 0, behavior: 'auto' })
}

function handleNavSelect(value: string) {
  if (validPageIds.has(value as DemoPageId)) {
    navigate(value as DemoPageId)
  }
}

function handleGroupToggle(groupKey: NavItem['groupKey'], expanded: boolean) {
  if (searchQuery.value.trim()) return
  if (expanded) {
    expandGroupOnly(groupKey)
    return
  }
  groupExpanded[groupKey] = false
}

function handleFolderToggle(folderKey: string, expanded: boolean) {
  if (searchQuery.value.trim()) return
  if (expanded) {
    expandFolderOnly(folderKey)
    return
  }
  folderExpanded[folderKey] = false
}

function handleHashChange() {
  const next = parseHashPage()
  currentPage.value = next
  ensureGroupVisible(next)
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && sidebarOpen.value) {
    sidebarOpen.value = false
  }
}

onMounted(() => {
  ensureGroupVisible(currentPage.value)
  window.addEventListener('hashchange', handleHashChange)
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('hashchange', handleHashChange)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="demo-shell">
    <!-- 移动端抽屉遮罩 -->
    <div
      v-if="sidebarOpen"
      class="demo-backdrop"
      aria-hidden="true"
      @click="sidebarOpen = false"
    />

    <!-- 左侧 Storybook 风格导航栏 -->
    <aside
      class="demo-sidebar"
      :class="{ 'demo-sidebar--open': sidebarOpen }"
      :aria-label="messages.shell.navAriaLabel"
    >
      <a
        class="demo-sidebar__brand"
        href="https://github.com/yysubs/vue-fluent-kit"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span class="demo-sidebar__logo">
          <DemoLogo :size="28" />
        </span>
        <span class="demo-sidebar__brand-name">Vue Fluent Kit</span>
      </a>

      <div class="demo-sidebar__search">
        <VfkSearchBox
          v-model="searchQuery"
          appearance="filled-darker"
          size="medium"
          :placeholder="messages.shell.searchPlaceholder"
          :aria-label="messages.shell.searchAriaLabel"
          :dismiss-label="messages.shell.clearSearchAriaLabel"
        />
      </div>

      <nav class="demo-sidebar__nav">
        <VfkTree
          v-if="navGroups.length > 0"
          class="demo-sidebar-tree"
          :model-value="currentPage"
          size="medium"
          @update:model-value="handleNavSelect"
        >
          <VfkTreeItem
            v-for="group in navGroups"
            :key="group.key"
            class="demo-sidebar-tree__group"
            :value="`group:${group.key}`"
            :selectable="false"
            :expanded="groupExpanded[group.key] || Boolean(searchQuery.trim())"
            @update:expanded="handleGroupToggle(group.key, $event)"
          >
            <span class="demo-sidebar-tree__group-label">{{ group.name }}</span>
            <template #aside>
              <span class="demo-nav-group__count">{{ group.leafCount }}</span>
            </template>

            <template
              v-for="entry in group.entries"
              :key="entry.kind === 'folder' ? `folder:${entry.key}` : entry.item.id"
            >
              <VfkTreeItem
                v-if="entry.kind === 'folder'"
                class="demo-sidebar-tree__folder"
                :value="`folder:${entry.key}`"
                :selectable="false"
                :expanded="folderExpanded[entry.key] || Boolean(searchQuery.trim())"
                @update:expanded="handleFolderToggle(entry.key, $event)"
              >
                <span class="demo-sidebar-tree__title">{{ entry.title }}</span>
                <template #aside>
                  <span class="demo-nav-group__count">{{ entry.children.length }}</span>
                </template>

                <VfkTreeItem
                  v-for="child in entry.children"
                  :key="child.id"
                  class="demo-sidebar-tree__leaf"
                  :value="child.id"
                  :aria-current="currentPage === child.id ? 'page' : undefined"
                  @click="sidebarOpen = false"
                >
                  <template #start>
                    <span class="demo-nav-item__icon">
                      <DemoIcons :name="child.icon" :size="15" />
                    </span>
                  </template>
                  <span class="demo-sidebar-tree__title">{{ child.title }}</span>
                  <template v-if="child.sub" #aside>
                    <span class="demo-nav-item__sub">{{ child.sub }}</span>
                  </template>
                </VfkTreeItem>
              </VfkTreeItem>

              <VfkTreeItem
                v-else
                class="demo-sidebar-tree__leaf"
                :value="entry.item.id"
                :aria-current="currentPage === entry.item.id ? 'page' : undefined"
                @click="sidebarOpen = false"
              >
                <template #start>
                  <span class="demo-nav-item__icon">
                    <DemoIcons :name="entry.item.icon" :size="15" />
                  </span>
                </template>
                <span class="demo-sidebar-tree__title">{{ entry.item.title }}</span>
                <template v-if="entry.item.sub" #aside>
                  <span class="demo-nav-item__sub">{{ entry.item.sub }}</span>
                </template>
              </VfkTreeItem>
            </template>
          </VfkTreeItem>
        </VfkTree>

        <p v-else class="demo-nav-empty">
          {{ messages.shell.emptySearchPrefix }}{{ searchQuery }}{{ messages.shell.emptySearchSuffix }}
        </p>
      </nav>

      <div class="demo-sidebar__footer">
        <span class="demo-sidebar__version">v{{ version }}</span>
      </div>
    </aside>

    <!-- 右侧主工作区 -->
    <div class="demo-main">
      <header class="demo-topbar">
        <div class="demo-topbar__left">
          <button
            type="button"
            class="demo-btn demo-btn--subtle demo-btn--icon demo-topbar__menu-btn"
            :aria-label="messages.shell.openMenuAriaLabel"
            @click="sidebarOpen = !sidebarOpen"
          >
            <DemoIcons :name="sidebarOpen ? 'close' : 'menu'" :size="18" />
          </button>

          <span class="demo-topbar__tab" aria-hidden="true">{{ messages.shell.docsTab }}</span>

          <div class="demo-breadcrumb" :aria-label="messages.shell.breadcrumbAriaLabel">
            <span>{{ currentNavItem.groupLabel }}</span>
            <template v-if="currentNavItem.folderTitle">
              <span class="demo-breadcrumb__sep" aria-hidden="true">/</span>
              <span>{{ currentNavItem.folderTitle }}</span>
            </template>
            <span class="demo-breadcrumb__sep" aria-hidden="true">/</span>
            <span class="demo-breadcrumb__current">{{ currentNavItem.title }}</span>
          </div>
        </div>

        <div class="demo-topbar__right">
          <div class="demo-theme-switch" role="group" :aria-label="messages.shell.langSwitchAriaLabel">
            <button
              v-for="opt in localeOptions"
              :key="opt.value"
              type="button"
              class="demo-theme-switch__btn"
              :class="{ 'demo-theme-switch__btn--active': locale === opt.value }"
              :aria-pressed="locale === opt.value"
              :aria-label="opt.label"
              :title="opt.label"
              @click="setLocale(opt.value)"
            >
              <span>{{ opt.shortLabel }}</span>
            </button>
          </div>

          <div class="demo-theme-switch" role="group" :aria-label="messages.shell.themeSwitchAriaLabel">
            <button
              v-for="opt in themeOptions"
              :key="opt.value"
              type="button"
              class="demo-theme-switch__btn"
              :class="{ 'demo-theme-switch__btn--active': mode === opt.value }"
              :aria-pressed="mode === opt.value"
              @click="setTheme(opt.value)"
            >
              <DemoIcons :name="opt.icon" :size="13" />
              <span class="demo-theme-switch__label">{{ opt.label }}</span>
            </button>
          </div>

          <a
            class="demo-link-btn"
            href="https://github.com/yysubs/vue-fluent-kit"
            target="_blank"
            rel="noopener noreferrer"
          >
            <DemoIcons name="github" :size="14" />
            <span class="demo-link-btn__label">GitHub</span>
          </a>
        </div>
      </header>

      <main class="demo-content">
        <OverviewPage v-if="currentPage === 'overview'" @navigate="navigate" />
        <AccordionPage v-else-if="currentPage === 'accordion'" />
        <AnchorButtonPage v-else-if="currentPage === 'anchor-button'" />
        <AvatarPage v-else-if="currentPage === 'avatar'" />
        <BadgePage v-else-if="currentPage === 'badge'" />
        <ButtonPage v-else-if="currentPage === 'button'" />
        <CardPage v-else-if="currentPage === 'card'" />
        <CheckboxPage v-else-if="currentPage === 'checkbox'" />
        <ComboboxPage v-else-if="currentPage === 'combobox'" />
        <CompoundButtonPage v-else-if="currentPage === 'compound-button'" />
        <CounterBadgePage v-else-if="currentPage === 'counter-badge'" />
        <DatePickerPage v-else-if="currentPage === 'date-picker'" />
        <DialogPage v-else-if="currentPage === 'dialog'" />
        <DividerPage v-else-if="currentPage === 'divider'" />
        <DrawerPage v-else-if="currentPage === 'drawer'" />
        <EmptyStatePage v-else-if="currentPage === 'empty-state'" />
        <FieldPage v-else-if="currentPage === 'field'" />
        <FileUploadPage v-else-if="currentPage === 'file-upload'" />
        <ImagePage v-else-if="currentPage === 'image'" />
        <InputPage v-else-if="currentPage === 'input'" />
        <LabelPage v-else-if="currentPage === 'label'" />
        <LinkPage v-else-if="currentPage === 'link'" />
        <MenuPage v-else-if="currentPage === 'menu'" />
        <MessageBarPage v-else-if="currentPage === 'message-bar'" />
        <MessageBubblePage v-else-if="currentPage === 'message-bubble'" />
        <NavDrawerPage v-else-if="currentPage === 'nav-drawer'" />
        <NavDropdownPage v-else-if="currentPage === 'nav-dropdown'" />
        <PopoverPage v-else-if="currentPage === 'popover'" />
        <ProgressBarPage v-else-if="currentPage === 'progress-bar'" />
        <RadioPage v-else-if="currentPage === 'radio'" />
        <RatingDisplayPage v-else-if="currentPage === 'rating-display'" />
        <SearchBoxPage v-else-if="currentPage === 'search-box'" />
        <SelectPage v-else-if="currentPage === 'select'" />
        <SkeletonPage v-else-if="currentPage === 'skeleton'" />
        <SliderPage v-else-if="currentPage === 'slider'" />
        <SpinButtonPage v-else-if="currentPage === 'spin-button'" />
        <SpinnerPage v-else-if="currentPage === 'spinner'" />
        <SwatchPickerPage v-else-if="currentPage === 'swatch-picker'" />
        <SwitchPage v-else-if="currentPage === 'switch'" />
        <TabsPage v-else-if="currentPage === 'tabs'" />
        <TablePage v-else-if="currentPage === 'table'" />
        <TagPage v-else-if="currentPage === 'tag'" />
        <TextareaPage v-else-if="currentPage === 'textarea'" />
        <ToastPage v-else-if="currentPage === 'toast'" />
        <ToggleButtonPage v-else-if="currentPage === 'toggle-button'" />
        <TooltipPage v-else-if="currentPage === 'tooltip'" />
        <TreePage v-else-if="currentPage === 'tree'" />
        <TokensPage v-else />
      </main>
    </div>
  </div>
</template>
