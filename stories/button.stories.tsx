import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { Button, IconButton, TextLink } from "../src/index.js";
import { Copy, Pencil, Plus, Trash2 } from "../src/icons.js";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "新增", icon: <Plus />, onClick: fn() },
  argTypes: { icon: { control: false }, render: { control: false } },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "新增" }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

const variants = ["primary", "secondary", "ghost", "danger", "danger-soft"] as const;

export const Variants: Story = {
  render: () => (
    <div className="grid w-max grid-cols-[repeat(4,max-content)] items-center gap-4">
      {variants.map((variant) => (
        <div key={variant} className="contents">
          <Button variant={variant} icon={<Plus />}>
            按鈕
          </Button>
          <Button variant={variant}>按鈕</Button>
          <Button variant={variant} icon={<Plus />} loading>
            按鈕
          </Button>
          <Button variant={variant} icon={<Plus />} disabled>
            按鈕
          </Button>
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Button key={size} size={size} icon={<Plus />}>
          按鈕
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = canvas.getAllByRole("button").map((button) => button.offsetHeight);
    await expect(heights).toEqual([28, 36, 44]);
  },
};

export const Loading: Story = {
  render: (args) => (
    <div className="flex gap-3">
      <Button {...args} icon={undefined}>
        儲存
      </Button>
      <Button {...args} icon={undefined} loading>
        儲存
      </Button>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const [ready, loading] = canvas.getAllByRole("button", { name: "儲存" });
    await expect(loading!.offsetWidth).toBe(ready!.offsetWidth);
    await expect(loading).toHaveAttribute("aria-busy", "true");
    loading!.click();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const IconButtons: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <IconButton label="編輯">
        <Pencil />
      </IconButton>
      <IconButton label="建立副本" variant="secondary">
        <Copy />
      </IconButton>
      <IconButton label="刪除" size="sm">
        <Trash2 />
      </IconButton>
      <IconButton label="已選取" variant="secondary" selected>
        <Pencil />
      </IconButton>
      <IconButton label="停用中" disabled>
        <Pencil />
      </IconButton>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "編輯" }));
    const tip = await screen.findByText("編輯");
    await waitFor(() => expect(tip).toBeVisible());
    await userEvent.unhover(canvas.getByRole("button", { name: "編輯" }));
  },
};

export const Links: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <TextLink href="#devices">攝影機管理</TextLink>
      <TextLink href="https://example.com" external>
        使用說明
      </TextLink>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "使用說明" });
    await expect(link).toHaveAttribute("target", "_blank");
  },
};
