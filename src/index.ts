declare const __VFK_VERSION__: string

export const version: string = __VFK_VERSION__

export { isFluentCustomElement } from './custom-elements'
export {
  applyBrandTokens,
  applyNeutralTokens,
  applyRadiusTokens,
  resetBrandTokens,
  resetNeutralTokens,
  resetRadiusTokens,
  resolveNeutralTokens,
  resolveRadiusTokens,
  setVfkTheme,
  useTheme,
  VfkThemeProvider,
  type BorderRadiusToken,
  type BrandVariants,
  type NeutralColorToken,
  type NeutralThemeOverrides,
  type NeutralTokenOverrides,
  type NeutralTokensConfig,
  type RadiusConfig,
  type RadiusOverrides,
  type RadiusPreset,
  type ResolvedTheme,
  type ThemeMode,
  type VfkThemeProviderProps,
} from './theme'

export {
  VfkAccordion,
  VfkAccordionItem,
  type AccordionExpandMode,
  type AccordionHeadingLevel,
  type AccordionItemMarkerPosition,
  type AccordionItemSize,
  type AccordionModelValue,
  type VfkAccordionItemProps,
  type VfkAccordionProps,
} from './components/accordion'

export {
  VfkAnchorButton,
  type AnchorButtonReferrerPolicy,
  type AnchorButtonTarget,
  type VfkAnchorButtonProps,
} from './components/anchor-button'

export {
  VfkAvatar,
  type AvatarActive,
  type AvatarAppearance,
  type AvatarColor,
  type AvatarNamedColor,
  type AvatarShape,
  type AvatarSize,
  type VfkAvatarProps,
} from './components/avatar'

export {
  VfkBadge,
  type BadgeAppearance,
  type BadgeColor,
  type BadgeShape,
  type BadgeSize,
  type VfkBadgeProps,
} from './components/badge'

export {
  VfkButton,
  VfkFabGroup,
  type ButtonAppearance,
  type ButtonShape,
  type ButtonSize,
  type ButtonTone,
  type ButtonType,
  type FabGroupDirection,
  type FabGroupPosition,
  type VfkButtonProps,
  type VfkFabGroupProps,
} from './components/button'

export {
  VfkCard,
  VfkCardFooter,
  VfkCardHeader,
  VfkCardPreview,
  type CardAppearance,
  type CardSelectionIndicator,
  type CardSize,
  type VfkCardHeaderProps,
  type VfkCardProps,
} from './components/card'

export {
  VfkCheckbox,
  type CheckboxLabelPosition,
  type CheckboxShape,
  type CheckboxSize,
  type CheckboxValue,
  type VfkCheckboxProps,
} from './components/checkbox'

export {
  VfkCombobox,
  type ComboboxAppearance,
  type ComboboxSize,
  type VfkComboboxProps,
} from './components/combobox'

export {
  VfkCompoundButton,
  type VfkCompoundButtonProps,
} from './components/compound-button'

export {
  VfkCounterBadge,
  type CounterBadgeAppearance,
  type CounterBadgeColor,
  type CounterBadgeShape,
  type CounterBadgeSize,
  type VfkCounterBadgeProps,
} from './components/counter-badge'

export {
  VfkDatePicker,
  type DatePickerFirstDayOfWeek,
  type DatePickerWeekdayLabels,
  type VfkDatePickerProps,
} from './components/date-picker'

export {
  VfkDialog,
  VfkDialogBody,
  VfkDialogHost,
  createDialogController,
  useDialog,
  type DialogAction,
  type DialogActionAppearance,
  type DialogAlertOptions,
  type DialogBaseOptions,
  type DialogConfirmOptions,
  type DialogController,
  type DialogOpenOptions,
  type DialogQueueItem,
  type DialogQueueKind,
  type DialogTone,
  type DialogType,
  type VfkDialogBodyProps,
  type VfkDialogHostProps,
  type VfkDialogProps,
} from './components/dialog'

export {
  VfkDivider,
  type DividerAlignContent,
  type DividerAppearance,
  type DividerOrientation,
  type DividerRole,
  type VfkDividerProps,
} from './components/divider'

export {
  VfkDrawer,
  VfkDrawerBody,
  type DrawerPosition,
  type DrawerSize,
  type DrawerType,
  type VfkDrawerBodyProps,
  type VfkDrawerProps,
} from './components/drawer'

export {
  VfkEmptyState,
  type EmptyStateAlign,
  type EmptyStateAppearance,
  type EmptyStateSize,
  type VfkEmptyStateProps,
} from './components/empty-state'

export {
  VfkField,
  type FieldOrientation,
  type FieldSize,
  type FieldValidationState,
  type VfkFieldProps,
} from './components/field'

export {
  VfkFileUpload,
  type FileUploadRejectedItem,
  type FileUploadRejectReason,
  type FileUploadVariant,
  type VfkFileUploadProps,
} from './components/file-upload'

export {
  VfkImage,
  type ImageFit,
  type ImageShape,
  type VfkImageProps,
} from './components/image'

export {
  VfkInput,
  type InputAppearance,
  type InputSize,
  type InputType,
  type VfkInputProps,
} from './components/input'

export {
  VfkLabel,
  type LabelSize,
  type LabelWeight,
  type VfkLabelProps,
} from './components/label'

export {
  VfkLink,
  type LinkAppearance,
  type LinkReferrerPolicy,
  type LinkTarget,
  type VfkLinkProps,
} from './components/link'

export {
  VfkMenu,
  VfkMenuButton,
  VfkMenuDivider,
  VfkMenuItem,
  VfkMenuList,
  type MenuItemRole,
  type VfkMenuButtonProps,
  type VfkMenuItemProps,
  type VfkMenuProps,
} from './components/menu'

