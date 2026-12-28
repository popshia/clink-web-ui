/*
 * Reads the props of every component from its TypeScript types, so the tables
 * on the site always match the code. Pages import the result from "virtual:props".
 */
import path from "node:path";
import { API, isStringLiteralType, isUnionType, type Checker, type Symbol, type Type } from "typescript/sync";
import type { Plugin } from "vite";
import { hasChinese } from "./chinese.js";

export interface Prop {
  name: string;
  type: string;
  required: boolean;
  defaultValue?: string;
  description: string;
}

export interface TypeDocs {
  description: string;
  props: Prop[];
  /** The file it is written in, from the root of the repository. */
  file: string;
}

/** By export name, such as Button or SelectOption. */
export type AllProps = Record<string, TypeDocs>;

// Props that Base UI declares and people often need. The rest is left out,
// because every component would list the same long set.
const inherited = new Set([
  "checked",
  "defaultChecked",
  "defaultOpen",
  "defaultValue",
  "disabled",
  "indeterminate",
  "max",
  "min",
  "modal",
  "multiple",
  "name",
  "onCheckedChange",
  "onOpenChange",
  "onValueChange",
  "open",
  "readOnly",
  "render",
  "required",
  "step",
  "value",
]);

const signatureCall = 0;
const optional = 1 << 24;
const alias = 1 << 21;
const format = (1 << 0) | (1 << 14);

const root = path.resolve(import.meta.dirname, "..");
const source = `${path.join(root, "src")}/`;

function isOurs(symbol: Symbol) {
  return symbol.declarations.some((declaration) => declaration.path.startsWith(source));
}

const isBaseUI = (symbol: Symbol) => symbol.declarations.some((declaration) => declaration.path.includes("@base-ui"));

/** The parts of a union. A function gets brackets, because it can stand next to other parts. */
const split = (text: string) =>
  text.startsWith("((") ? [text] : text.includes("=>") ? [`(${text})`] : text.split(" | ");

const join = (parts: string[]) => [...new Set(parts)].join(" | ").replace(/true \| false|false \| true/, "boolean");

/** The members of a union. */
function members(type: Type) {
  return isUnionType(type) ? type.getTypes() : [type];
}

const sizes = ["sm", "md", "lg"];

/** Choices in the order of the code, because the checker sorts them. */
function inOrder(choices: string[], written: string) {
  const position = (choice: string) =>
    written.includes(choice) ? written.indexOf(choice) : sizes.indexOf(choice.slice(1, -1));
  return choices.sort((a, b) => position(a) - position(b));
}

function typeText(checker: Checker, type: Type, written = "") {
  const full = checker.typeToString(type, undefined, format);
  if (full.includes("AwaitedReactNode")) return "ReactNode";
  const choices = members(checker.getNonNullableType(type));
  if (choices.length > 1 && choices.every(isStringLiteralType)) {
    const texts = choices.map((choice) => checker.typeToString(choice, undefined, format));
    const empty = members(type).some((member) => checker.typeToString(member) === "null");
    return [...inOrder(texts, written), ...(empty ? ["null"] : [])].join(" | ");
  }
  return full
    .replace(/ \| undefined\b/g, "")
    .replace(/^\((\(.*\) => [^|]*)\)$/, "$1")
    .replace(/^true \| false$|^false \| true$/, "boolean")
    .replace(/, eventDetails: .*?\) => void$/, ") => void")
    .replace(/^ComponentRenderFn<.*$/, "ReactElement | ((props, state) => ReactElement)")
    .replace(/^.*ReactElement<.*$/, "ReactElement")
    .replace(/^.*FormEventHandler<.*$/, "(event: FormEvent) => void")
    .replace(/NonNullable<(\w+)>/g, "$1")
    .replace(/\bValue\b/g, "string")
    .replace(/^"" \| string$/, "string")
    .replace(/; \}/g, " }");
}

