import props from "./zh-TW/props.json" with { type: "json" };
import rules from "./zh-TW/rules.json" with { type: "json" };
import site from "./zh-TW/site.json" with { type: "json" };

const texts: Record<string, string> = { ...props, ...rules, ...site };

// Comments in the code break their lines, the keys don't.
const key = (text: string) => text.replace(/\s+/g, " ").trim();

export const hasChinese = (text: string) => key(text) === "" || key(text) in texts;

export const chinese = (text: string) => texts[key(text)] ?? text;
