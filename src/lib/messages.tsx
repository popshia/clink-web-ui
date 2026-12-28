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
};

export type Locale = "zh-TW" | "en";

const locales: Record<Locale, Messages> = { "zh-TW": zhTW, en };

const MessagesContext = React.createContext<Messages>(zhTW);

export const useMessages = () => React.useContext(MessagesContext);

export interface MessagesProviderProps {
  locale?: Locale;
  /** Replaces single texts, for example `{ cancel: "返回" }`. */
  messages?: Partial<Messages>;
  children?: React.ReactNode;
}

export function MessagesProvider({ locale = "zh-TW", messages, children }: MessagesProviderProps) {
  const value = React.useMemo(() => ({ ...locales[locale], ...messages }), [locale, messages]);
  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>;
}