export function readProps(): AllProps {
  const api = new API({ cwd: root });
  try {
    const project = api.createSnapshot({ openProjects: [path.join(root, "tsconfig.json")] }).getProjects()[0]!;
    const { checker } = project;
    const index = checker.getSymbolOfSourceFile(path.join(root, "src/index.ts"))!;

    // The default of a prop is written where the component takes it apart. Only plain
    // values count: a name from inside the component says nothing to a reader.
    const defaults = (component: Symbol) => {
      const text = component.valueDeclaration?.resolve(project)?.getText() ?? "";
      const parameters = /\(\s*\{([\s\S]*?)\n?\}\s*:/.exec(text)?.[1] ?? /const \{([\s\S]*?)\} = props/.exec(text)?.[1] ?? "";
      return new Map(
        [...parameters.matchAll(/(?:^|[\s,{])"?([\w-]+)"?(?:: \w+)? = ("[^"]*"|true|false|null|[\d.]+)(?=\s*(?:,|$))/g)].map((match) => [
          match[1]!,
          match[2]!,
        ]),
      );
    };

    const describe = (types: readonly Type[], component?: Symbol): Prop[] => {
      const values = component ? defaults(component) : new Map<string, string>();
      const found = new Map<string, Prop>();
      for (const type of types) {
        for (const symbol of checker.getPropertiesOfType(type)) {
          const own = isOurs(symbol);
          if (symbol.name === "className" || symbol.name === "ref") continue;
          if (!own && !(isBaseUI(symbol) && inherited.has(symbol.name))) continue;
          const written = own ? (symbol.valueDeclaration?.resolve(project)?.getText() ?? "") : "";
          const text = typeText(checker, checker.getTypeOfSymbol(symbol), written);
          if (text === "never" || text === "undefined") continue;
          // Links in the comments of Base UI become plain text.
          const description = checker.getDocumentationCommentOfSymbol(symbol).trim().replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
          const isRequired = !(symbol.flags & optional) && !values.has(symbol.name);
          const known = found.get(symbol.name);
          if (known) {
            // The same prop in another member of a union, such as a picker for one and for several.
            if (text !== known.type) known.type = join([...split(known.type), ...split(text)]);
            known.required &&= isRequired;
            if (!known.description.includes(description)) known.description = `${known.description} ${description}`.trim();
            continue;
          }
          found.set(symbol.name, {
            name: symbol.name,
            type: text,
            required: isRequired,
            defaultValue: values.get(symbol.name),
            description,
          });
        }
      }
      return [...found.values()].sort((a, b) => Number(b.required) - Number(a.required));
    };

    const result: AllProps = {};
    for (const exported of checker.getExportsOfModule(index)) {
      const symbol = exported.flags & alias ? checker.getAliasedSymbol(exported) : exported;
      const description = checker.getDocumentationCommentOfSymbol(symbol).trim();
      const file = path.relative(root, symbol.declarations[0]!.path);
      if (/^[A-Z]/.test(exported.name) && symbol.valueDeclaration) {
        const signature = checker.getSignaturesOfType(checker.getTypeOfSymbol(symbol), signatureCall)[0];
        const parameter = signature?.getParameters()[0];
        const types = parameter ? members(checker.getTypeOfSymbol(parameter)) : [];
        result[exported.name] = { description, file, props: describe(types, symbol) };
      } else if (!symbol.valueDeclaration && !exported.name.endsWith("Props")) {
        result[exported.name] = { description, file, props: describe(members(checker.getDeclaredTypeOfSymbol(symbol))) };
      }
    }
    return result;
  } finally {
    api.close();
  }
}

const id = "virtual:props";

export function propsPlugin(): Plugin {
  return {
    name: "webui-props",
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load(loaded) {
      if (loaded !== `\0${id}`) return undefined;
      const all = readProps();
      const missing = Object.entries(all).flatMap(([name, { description, props }]) =>
        name === "Messages" ? [] : [description, ...props.map((prop) => prop.description)].filter((text) => !hasChinese(text)),
      );
      if (missing.length > 0) {
        this.warn(`No Chinese translation in docs/zh-TW/props.json for:\n${[...new Set(missing)].join("\n")}`);
      }
      return `export default ${JSON.stringify(all)}`;
    },
  };
}
