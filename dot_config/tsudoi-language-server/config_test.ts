import { assertEquals } from "@std/assert";
import type {
  CustomRequestHandler,
  MethodHandler,
} from "@atusy/tsudoi-language-server/types";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { handleKakehashiBridgeRouting } from "./kakehashi-bridge-routing.ts";
import { handleKakehashiVirtualDocumentPrepare } from "./kakehashi-virtual-document-prepare.ts";
import configFactory from "./tsudoi.config.ts";
import { useMyShellCompletion } from "./completion-my-shell.ts";
import { completeGitCommit } from "./completion-git.ts";

async function completionResponse(
  languageId: string,
  text: string,
  uri = pathToFileURL("/tmp/COMMIT_EDITMSG").href,
) {
  const config = await configFactory();
  const complete = config.methods?.["textDocument/completion"] as
    | MethodHandler<"textDocument/completion">
    | undefined;
  const document = {
    uri,
    languageId,
    version: 1,
    lineCount: text.split(/\r?\n/).length,
    getText: () => text,
    positionAt: () => ({ line: 0, character: 0 }),
    offsetAt: () => 0,
  };
  const batches: string[][] = [];

  const iterator = complete!(
    {
      signal: new AbortController().signal,
      tsudoi: {
        documents: {
          get: (
            documentUri: string,
          ) => (documentUri === uri ? document : undefined),
          values: () => [document],
        },
        workspaceFolders: { get: () => [], values: () => [] },
        rootUri: null,
        rootPath: null,
        clientCapabilities: {},
        notify: () => Promise.resolve(),
        request: () => Promise.resolve(null),
      },
    },
    {
      textDocument: { uri },
      position: { line: 0, character: text.length },
    },
  );
  while (true) {
    const next = await iterator.next();
    if (next.done) return { batches, result: next.value };
    batches.push(next.value.map((item) => item.label));
  }
}

async function completionBatches(
  ...args: Parameters<typeof completionResponse>
): Promise<string[][]> {
  return (await completionResponse(...args)).batches;
}

Deno.test("completion preserves source incompleteness, including query-gated empty results", async () => {
  for (
    const [text, isIncomplete] of [
      ["e ", true],
      ["e _", true],
      ["e __", false],
      ["e ___", false],
      ["e __ ", true],
    ] as const
  ) {
    const { result } = await completionResponse(
      "vim",
      text,
      "untitled://laser-cmdline/vim",
    );
    assertEquals(result, { items: [], isIncomplete }, text);
  }
});

async function completionLabels(
  languageId: string,
  text: string,
  uri = pathToFileURL("/tmp/COMMIT_EDITMSG").href,
): Promise<string[]> {
  return (await completionBatches(languageId, text, uri)).flat();
}

async function initializeRepository(root: string, subjects: readonly string[]) {
  const init = await new Deno.Command("git", {
    args: ["init", "--quiet"],
    cwd: root,
  }).output();
  assertEquals(init.success, true);
  for (const subject of subjects) {
    const commit = await new Deno.Command("git", {
      args: [
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.com",
        "commit",
        "--quiet",
        "--allow-empty",
        "-m",
        subject,
      ],
      cwd: root,
    }).output();
    assertEquals(commit.success, true);
  }
}

Deno.test("the server advertises and serves bridge routing and prepare", async () => {
  const config = await configFactory();
  const initialize = config.methods?.initialize as
    | MethodHandler<"initialize">
    | undefined;
  const route = config.customMethods?.["kakehashi/bridge/routing"] as
    | CustomRequestHandler
    | undefined;

  assertEquals(typeof initialize, "function");
  assertEquals(route, handleKakehashiBridgeRouting);
  assertEquals(
    config.customMethods?.["kakehashi/virtualDocument/prepare"],
    handleKakehashiVirtualDocumentPrepare,
  );

  const result = await initialize!(
    {
      preparedResult: {
        capabilities: {
          hoverProvider: true,
          completionProvider: { resolveProvider: true, triggerCharacters: ["."] },
          experimental: {
            anotherExtension: true,
            kakehashi: { anotherCapability: true },
          },
        },
        serverInfo: { name: "tsudoi-language-server" },
      },
      signal: AbortSignal.abort(),
      tsudoi: {},
    } as never,
    {} as never,
  );
  assertEquals(result, {
    capabilities: {
      hoverProvider: true,
      completionProvider: { resolveProvider: true, triggerCharacters: [".", ":"] },
      experimental: {
        anotherExtension: true,
        kakehashi: {
          anotherCapability: true,
          bridgeRouting: true,
          virtualDocumentPrepare: true,
        },
      },
    },
    serverInfo: { name: "tsudoi-language-server" },
  });
});

