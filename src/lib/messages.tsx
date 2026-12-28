import * as React from "react";

export interface Messages {
  close: string;
  cancel: string;
  confirm: string;
  optional: string;
  selectPlaceholder: string;
  showPassword: string;
  hidePassword: string;
  previousPage: string;
  nextPage: string;
  pagination: string;
  page: (page: number) => string;
  range: (from: number, to: number, total: number) => string;
  mainNavigation: string;
  collapseSidebar: string;
  expandSidebar: string;
  accountMenu: string;
  breadcrumb: string;
  language: string;
  skipToContent: string;
  notifications: string;
  clear: string;
  apply: string;
  showOptions: string;
  noMatch: (query: string) => string;
  noMatchHint: string;
  matches: (count: number) => string;
  selectedOptions: string;
  removeOption: (label: string) => string;
  increase: string;
  decrease: string;
  charactersLeft: (count: number) => string;
  charactersOver: (count: number) => string;
  openCalendar: string;
  time: string;
  start: string;
  end: string;
  days: (count: number) => string;
  endBeforeStart: string;
  copy: string;
  copied: string;
  code: string;
  dropFile: string;
  releaseFile: string;
  uploading: string;
  uploaded: string;
  chooseAnotherFile: string;
  stepDone: string;
  stepCurrent: string;
  stepFailed: string;
  high: string;
  noData: string;
  unread: string;
  unreadNotifications: (count: number) => string;
  markAllAsRead: string;
  noNotifications: string;
  noNotificationsHint: string;
}

const zhTW: Messages = {
  close: "關閉",
  cancel: "取消",
  confirm: "確認",
  optional: "（選填）",
  selectPlaceholder: "請選擇",
  showPassword: "顯示密碼",
  hidePassword: "隱藏密碼",
  previousPage: "上一頁",
  nextPage: "下一頁",
  pagination: "分頁",
  page: (page) => `第 ${page} 頁`,
  range: (from, to, total) =>
    `第 ${from.toLocaleString("en-US")}–${to.toLocaleString("en-US")} 筆，共 ${total.toLocaleString("en-US")} 筆`,
  mainNavigation: "主選單",
  collapseSidebar: "收合選單",
  expandSidebar: "展開選單",
  accountMenu: "帳號選單",
  breadcrumb: "目前位置",
  language: "語言",
  skipToContent: "跳到主要內容",
  notifications: "通知",
  clear: "清除",
  apply: "套用",
  showOptions: "顯示選項",
  noMatch: (query) => `找不到「${query}」`,
  noMatchHint: "試試其他關鍵字",
  matches: (count) => `${count} 個符合的選項`,
  selectedOptions: "已選項目",
  removeOption: (label) => `移除${label}`,
  increase: "增加",
  decrease: "減少",
  charactersLeft: (count) => `還可以輸入 ${count} 個字`,
  charactersOver: (count) => `超過 ${count} 個字`,
  openCalendar: "開啟日曆",
  time: "時間",
  start: "開始",
  end: "結束",
  days: (count) => `已選 ${count} 天`,
  endBeforeStart: "結束時間不可早於開始時間",
  copy: "複製",
  copied: "已複製",
  code: "程式碼",
  dropFile: "把檔案拖曳到這裡，或點選選擇檔案",
  releaseFile: "放開就會開始上傳",
  uploading: "上傳中，請稍候",
  uploaded: "上傳完成",
  chooseAnotherFile: "重新選擇",
  stepDone: "已完成",
  stepCurrent: "進行中",
  stepFailed: "失敗",
  high: "偏高",
  noData: "讀取不到數值",
  unread: "未讀",
  unreadNotifications: (count) => `${count} 則未讀通知`,
  markAllAsRead: "全部標為已讀",
  noNotifications: "目前沒有通知",
  noNotificationsHint: "需要你注意的事會顯示在這裡。",
};

const en: Messages = {
  close: "Close",
  cancel: "Cancel",
  confirm: "Confirm",
  optional: "(optional)",
  selectPlaceholder: "Select",
  showPassword: "Show password",
  hidePassword: "Hide password",
  previousPage: "Previous",
  nextPage: "Next",
  pagination: "Pagination",
  page: (page) => `Page ${page}`,
  range: (from, to, total) =>
    `${from.toLocaleString("en-US")}–${to.toLocaleString("en-US")} of ${total.toLocaleString("en-US")}`,
  mainNavigation: "Main menu",
  collapseSidebar: "Collapse menu",
  expandSidebar: "Expand menu",
  accountMenu: "Account menu",
  breadcrumb: "Current location",
  language: "Language",
  skipToContent: "Skip to content",
  notifications: "Notifications",
  clear: "Clear",
  apply: "Apply",
  showOptions: "Show options",
  noMatch: (query) => `No match for “${query}”`,
  noMatchHint: "Try another word",
  matches: (count) => (count === 1 ? "1 match" : `${count} matches`),
  selectedOptions: "Selected options",
  removeOption: (label) => `Remove ${label}`,
  increase: "Increase",
  decrease: "Decrease",
  charactersLeft: (count) => (count === 1 ? "1 character left" : `${count} characters left`),
  charactersOver: (count) => (count === 1 ? "1 character over" : `${count} characters over`),
  openCalendar: "Open calendar",
  time: "Time",
  start: "Start",
  end: "End",
  days: (count) => (count === 1 ? "1 day selected" : `${count} days selected`),
  endBeforeStart: "The end must be after the start",
  copy: "Copy",
  copied: "Copied",
  code: "Code",
  dropFile: "Drag a file here, or click to browse",
  releaseFile: "Release to upload",
  uploading: "Uploading, please wait",
  uploaded: "Uploaded",
  chooseAnotherFile: "Choose again",
  stepDone: "Done",
  stepCurrent: "In progress",
  stepFailed: "Failed",
  high: "High",
  noData: "No reading",
  unread: "Unread",
  unreadNotifications: (count) => (count === 1 ? "1 unread notification" : `${count} unread notifications`),
  markAllAsRead: "Mark all as read",
  noNotifications: "No notifications",
  noNotificationsHint: "Things that need your attention show up here.",
};

export type Locale = "zh-TW" | "en";

const locales: Record<Locale, Messages> = { "zh-TW": zhTW, en };

const MessagesContext = React.createContext<Messages>(zhTW);
const LocaleContext = React.createContext<Locale>("zh-TW");

export const useMessages = () => React.useContext(MessagesContext);
export const useLocale = () => React.useContext(LocaleContext);

export interface MessagesProviderProps {
  locale?: Locale;
  /** Replaces single texts, for example `{ cancel: "返回" }`. */
  messages?: Partial<Messages>;
  children?: React.ReactNode;
}

export function MessagesProvider({ locale = "zh-TW", messages, children }: MessagesProviderProps) {
  const value = React.useMemo(() => ({ ...locales[locale], ...messages }), [locale, messages]);
  return (
    <LocaleContext.Provider value={locale}>
      <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>
    </LocaleContext.Provider>
  );
}
