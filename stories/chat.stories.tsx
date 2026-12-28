import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import {
  Attachment,
  Bubble,
  BubbleReactions,
  IconButton,
  Marker,
  Message,
  MessageScroller,
  MessageScrollerEmpty,
  PromptInput,
  Trace,
  TraceLine,
  type MessageScrollerHandle,
  type Reaction,
} from "../src/index.js";
import { FileText, List, Mic, Search } from "../src/icons.js";

const meta = { title: "Components/Chat" } satisfies Meta;
export default meta;
type Story = StoryObj;

const summary = (
  <>
    <p>這週有三個重點：</p>
    <ol>
      <li>訂單比上週多 12%，主要來自台北。</li>
      <li>有 3 件客訴超過 24 小時還沒回覆。</li>
      <li>12 月月報週五前要送出。</li>
    </ol>
  </>
);

const onRemove = fn();
const onRetry = fn();
export const AttachmentStory: Story = {
  name: "Attachment",
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <Attachment name="12 月月報.pdf" size={2516582} onRemove={onRemove} />
        <Attachment name="2026 年第四季客戶滿意度調查結果整理.xlsx" size={184320} onRemove={onRemove} />
        <Attachment name="訂單明細.csv" state="uploading" progress={64} onRemove={onRemove} />
        <Attachment name="會議紀錄.docx" state="processing" onRemove={onRemove} />
        <Attachment name="教學影片.mp4" state="failed" error="超過 20 MB" onRetry={onRetry} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Attachment layout="tile" name="12 月月報.pdf" size={2516582} onRemove={onRemove} />
        <Attachment layout="tile" name="訂單明細.csv" state="uploading" progress={64} onRemove={onRemove} />
        <Attachment layout="tile" name="教學影片.mp4" state="failed" error="超過 20 MB" onRetry={onRetry} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    onRemove.mockClear();
    onRetry.mockClear();
    await userEvent.click(canvas.getAllByRole("button", { name: "移除訂單明細.csv" })[0]!);
    await expect(onRemove).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getAllByRole("button", { name: "重新上傳教學影片.mp4" })[0]!);
    await expect(onRetry).toHaveBeenCalledTimes(1);
    // A long name is cut in the middle: the end stays readable.
    const end = canvas.getByText("果整理.xlsx");
    await expect(end.scrollWidth).toBeLessThanOrEqual(end.clientWidth);
  },
};

export const BubbleStory: Story = {
  name: "Bubble",
  render: () => (
    <div className="flex max-w-120 flex-col gap-3">
      <Bubble side="end" variant="tinted">幫我整理這週的重點。</Bubble>
      <Bubble side="end" variant="primary">也看一下上個月的數字，並且說明和這個月有哪些不一樣的地方。</Bubble>
      <Bubble variant="neutral" reactions={<BubbleReactions />}>這週的訂單比上週多 12%。</Bubble>
      <Bubble variant="outline">我補一下上週的數字。</Bubble>
      <Bubble variant="plain">主要來自台北。</Bubble>
      <Bubble side="end" variant="danger">沒有送出的訊息</Bubble>
    </div>
  ),
  play: async ({ canvas }) => {
    const good = canvas.getByRole("button", { name: "好的回答" });
    await userEvent.click(good);
    await expect(good).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "不好的回答" }));
    await expect(good).toHaveAttribute("aria-pressed", "false");
  },
};

export const MarkerStory: Story = {
  name: "Marker",
  render: () => (
    <div className="flex max-w-120 flex-col gap-5">
      <Marker>已改用新的模型</Marker>
      <Marker type="working">正在搜尋文件</Marker>
      <Marker type="separator">今天</Marker>
      <Marker type="bordered">陳怡君加入對話</Marker>
    </div>
  ),
};

