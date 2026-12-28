import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { Calendar, Combobox, DatePicker, DateRangePicker, Field, type DateRange } from "../src/index.js";

const meta = { title: "Components/Pickers" } satisfies Meta;
export default meta;
type Story = StoryObj;

const cities = [
  { value: "taipei", label: "台北" },
  { value: "taichung", label: "台中" },
  { value: "tainan", label: "台南" },
  { value: "taitung", label: "台東" },
  { value: "taoyuan", label: "桃園" },
  { value: "hsinchu", label: "新竹" },
  { value: "kaohsiung", label: "高雄" },
  { value: "keelung", label: "基隆" },
  { value: "yilan", label: "宜蘭" },
  { value: "hualien", label: "花蓮" },
];

const column = "grid max-w-80 content-start gap-5";

export const ComboboxStory: Story = {
  name: "Combobox",
  render: () => (
    <div className={column}>
      <Field label="城市">
        <Combobox options={cities} defaultValue="taipei" />
      </Field>
      <Field label="分公司">
        <Combobox multiple options={cities} defaultValue={["taipei", "tainan"]} placeholder="搜尋城市" />
      </Field>
      <Field label="出貨地" error="請選擇出貨地">
        <Combobox options={cities} placeholder="搜尋城市" />
      </Field>
      <Field label="停用" disabled>
        <Combobox options={cities} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const city = canvas.getByRole("combobox", { name: "城市" });
    await expect(city).toHaveValue("台北");
    await expect(city.closest("[role=group]")).toHaveProperty("offsetHeight", 36);
    await userEvent.clear(city);
    await userEvent.type(city, "台");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(4));
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect(city).toHaveValue("台中");

    const branches = canvas.getByRole("combobox", { name: "分公司" });
    await userEvent.type(branches, "火星");
    await expect(await screen.findByText("找不到「火星」")).toBeInTheDocument();
    await userEvent.clear(branches);
    await userEvent.type(branches, "高雄");
    await userEvent.click(await screen.findByRole("option", { name: "高雄" }));
    await expect(canvas.getByRole("button", { name: "移除高雄" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "移除台南" }));
    await expect(canvas.queryByRole("button", { name: "移除台南" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("combobox", { name: "出貨地" })).toBeInvalid();
    await expect(canvas.getByRole("combobox", { name: "停用" })).toBeDisabled();
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
};

export const ComboboxOpen: Story = {
  name: "Combobox, open",
  render: () => (
    <div className={column}>
      <Combobox aria-label="城市" options={cities} defaultValue="taipei" />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "顯示選項" }));
    const list = await screen.findByRole("listbox");
    await waitFor(() => expect(list).toBeVisible());
    // An open list shows everything, not only what matches the picked value.
    await expect(within(list).getAllByRole("option")).toHaveLength(cities.length);
    await expect(within(list).getByRole("option", { name: "台北" })).toHaveAttribute("aria-selected", "true");
  },
};

const december = new Date(2026, 11, 1);

