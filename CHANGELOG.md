# What changed

Until version 1.0.0, a new release can change how a component is used. This page says so when it does.

## Next release

The colors, states and motion of the Figma library of December 31, 2026.

**New**

- Error states: `invalid` on `Checkbox`, and `error` with a text on `RadioGroup` and `ChoiceCardGroup`
- `DataTable`: `error` and `onRetry` for rows that did not load
- `BarChart`: an axis with grid lines, and `current` marks the hour, day or month in progress. `currentLabel` and `formatTick` change the texts, and `axis={false}` leaves the axis out. A week shows the names of all seven days.
- `toast.warning`
- Motion classes: `duration-fast`, `duration-base` and `duration-slow`. All of them are 0 ms when the computer asks for reduced motion.

**Changed**

- Colors: in dark mode, the accent of C-LINK is a little lighter, and Grobest has new accent colors. In light mode, selected rows of Grobest have a new color under the pointer.
- `BarChart` with two series draws the second one as an outline. The color `muted` is always an outline.
- `LineChart` shows four labels, spread evenly from the first to the last, when there are more than six.
- `DataTable` shows four gray rows while it loads. The text below the table says the total first, such as `共 1,284 筆・第 1–20 筆`.
- `FilePicker` keeps its text while a file is over it. The built-in text `releaseFile` is gone, so remove it if you pass your own.
- `Select` shows the focus ring while its list is open.
- Example text has the same gray in every field: `text-tertiary`. It was darker in `Input`, `Select`, `Combobox` and the search field of menus.
- Your editor now explains every prop when you point at it.

**Fixed**

- `Calendar` and `DatePicker`: when today is selected, its number is readable again.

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
