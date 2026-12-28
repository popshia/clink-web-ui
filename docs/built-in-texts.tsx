/* Every text that the components bring along, in both languages. */
import { MessagesProvider, useMessages } from "../src/lib/messages.js";
import type { Locale, Messages } from "../src/index.js";
import { DocsTable, Td, Th } from "./blocks.js";
import { useText } from "./language.js";

// Texts with a word in them. All others get numbers.
const words: Partial<Record<keyof Messages, string>> = {
  noMatch: "ABC",
  removeOption: "ABC",
  selectRow: "ABC",
  retryFile: "ABC",
};

function show(messages: Messages, name: keyof Messages) {
  const message = messages[name] as string | ((...values: unknown[]) => string);
  if (typeof message === "string") return message;
  return words[name] ? message(words[name]) : message(3, 5, 12);
}

function Column({ locale, name }: { locale: Locale; name: keyof Messages }) {
  return (
    <MessagesProvider locale={locale}>
      <Text name={name} />
    </MessagesProvider>
  );
}

const Text = ({ name }: { name: keyof Messages }) => show(useMessages(), name);

export function BuiltInTexts() {
  const t = useText();
  const messages = useMessages();
  const names = Object.keys(messages) as (keyof Messages)[];
  return (
    <DocsTable>
      <thead>
        <tr>
          <Th>{t("Name")}</Th>
          <Th>{t("Traditional Chinese")}</Th>
          <Th>{t("English")}</Th>
        </tr>
      </thead>
      <tbody>
        {names.map((name) => (
          <tr key={name}>
            <Td className="font-mono">
              {name}
              {typeof messages[name] === "function" && <span className="text-text-tertiary">(…)</span>}
            </Td>
            <Td className="text-text-secondary" lang="zh-Hant-TW">
              <Column locale="zh-TW" name={name} />
            </Td>
            <Td className="text-text-secondary">
              <Column locale="en" name={name} />
            </Td>
          </tr>
        ))}
      </tbody>
    </DocsTable>
  );
}
