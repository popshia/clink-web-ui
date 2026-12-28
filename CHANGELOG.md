# What changed

Until version 1.0.0, a new release can change how a component is used. This page says so when it does.

## Next release

**Changed**

- Your editor now explains every prop when you point at it. How the components look and work stays the same.

## 0.4.0

The last 9 components. Every component of the Figma library now has a React version.

**New**

- Chat: `Message`, `MessageScroller`, `MessageScrollerEmpty`, `PromptInput`, `Attachment`, `Bubble`, `BubbleReactions`, `Marker`, `Trace`, `TraceLine`
- `Carousel` and `Questionnaire`

**Changed**

- `Textarea` with a `hint` keeps the `aria-describedby` that you pass.

## 0.3.0

28 more components from the Figma library, for data, content, layout, menus and fields, and support for languages that read from right to left.

**New**

- Data: `DataTable`, `BulkActionBar`, `BarChart`, `LineChart`, `DonutChart`, `HorizontalBarChart`, `DescriptionList`
- Content: `Card`, `Item`, `ListRow`, `ListCard`, `Empty`, `Skeleton`, `Kbd`
- Layout: `Accordion`, `Collapsible`, `Resizable`, `ScrollArea`, `AspectRatio`, `Separator`
- Menus and panels: `Command`, `ContextMenu`, `Menubar`, `NavigationMenu`, `Breadcrumb`, `Drawer`, `HoverCard`, `FilterMenu`, `SearchMenu`, `DropdownMenuLinkItem`
- Fields and buttons: `InputGroup`, `InputOTP`, `NativeSelect`, `Label`, `PasswordRule`, `ButtonGroup`, `Toggle`
- Right to left: `direction="rtl"` on `WebUIProvider`, together with `dir="rtl"` on `<html>`

**Changed**

- In dark mode, `NotificationPanel` has the same background as in Figma.

## 0.2.0

18 more components from the Figma library, mainly forms and the parts that management pages need.

**New**

- Forms: `Combobox`, `DatePicker`, `DateRangePicker`, `Calendar`, `Textarea`, `NumberField`, `RadioGroup`, `ChoiceCardGroup`, `ColorChoiceGroup`, `Slider`, `FilePicker`
- Panels: `Sheet`, `Popover`, `NotificationPanel`
- Views: `Tabs`, `StatCard`, `UsageCard`, `Stat`, `Progress`, `Stepper`, `CodeBlock`

**Changed**

- Badges no longer stretch to the full width inside a CSS grid.

## 0.1.0

The first version, with 17 components: Button, Input, Field, Select, Checkbox, Switch, Toggle Group, Badge, Table, Pagination, Sidebar, Page Header, Dialog, Alert Dialog, Alert, Toast and Dropdown Menu. Tooltip, Avatar and Spinner are included too.

Light and dark mode, C-LINK and Grobest colors, and built-in texts in Traditional Chinese and English. Needs React 19.
