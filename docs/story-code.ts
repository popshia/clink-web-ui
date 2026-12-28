/*
 * Turns the examples in stories/ into code that people can copy: with its
 * imports and everything else it uses, and without the parts for tests.
 * Pages import the result from "virtual:story-code".
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import { API } from "typescript/sync";
import {
  isArrowFunction,
  isBlock,
  isCallExpression,
  isFunctionExpression,
  isIdentifier,
  isImportDeclaration,
  isJsxAttribute,
  isNamedImports,
  isObjectLiteralExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isVariableStatement,
  type Node,
  type SourceFile,
} from "typescript/ast";
import type { Plugin } from "vite";

const root = path.resolve(import.meta.dirname, "..");
const folder = path.join(root, "stories");

const packages: Record<string, string> = {
  "../src/index.js": "@c-link/webui",
  "../src/icons.js": "@c-link/webui/icons",
};

/** Names that a piece of code uses, without the names of props and fields. */
function namesIn(node: Node, found = new Set<string>()) {
  if (isIdentifier(node)) found.add(node.text);
  else {
    const label =
      isJsxAttribute(node) || isPropertyAssignment(node) || isPropertyAccessExpression(node) ? node.name : undefined;
    node.forEachChild((child) => {
      if (child !== label) namesIn(child, found);
    });
  }
  return found;
}

const isMock = (node: Node) => isCallExpression(node) && isIdentifier(node.expression) && node.expression.text === "fn";

/** The text of a node. A mock for tests becomes the function it wraps, or console.log. */
function textOf(node: Node, file: SourceFile) {
  const start = node.getStart(file);
  let text = file.text.slice(start, node.end);
  const mocks: { from: number; to: number; by: string }[] = [];
  const visit = (child: Node): void => {
    if (isCallExpression(child) && isMock(child)) {
      const [inside] = child.arguments;
      mocks.push({ from: child.getStart(file) - start, to: child.end - start, by: inside?.getText(file) ?? "console.log" });
    } else child.forEachChild(visit);
  };
  visit(node);
  for (const { from, to, by } of mocks.reverse()) text = text.slice(0, from) + by + text.slice(to);
  return text;
}

function importLine(names: string[], from: string) {
  const line = `import { ${names.join(", ")} } from "${from}";`;
  return line.length <= 100 ? line : `import {\n${names.map((name) => `  ${name},\n`).join("")}} from "${from}";`;
}

function codeOf(render: Node, file: SourceFile) {
  if (!isArrowFunction(render) && !isFunctionExpression(render)) return undefined;
  const text = textOf(render.body, file);
  // The body of an example starts two spaces further in than that of a function.
  const body = isBlock(render.body) ? text.replace(/^ {2}/gm, "") : `{\n  return ${text};\n}`;

  // What the example uses, and what that uses in turn.
  const parts = new Map<Node, string>();
  const used = new Set<string>();
  const add = (node: Node) => {
    for (const name of namesIn(node)) {
      if (used.has(name)) continue;
      used.add(name);
      for (const statement of file.statements) {
        const names = isVariableStatement(statement)
          ? statement.declarationList.declarations.map((declaration) => declaration.name.getText(file))
          : [("name" in statement && (statement.name as Node | undefined)?.getText(file)) || ""];
        if (!names.includes(name) || parts.has(statement)) continue;
        parts.set(statement, textOf(statement, file));
        add(statement);
      }
    }
  };
  add(render.body);

  const imports: string[] = used.has("React") ? ['import * as React from "react";'] : [];
  for (const statement of file.statements) {
    if (!isImportDeclaration(statement)) continue;
    const from = packages[statement.moduleSpecifier.getText(file).slice(1, -1)];
    const bindings = statement.importClause?.namedBindings;
    if (!from || !bindings || !isNamedImports(bindings)) continue;
    const names = bindings.elements.filter(({ name }) => used.has(name.text)).map((element) => element.getText(file));
    if (names.length > 0) imports.push(importLine(names, from));
  }

  // Constants of one line stay together.
  const inOrder = [...parts]
    .sort(([a], [b]) => a.pos - b.pos)
    .reduce((all, [, part], index, list) => {
      const together = index > 0 && !part.includes("\n") && !list[index - 1]![1].includes("\n");
      return all + (index === 0 ? "" : together ? "\n" : "\n\n") + part;
    }, "");
  return [imports.join("\n"), inOrder, `export default function Example() ${body}`].filter(Boolean).join("\n\n");
}

/** By file and export name, such as `button/Variants`. */
export function readStoryCode() {
  const api = new API({ cwd: root });
  try {
    const project = api.createSnapshot({ openProjects: [path.join(root, "tsconfig.json")] }).getProjects()[0]!;
    const result: Record<string, string> = {};
    for (const name of readdirSync(folder).filter((entry) => entry.endsWith(".stories.tsx"))) {
      const file = project.program.getSourceFile(path.join(folder, name));
      for (const statement of file?.statements ?? []) {
        if (!file || !isVariableStatement(statement)) continue;
        for (const { name: story, initializer } of statement.declarationList.declarations) {
          if (!initializer || !isObjectLiteralExpression(initializer)) continue;
          for (const property of initializer.properties) {
            if (!isPropertyAssignment(property) || property.name.getText(file) !== "render") continue;
            const code = codeOf(property.initializer, file);
            if (code) result[`${name.replace(".stories.tsx", "")}/${story.getText(file)}`] = code;
          }
        }
      }
    }
    return result;
  } finally {
    api.close();
  }
}

const id = "virtual:story-code";

export function storyCodePlugin(): Plugin {
  return {
    name: "webui-story-code",
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load(loaded) {
      if (loaded !== `\0${id}`) return undefined;
      return `export default ${JSON.stringify(readStoryCode())}`;
    },
  };
}