Deno.test("gitcommit completion offers conventional commit types", async () => {
  const labels = await completionLabels("gitcommit", "");
  assertEquals(labels.includes("feat"), true);
});

Deno.test("gitcommit completion prioritizes conventional types over scoped prefixes", async () => {
  const root = await Deno.makeTempDir();
  try {
    await initializeRepository(root, ["feat(nvim): support input"]);
    const uri = pathToFileURL(join(root, ".git", "COMMIT_EDITMSG")).href;

    const [labels] = await completionBatches("gitcommit", "fe", uri);

    assertEquals(labels.indexOf("feat") < labels.indexOf("feat(nvim):"), true);
  } finally {
    await Deno.remove(root, { recursive: true });
  }
});

Deno.test("gitcommit completion does not duplicate conventional types as dictionary words", async () => {
  const batches = await completionBatches("gitcommit", "fe");
  const labels = batches.flat();

  assertEquals(labels.filter((label) => label === "feat").length, 1);
});

Deno.test("gitcommit completion ignores other language ids", async () => {
  const labels = await completionLabels("markdown", "");
  assertEquals(labels.includes("feat"), false);
});

Deno.test("gitcommit completion precedes path completion", async () => {
  const root = await Deno.makeTempDir();
  try {
    await Deno.mkdir(join(root, ".git"));
    await Deno.writeTextFile(join(root, ".git", "fixture"), "");
    const uri = pathToFileURL(join(root, ".git", "COMMIT_EDITMSG")).href;

    const batches = await completionBatches("gitcommit", "f", uri);
    const pathBatch = batches.findIndex((labels) => labels.includes("fixture"));

    assertEquals(batches[0]?.includes("feat"), true);
    assertEquals(pathBatch > 0, true);
  } finally {
    await Deno.remove(root, { recursive: true });
  }
});

Deno.test("gitcommit completion uses emoji entries from the commit template", async () => {
  const root = await Deno.makeTempDir();
  try {
    await Deno.mkdir(join(root, ".git"));
    await Deno.writeTextFile(
      join(root, ".gitmessage"),
      "✨ feat:\n─ chore:\nplain\n",
    );
    const uri = pathToFileURL(join(root, ".git", "COMMIT_EDITMSG")).href;

    const labels = await completionLabels("gitcommit", "", uri);

    assertEquals(labels.includes("✨ feat:"), true);
    assertEquals(labels.includes("─ chore:"), true);
  } finally {
    await Deno.remove(root, { recursive: true });
  }
});

Deno.test("gitcommit completion continues matching recent subjects", async () => {
  const root = await Deno.makeTempDir();
  try {
    await initializeRepository(root, ["feat: support input"]);
    const uri = pathToFileURL(join(root, ".git", "COMMIT_EDITMSG")).href;

    const labels = await completionLabels("gitcommit", "feat: ", uri);

    assertEquals(labels.includes("support input"), true);
  } finally {
    await Deno.remove(root, { recursive: true });
  }
});

Deno.test("gitcommit completion resolves a root-local transient buffer", async () => {
  const root = await Deno.makeTempDir();
  try {
    await initializeRepository(root, ["feat: repository-local completion"]);
    const uri = pathToFileURL(join(root, ".nvim-commit.gitcommit")).href;

    const labels = await completionLabels("gitcommit", "feat: ", uri);

    assertEquals(labels.includes("repository-local completion"), true);
  } finally {
    await Deno.remove(root, { recursive: true });
  }
});

