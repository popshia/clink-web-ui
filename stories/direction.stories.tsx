import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import {
  Breadcrumb,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Field,
  Input,
  InputGroup,
  Item,
  Pagination,
  Switch,
  WebUIProvider,
} from "../src/index.js";
import { Bell, ChevronDown, Mail, Search } from "../src/icons.js";

const meta = { title: "Components/Right to left" } satisfies Meta;
export default meta;
type Story = StoryObj;

/** Set `direction` on WebUIProvider, and `dir="rtl"` on `<html>`. */
export const RightToLeft: Story = {
  name: "Right to left",
  render: () => {
    React.useLayoutEffect(() => {
      document.documentElement.dir = "rtl";
      return () => document.documentElement.removeAttribute("dir");
    }, []);
    return (
      <WebUIProvider direction="rtl" locale="en">
        <div lang="ar" className="flex max-w-120 flex-col gap-5">
          <Breadcrumb items={[{ label: "الرئيسية", href: "#home" }, { label: "الأعضاء", href: "#members" }, { label: "ليلى" }]} />
          <Input icon={<Search />} aria-label="بحث" placeholder="بحث عن عضو" />
          <Field label="الاسم" required>
            <Input />
          </Field>
          <Field label="الموقع">
            <InputGroup prefix="https://" placeholder="example.com" />
          </Field>
          <Item
            variant="outline"
            icon={<Mail />}
            title="البريد الإلكتروني"
            description="كل يوم في التاسعة صباحا"
            actions={<Switch aria-label="البريد الإلكتروني" defaultChecked />}
          />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="secondary" className="w-fit">
                  إجراءات
                  <ChevronDown aria-hidden className="size-icon-sm" />
                </Button>
              }
            />
            <DropdownMenuContent>
              <DropdownMenuItem icon={<Bell />} meta="Ctrl+B">
                تنبيه
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Pagination page={2} pageSize={10} total={48} onPageChange={() => {}} />
        </div>
      </WebUIProvider>
    );
  },
  play: async ({ canvas }) => {
    const [first, last] = [canvas.getByRole("link", { name: "الرئيسية" }), canvas.getByText("ليلى")];
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(last.getBoundingClientRect().right);
    const trigger = canvas.getByRole("button", { name: "إجراءات" });
    await userEvent.click(trigger);
    const menu = await screen.findByRole("menu");
    // The menu lines up with the right edge of its button, but keeps 5px from the edge of the window.
    await waitFor(() =>
      expect(Math.abs(menu.getBoundingClientRect().right - trigger.getBoundingClientRect().right)).toBeLessThanOrEqual(5),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    // The handle of a switch that is on sits at the left.
    const toggle = canvas.getByRole("switch");
    const thumb = toggle.firstElementChild!;
    await expect(thumb.getBoundingClientRect().left - toggle.getBoundingClientRect().left).toBeLessThan(6);
  },
};
