# 版本更新

1.0.0 之前的新版本可能會改變元件的使用方式。有這種情況時，這個頁面會說明。

## 下一個版本

加入 2026 年 12 月 31 日 Figma 元件庫的顏色、狀態和動態效果。

**新增**

- 錯誤狀態：`Checkbox` 的 `invalid`，以及 `RadioGroup` 和 `ChoiceCardGroup` 可以加上文字的 `error`
- `DataTable`：資料讀取失敗時使用 `error` 和 `onRetry`
- `BarChart`：加上座標軸和格線，`current` 會標示目前這個小時、這一天或這個月。`currentLabel` 和 `formatTick` 可以改變文字，`axis={false}` 會拿掉座標軸。以一週為單位時，七天的名稱都會顯示。
- `toast.warning`
- 動態效果的 class：`duration-fast`、`duration-base` 和 `duration-slow`。電腦設定為減少動態效果時，全部變成 0 ms。

**變更**

- 顏色：在暗色模式中，C-LINK 的主色稍微變亮，Grobest 有新的主色。在亮色模式中，滑過 Grobest 已選取的列時有新的顏色。
- `BarChart` 有兩個數列時，第二個畫成外框。顏色 `muted` 一律畫成外框。
- `LineChart` 超過六個標籤時，從第一個到最後一個平均顯示四個。
- `DataTable` 載入時顯示四列灰色形狀。表格下方的文字先顯示總數，例如「共 1,284 筆・第 1–20 筆」。
- 檔案拖曳到 `FilePicker` 上方時，文字保持不變。內建文字 `releaseFile` 已移除，如果你有傳入自己的版本，請刪除。
- `Select` 的清單打開時會顯示焦點外框。
- 所有欄位中的範例文字使用相同的灰色 `text-tertiary`。之前 `Input`、`Select`、`Combobox` 和選單中的搜尋欄位顏色較深。
- 在編輯器中把滑鼠移到屬性上，都會顯示說明。

**修正**

- `Calendar` 和 `DatePicker`：選取今天時，可以再次看清楚日期數字。

## 0.4.0

最後 9 個元件。Figma 元件庫中的每個元件都有 React 版本了。

**新增**

- 聊天：`Message`、`MessageScroller`、`MessageScrollerEmpty`、`PromptInput`、`Attachment`、`Bubble`、`BubbleReactions`、`Marker`、`Trace`、`TraceLine`
- `Carousel` 和 `Questionnaire`

**變更**

- 有 `hint` 的 `Textarea` 會保留你傳入的 `aria-describedby`。

## 0.3.0

Figma 元件庫中的另外 28 個元件，包含資料、內容、版面、選單和欄位，並支援由右至左書寫的語言。

**新增**

- 資料：`DataTable`、`BulkActionBar`、`BarChart`、`LineChart`、`DonutChart`、`HorizontalBarChart`、`DescriptionList`
- 內容：`Card`、`Item`、`ListRow`、`ListCard`、`Empty`、`Skeleton`、`Kbd`
- 版面：`Accordion`、`Collapsible`、`Resizable`、`ScrollArea`、`AspectRatio`、`Separator`
- 選單和面板：`Command`、`ContextMenu`、`Menubar`、`NavigationMenu`、`Breadcrumb`、`Drawer`、`HoverCard`、`FilterMenu`、`SearchMenu`、`DropdownMenuLinkItem`
- 欄位和按鈕：`InputGroup`、`InputOTP`、`NativeSelect`、`Label`、`PasswordRule`、`ButtonGroup`、`Toggle`
- 由右至左：`WebUIProvider` 的 `direction="rtl"`，搭配 `<html>` 的 `dir="rtl"`

**變更**

- 在暗色模式中，`NotificationPanel` 的背景和 Figma 相同。

## 0.2.0

Figma 元件庫中的另外 18 個元件，主要是表單和管理頁面需要的部分。

**新增**

- 表單：`Combobox`、`DatePicker`、`DateRangePicker`、`Calendar`、`Textarea`、`NumberField`、`RadioGroup`、`ChoiceCardGroup`、`ColorChoiceGroup`、`Slider`、`FilePicker`
- 面板：`Sheet`、`Popover`、`NotificationPanel`
- 檢視：`Tabs`、`StatCard`、`UsageCard`、`Stat`、`Progress`、`Stepper`、`CodeBlock`

**變更**

- Badge 在 CSS grid 中不再撐滿整個寬度。

## 0.1.0

第一個版本，包含 17 個元件：Button、Input、Field、Select、Checkbox、Switch、Toggle Group、Badge、Table、Pagination、Sidebar、Page Header、Dialog、Alert Dialog、Alert、Toast 和 Dropdown Menu，另外也包含 Tooltip、Avatar 和 Spinner。

包含亮色和暗色模式、C-LINK 和 Grobest 的顏色，以及繁體中文和英文的內建文字。需要 React 19。