Deno.test("gitcommit completion reuses scopes from recent subjects", async () => {
  const root = await Deno.makeTempDir();
  try {
    await initializeRepository(root, ["feat(parser): support input"]);
    const uri = pathToFileURL(join(root, ".git", "COMMIT_EDITMSG")).href;

    const labels = await completionLabels("gitcommit", "feat(", uri);

    assertEquals(labels.includes("parser"), true);
  } finally {
    await Deno.remove(root, { recursive: true });
  }
});

Deno.test("gitcommit completion reuses conventional prefixes from recent subjects", async () => {
  const root = await Deno.makeTempDir();
  try {
    await initializeRepository(root, ["feat(parser): support input"]);
    const uri = pathToFileURL(join(root, ".git", "COMMIT_EDITMSG")).href;

    const labels = await completionLabels("gitcommit", "", uri);

    assertEquals(labels.includes("feat(parser):"), true);
  } finally {
    await Deno.remove(root, { recursive: true });
  }
});

Deno.test("emoji completion answers a shortcode in any language", async () => {
  const labels = await completionLabels("markdown", "Yay :tada");
  assertEquals(labels.includes(":tada:🎉"), true);
});

Deno.test("emoji completion precedes the dictionary", async () => {
  const batches = await completionBatches("markdown", "Yay :tada");
  const emojiBatch = batches.findIndex((labels) => labels.includes(":tada:🎉"));
  const wordBatch = batches.findIndex((labels) => labels.includes("tada"));

  assertEquals(emojiBatch >= 0, true);
  assertEquals(wordBatch === -1 || emojiBatch < wordBatch, true);
});

Deno.test("shell wrapper preserves a complete empty result when lookup is disabled", async () => {
  const complete = useMyShellCompletion();
  const context = {
    signal: new AbortController().signal,
    tsudoi: { documents: { get: () => ({ languageId: "fish" }) } },
  } as unknown as Parameters<typeof complete>[0];
  const result = await complete(context, {
    textDocument: { uri: "file:///buffer.fish" },
    position: { line: 0, character: 0 },
  }, { maxItems: 0 }).next();
  assertEquals(result, {
    done: true,
    value: { isIncomplete: false, items: [] },
  });
});

Deno.test("shell wrapper is complete where no shell answers", async () => {
  const complete = useMyShellCompletion();
  const context = {
    signal: new AbortController().signal,
    tsudoi: { documents: { get: () => ({ languageId: "markdown" }) } },
  } as unknown as Parameters<typeof complete>[0];
  const result = await complete(context, {
    textDocument: { uri: "file:///buffer.md" },
    position: { line: 0, character: 0 },
  }).next();
  assertEquals(result, {
    done: true,
    value: { isIncomplete: false, items: [] },
  });
});

Deno.test("gitcommit completion is complete below the subject line", async () => {
  const uri = pathToFileURL("/tmp/COMMIT_EDITMSG").href;
  const context = {
    signal: new AbortController().signal,
    tsudoi: { documents: { get: () => ({ uri, getText: () => "feat: x\n\nfe" }) } },
  } as unknown as Parameters<typeof completeGitCommit>[0];
  const result = await completeGitCommit(context, {
    textDocument: { uri },
    position: { line: 2, character: 2 },
  }).next();
  assertEquals(result, {
    done: true,
    value: { isIncomplete: false, items: [] },
  });
});

Deno.test("gitcommit completion re-asks on the subject line", async () => {
  // Labels are cut at the word being typed, so a new word brings new labels.
  const iterator = completeGitCommit(
    {
      signal: new AbortController().signal,
      tsudoi: {
        documents: {
          get: () => ({ uri: pathToFileURL("/tmp/COMMIT_EDITMSG").href, getText: () => "feat: x" }),
        },
      },
    } as unknown as Parameters<typeof completeGitCommit>[0],
    {
      textDocument: { uri: pathToFileURL("/tmp/COMMIT_EDITMSG").href },
      position: { line: 0, character: 7 },
    },
  );
  let next = await iterator.next();
  while (!next.done) next = await iterator.next();
  assertEquals(next.value, { isIncomplete: true, items: [] });
});