export const CalendarStory: Story = {
  name: "Calendar",
  render: () => {
    const [day, setDay] = React.useState<Date>(new Date(2026, 11, 23));
    const [days, setDays] = React.useState([new Date(2026, 11, 4), new Date(2026, 11, 11), new Date(2026, 11, 18)]);
    const [range, setRange] = React.useState<{ from: Date; to?: Date }>({
      from: new Date(2026, 11, 8),
      to: new Date(2026, 11, 11),
    });
    return (
      <div className="flex flex-wrap gap-6">
        <Calendar value={day} onValueChange={setDay} min={new Date(2026, 11, 3)} />
        <Calendar type="range" value={range} onValueChange={setRange} />
        <Calendar type="multiple" value={days} onValueChange={setDays} defaultMonth={december} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const [single, range] = canvas.getAllByRole("grid") as [HTMLElement, HTMLElement];
    await expect(within(single).getByRole("button", { name: /12月2日/ })).toBeDisabled();
    await userEvent.click(within(single).getByRole("button", { name: /12月24日/ }));
    await expect(within(single).getByRole("button", { name: /12月24日.*已選取/ })).toBeVisible();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(within(single).getByRole("button", { name: /12月25日.*已選取/ })).toHaveFocus();

    // The third click starts a new range, and a click before the start turns it around.
    await userEvent.click(within(range).getByRole("button", { name: /12月16日/ }));
    await expect(within(range).getAllByRole("button", { name: /已選取/ })).toHaveLength(1);
    await userEvent.click(within(range).getByRole("button", { name: /12月14日/ }));
    await expect(within(range).getAllByRole("button", { name: /已選取/ })).toHaveLength(3);
  },
};

const onDate = fn();

export const DatePickerStory: Story = {
  name: "Date Picker",
  render: () => (
    <div className={column}>
      <Field label="到期日" description="到期後自動失效">
        <DatePicker defaultValue={new Date(2026, 11, 31)} min={new Date(2026, 11, 11)} onValueChange={onDate} />
      </Field>
      <Field label="開始時間">
        <DatePicker showTime />
      </Field>
      <Field label="結束日" error="結束日不可早於開始日">
        <DatePicker defaultValue={new Date(2026, 11, 1)} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    onDate.mockClear();
    const field = canvas.getByLabelText("到期日");
    await expect(field).toHaveValue("2026-12-31");

    // Typing: a date before the first one that is allowed goes back.
    await userEvent.clear(field);
    await userEvent.type(field, "2026/12/20{Enter}");
    await expect(field).toHaveValue("2026-12-20");
    await userEvent.clear(field);
    await userEvent.type(field, "2026-12-01");
    await userEvent.tab();
    await expect(field).toHaveValue("2026-12-20");
    await expect(onDate).toHaveBeenCalledTimes(1);

    // Picking: nothing changes before Apply, and Esc leaves the date alone.
    await userEvent.click(canvas.getAllByRole("button", { name: "開啟日曆" })[0]!);
    const panel = await screen.findByRole("dialog");
    await waitFor(() => expect(within(panel).getByRole("button", { name: /12月20日/ })).toHaveFocus());
    await userEvent.click(within(panel).getByRole("button", { name: /12月25日/ }));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await expect(field).toHaveValue("2026-12-20");

    const start = canvas.getByLabelText("開始時間");
    await userEvent.type(start, "2026-12-11 9:05{Enter}");
    await expect(start).toHaveValue("2026-12-11 09:05");
    await userEvent.click(start);
    await userEvent.keyboard("{ArrowDown}");
    const next = await screen.findByRole("dialog");
    const time = within(next).getByLabelText("時間");
    await expect(time).toHaveValue("09:05");
    await userEvent.clear(time);
    await userEvent.type(time, "2561");
    await expect(within(next).getByRole("button", { name: "套用" })).toBeDisabled();
    await userEvent.clear(time);
    await userEvent.type(time, "1430");
    await userEvent.click(within(next).getByRole("button", { name: /12月12日/ }));
    await userEvent.click(within(next).getByRole("button", { name: "套用" }));
    await expect(start).toHaveValue("2026-12-12 14:30");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

export const DateRangePickerStory: Story = {
  name: "Date Range Picker",
  render: () => {
    const [range, setRange] = React.useState<DateRange | null>({
      from: new Date(2026, 11, 5),
      to: new Date(2026, 11, 11, 23, 59),
    });
    return (
      <div className="max-w-90">
        <Field label="時間區間">
          <DateRangePicker
            showTime
            value={range}
            onValueChange={setRange}
            min={new Date(2026, 10, 11)}
            max={new Date(2026, 11, 11)}
            hint="可查詢 2026-11-11 以後"
          />
        </Field>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("時間區間");
    await expect(field).toHaveValue("2026-12-05 00:00 – 2026-12-11 23:59");
    await userEvent.click(canvas.getByRole("button", { name: "開啟日曆" }));
    const panel = await screen.findByRole("dialog");
    await waitFor(() => expect(panel).toBeVisible());
    await expect(within(panel).getByText("已選 7 天・可查詢 2026-11-11 以後")).toBeVisible();
    await userEvent.click(within(panel).getByRole("button", { name: /11月30日/ }));
    await expect(within(panel).getByText(/已選 1 天/)).toBeVisible();
    await userEvent.click(within(panel).getByRole("button", { name: /12月2日/ }));
    await expect(within(panel).getByText(/已選 3 天/)).toBeVisible();
    await userEvent.click(within(panel).getByRole("button", { name: "套用" }));
    await expect(field).toHaveValue("2026-11-30 00:00 – 2026-12-02 23:59");

    // On one day, the end time cannot be before the start time.
    await userEvent.clear(field);
    await userEvent.type(field, "2026-12-11 10:00 – 12:00{Enter}");
    await expect(field).toHaveValue("2026-12-11 10:00 – 12:00");
    await userEvent.click(canvas.getByRole("button", { name: "開啟日曆" }));
    const again = await screen.findByRole("dialog");
    const end = within(again).getByLabelText("結束・2026-12-11");
    await userEvent.clear(end);
    await userEvent.type(end, "09:00");
    await expect(within(again).getByText("結束時間不可早於開始時間")).toBeInTheDocument();
    await expect(within(again).getByRole("button", { name: "套用" })).toBeDisabled();
    await userEvent.clear(end);
    await userEvent.type(end, "23:59");
    await waitFor(() => expect(again).toBeVisible());
  },
};