const retryAnswer = fn();
export const MessageStory: Story = {
  name: "Message",
  render: function Messages() {
    const [reaction, setReaction] = React.useState<Reaction>(null);
    return (
      <div className="flex max-w-160 flex-col gap-6">
        <Message
          from="person"
          time="14:02"
          attachments={<Attachment name="12 月月報.pdf" size={2516582} />}
        >
          幫我整理這週的重點，列成三點。
        </Message>
        <Message
          from="assistant"
          copyText="這週有三個重點"
          reaction={reaction}
          onReactionChange={setReaction}
          onRetry={retryAnswer}
        >
          {summary}
        </Message>
        <Message from="other" name="陳怡君" time="14:05">
          我補一下上週的數字。
        </Message>
        <Message from="person" state="failed" onRetry={retryAnswer}>
          寄給主管
        </Message>
        <Message from="assistant" state="writing">
          <p>好的，我先整理收件人。</p>
        </Message>
        <Message from="assistant" state="failed" onRetry={retryAnswer} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const good = canvas.getByRole("button", { name: "好的回答" });
    await userEvent.click(good);
    await expect(good).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(good);
    await expect(good).toHaveAttribute("aria-pressed", "false");
    // Only finished answers have buttons.
    await expect(canvas.getAllByRole("button", { name: "複製" })).toHaveLength(1);
    retryAnswer.mockClear();
    for (const button of canvas.getAllByRole("button", { name: "再試一次" })) await userEvent.click(button);
    await expect(retryAnswer).toHaveBeenCalledTimes(2);
  },
};

export const TraceStory: Story = {
  name: "Trace",
  render: function Traces() {
    const [working, setWorking] = React.useState(true);
    return (
      <div className="flex max-w-120 flex-col items-start gap-6">
        <Trace working={working} seconds={12}>
          <TraceLine icon={<Search />} title="搜尋文件" detail="3 個結果">
            月報、客訴紀錄、訂單明細
          </TraceLine>
          <TraceLine icon={<FileText />} title="讀取「12 月月報」" detail="24 頁" />
          <TraceLine icon={<List />} title="整理重點" state={working ? "running" : "done"} />
        </Trace>
        <button type="button" className="type-body-small text-text-link" onClick={() => setWorking(!working)}>
          {working ? "完成" : "重新開始"}
        </button>
        <Trace summary="找不到資料" defaultOpen>
          <TraceLine title="讀取「客訴紀錄」" detail="沒有權限" state="failed" />
          <TraceLine title="整理重點" state="waiting" />
        </Trace>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const step = canvas.getByRole("button", { name: /搜尋文件/ });
    await userEvent.click(step);
    await waitFor(() => expect(canvas.getByText("月報、客訴紀錄、訂單明細")).toBeVisible());
    // It closes when it is done, so the answer comes first.
    await userEvent.click(canvas.getByRole("button", { name: "完成" }));
    const line = await canvas.findByRole("button", { name: "處理了 12 秒，共 3 個步驟" });
    await expect(line).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(line);
    await expect(line).toHaveAttribute("aria-expanded", "true");
  },
};

const onSend = fn();
const onStop = fn();
export const PromptInputStory: Story = {
  name: "Prompt Input",
  render: function Prompts() {
    const [files, setFiles] = React.useState<File[]>([]);
    const [answering, setAnswering] = React.useState(false);
    return (
      <div className="flex max-w-140 flex-col gap-6">
        <PromptInput
          onSend={(text) => {
            onSend(text);
            // A promise that gives false keeps the text.
            if (text.includes("失敗")) return Promise.resolve(false);
            setFiles([]);
            setAnswering(true);
          }}
          answering={answering}
          onStop={() => {
            onStop();
            setAnswering(false);
          }}
          onFilesAdd={(added) => setFiles((now) => [...now, ...added])}
          files={files.map((file, index) => (
            <Attachment
              key={index}
              className="w-64"
              name={file.name}
              size={file.size}
              onRemove={() => setFiles(files.filter((other) => other !== file))}
            />
          ))}
          tools={
            <IconButton label="語音輸入">
              <Mic />
            </IconButton>
          }
        />
        <PromptInput disabled placeholder="助理目前無法使用" note={null} onSend={onSend} />
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    onSend.mockClear();
    const field = canvas.getByRole("textbox", { name: "輸入問題或需求" });
    const send = canvas.getAllByRole("button", { name: "送出" })[0]!;
    await expect(send).toBeDisabled();
    const low = field.offsetHeight;
    await userEvent.type(field, "第一行{Shift>}{Enter}{/Shift}第二行{Shift>}{Enter}{/Shift}第三行");
    await expect(onSend).not.toHaveBeenCalled();
    await expect(field.offsetHeight).toBeGreaterThan(low);

    // Enter that confirms Chinese characters does not send.
    await fireEvent.keyDown(field, { key: "Enter", keyCode: 229, isComposing: true });
    await expect(onSend).not.toHaveBeenCalled();

    // The text stays when sending fails, and goes away when it works.
    await userEvent.clear(field);
    await userEvent.type(field, "失敗{Enter}");
    await waitFor(() => expect(send).toBeEnabled());
    await expect(field).toHaveValue("失敗");
    await userEvent.clear(field);
    await userEvent.upload(canvasElement.querySelector("input[type=file]")!, new File(["a"], "訂單明細.csv"));
    await expect(await canvas.findByText("訂單明細.csv")).toBeVisible();
    await userEvent.type(field, "幫我整理{Enter}");
    await expect(onSend).toHaveBeenLastCalledWith("幫我整理");
    await waitFor(() => expect(field).toHaveValue(""));

    // People can keep typing while the assistant answers, but not send.
    await userEvent.type(field, "還有{Enter}");
    await expect(onSend).toHaveBeenCalledTimes(2);
    await expect(field).toHaveValue("還有");
    await userEvent.click(canvas.getByRole("button", { name: "停止回答" }));
    await expect(onStop).toHaveBeenCalled();
    await userEvent.clear(field);
  },
};

interface Entry {
  id: number;
  from: "person" | "assistant";
  text: string;
  state?: "writing";
}

const old = (from: number, count: number): Entry[] =>
  Array.from({ length: count }, (_, index) => ({
    id: from + index,
    from: (from + index) % 2 ? "assistant" : "person",
    text: (from + index) % 2 ? `第 ${from + index} 則回答。這裡是比較長的說明，會占用兩行以上的空間，方便查看捲動。` : `第 ${from + index} 則問題`,
  }));

function Chat({ start }: { start: Entry[] }) {
  const [entries, setEntries] = React.useState(start);
  const [answering, setAnswering] = React.useState(false);
  const list = React.useRef<MessageScrollerHandle>(null);
  const timer = React.useRef(0);
  const nextId = React.useRef(1000);
  React.useEffect(() => () => clearInterval(timer.current), []);

  const finish = () => {
    clearInterval(timer.current);
    setAnswering(false);
    setEntries((now) => now.map((entry) => ({ ...entry, state: undefined })));
  };
  const ask = (text: string) => {
    const id = (nextId.current += 2);
    setEntries((now) => [
      ...now,
      { id, from: "person", text },
      { id: id + 1, from: "assistant", text: "", state: "writing" },
    ]);
    setAnswering(true);
    requestAnimationFrame(() => list.current?.scrollToNewest());
    const answer = "這是範例回答。實際的內容由你們的服務提供，一次加上幾個字，畫面會跟著最新的內容往下捲動。";
    let length = 0;
    timer.current = window.setInterval(() => {
      length += 6;
      setEntries((now) => now.map((entry) => (entry.id === id + 1 ? { ...entry, text: answer.slice(0, length) } : entry)));
      if (length >= answer.length) finish();
    }, 60);
  };

  return (
    <div className="flex h-160 max-w-160 flex-col gap-3">
      <MessageScroller
        ref={list}
        className="flex-1"
        onReachTop={() => setEntries((now) => (now[0] && now[0].id > 0 && now[0].id < 1000 ? [...old(0, now[0].id), ...now] : now))}
        empty={
          <MessageScrollerEmpty
            title="想知道什麼？"
            suggestions={["整理本週重點", "找出異常訂單", "寫一封回覆"]}
            onSuggestionClick={ask}
          />
        }
      >
        {entries.map(({ id, from, text, state }) => (
          <Message key={id} from={from} state={state} copyText={from === "assistant" ? text : undefined}>
            {text}
          </Message>
        ))}
      </MessageScroller>
      <PromptInput onSend={ask} answering={answering} onStop={finish} />
    </div>
  );
}

export const MessageScrollerStory: Story = {
  name: "Message Scroller",
  render: () => <Chat start={old(20, 20)} />,
  play: async ({ canvas }) => {
    const log = canvas.getByRole("log", { name: "對話" });
    const fromEnd = () => log.scrollHeight - log.clientHeight - log.scrollTop;
    await waitFor(() => expect(fromEnd()).toBeLessThan(2));

    // Near the top, older messages load and the view does not jump.
    log.scrollTo({ top: 100, behavior: "instant" });
    const first = canvas.getByText("第 20 則問題");
    const top = first.getBoundingClientRect().top;
    await canvas.findByText("第 0 則問題");
    await new Promise((done) => setTimeout(done, 100));
    await expect(Math.abs(first.getBoundingClientRect().top - top)).toBeLessThan(2);

    await userEvent.click(await canvas.findByRole("button", { name: "回到最新訊息" }));
    await waitFor(() => expect(fromEnd()).toBeLessThan(2), { timeout: 3000 });
    await waitFor(() => expect(canvas.queryByRole("button", { name: "回到最新訊息" })).toBeNull());

    // It follows an answer while it is written.
    await userEvent.type(canvas.getByRole("textbox"), "這週如何？{Enter}");
    await waitFor(() => expect(canvas.getByText(/往下捲動。$/)).toBeVisible(), { timeout: 4000 });
    await waitFor(() => expect(fromEnd()).toBeLessThan(2));
  },
};

export const ChatStart: Story = {
  name: "Message Scroller, empty",
  render: () => <Chat start={[]} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "整理本週重點" }));
    const log = within(await canvas.findByRole("log"));
    await expect(log.getByRole("article", { name: "你" })).toHaveTextContent("整理本週重點");
    await waitFor(() => expect(log.getByRole("button", { name: "複製" })).toBeVisible(), { timeout: 4000 });
  },
};