export {
  VfkMessageBar,
  type MessageBarIntent,
  type MessageBarLayout,
  type MessageBarShape,
  type VfkMessageBarProps,
} from './components/message-bar'

export {
  VfkMessageBubble,
  useMessageBubble,
  type MessageBubbleAnchor,
  type MessageBubbleBindings,
  type MessageBubbleCloseReason,
  type MessageBubbleIntent,
  type MessageBubblePlacement,
  type MessageBubbleRole,
  type MessageBubbleShortcutOptions,
  type MessageBubbleShowOptions,
  type MessageBubbleState,
  type MessageBubbleSurfaceClass,
  type UseMessageBubbleReturn,
  type VfkMessageBubbleProps,
} from './components/message-bubble'

export {
  VfkNavDrawer,
  VfkNavItem,
  type VfkNavDrawerProps,
  type VfkNavItemProps,
} from './components/nav-drawer'

export {
  VfkNavDropdown,
  VfkNavDropdownItem,
  type VfkNavDropdownItemProps,
  type VfkNavDropdownProps,
} from './components/nav-dropdown'

export {
  VfkPopover,
  type PopoverAppearance,
  type PopoverPlacement,
  type PopoverRole,
  type PopoverSize,
  type PopoverSurfaceClass,
  type VfkPopoverProps,
} from './components/popover'

export {
  VfkProgressBar,
  type ProgressBarShape,
  type ProgressBarThickness,
  type ProgressBarValidationState,
  type VfkProgressBarProps,
} from './components/progress-bar'

export {
  VfkRadio,
  VfkRadioGroup,
  type RadioGroupAppearance,
  type RadioGroupOrientation,
  type VfkRadioGroupProps,
  type VfkRadioProps,
} from './components/radio'

export {
  VfkRatingDisplay,
  type RatingDisplayColor,
  type RatingDisplaySize,
  type VfkRatingDisplayProps,
} from './components/rating-display'

export {
  VfkSearchBox,
  type SearchBoxAppearance,
  type SearchBoxSize,
  type VfkSearchBoxProps,
} from './components/search-box'

export {
  VfkOption,
  VfkSelect,
  type SelectAppearance,
  type SelectModelValue,
  type SelectSize,
  type VfkOptionProps,
  type VfkSelectProps,
} from './components/select'

export {
  VfkSkeleton,
  VfkSkeletonItem,
  type SkeletonAnimation,
  type SkeletonAppearance,
  type SkeletonShape,
  type SkeletonSize,
  type VfkSkeletonItemProps,
  type VfkSkeletonProps,
} from './components/skeleton'

export {
  VfkSlider,
  type SliderOrientation,
  type SliderSize,
  type VfkSliderProps,
} from './components/slider'

export {
  VfkSpinButton,
  type SpinButtonAppearance,
  type SpinButtonRejectReason,
  type SpinButtonSize,
  type VfkSpinButtonProps,
} from './components/spin-button'

export {
  VfkSpinner,
  type SpinnerAppearance,
  type SpinnerSize,
  type VfkSpinnerProps,
} from './components/spinner'

export {
  VfkColorSwatch,
  VfkSwatchPicker,
  type SwatchPickerLayout,
  type SwatchPickerShape,
  type SwatchPickerSize,
  type SwatchPickerSpacing,
  type VfkColorSwatchProps,
  type VfkSwatchPickerProps,
} from './components/swatch-picker'

export {
  VfkSwitch,
  type SwitchLabelPosition,
  type VfkSwitchProps,
} from './components/switch'

export {
  VfkTable,
  type TableAlign,
  type TableAttrs,
  type TableCellContext,
  type TableCellEventPayload,
  type TableClassValue,
  type TableColumn,
  type TableKey,
  type TableRowContext,
  type TableRowEventPayload,
  type TableSelectedAppearance,
  type TableSize,
  type TableSort,
  type TableSortDirection,
  type VfkTableProps,
} from './components/table'

export {
  VfkTab,
  VfkTabList,
  type TabAppearance,
  type TabOrientation,
  type TabSize,
  type VfkTabListProps,
  type VfkTabProps,
} from './components/tabs'

export {
  VfkInteractionTag,
  VfkTag,
  VfkTagGroup,
  type TagAppearance,
  type TagGroupModelValue,
  type TagGroupVariant,
  type TagSelectedStyle,
  type TagShape,
  type TagSize,
  type VfkInteractionTagProps,
  type VfkTagGroupProps,
  type VfkTagProps,
} from './components/tag'

export {
  VfkTextarea,
  type TextareaAppearance,
  type TextareaResize,
  type TextareaSize,
  type VfkTextareaProps,
} from './components/textarea'

export {
  VfkToast,
  VfkToaster,
  useToaster,
  type ToasterShortcutOptions,
  type ToastAppearance,
  type ToastIntent,
  type ToastPosition,
  type UseToasterReturn,
  type VfkToastItem,
  type VfkToastProps,
  type VfkToasterProps,
} from './components/toast'

export {
  VfkToggleButton,
  type ToggleButtonValue,
  type VfkToggleButtonProps,
} from './components/toggle-button'

export {
  VfkTooltip,
  type TooltipPositioning,
  type VfkTooltipProps,
} from './components/tooltip'

export {
  VfkTree,
  VfkTreeItem,
  type TreeAppearance,
  type TreeSize,
  type TreeToggleDetail,
  type VfkTreeItemProps,
  type VfkTreeProps,
} from './components/tree'
