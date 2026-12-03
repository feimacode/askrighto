// The `next` channel: what each dev build publishes (docs/releasing.md, "Branches and channels").
// Ported from feimacode/open-design-agent-kit (scripts/next-channel.mjs).
//
//   node scripts/next-channel.mjs version <run number>
//     Prints the dev build's version, e.g. 0.3.0-dev.41. The base is package.json's version without
//     its prerelease part; once that version is released (tag vX.Y.Z exists), the base moves to the
//     next minor, so a dev build always sorts above the stable release.
//
//   node scripts/next-channel.mjs stamp <version>
//     Writes that version into the version files of this checkout (CI only; never committed).
//
//   node scripts/next-channel.mjs plugins --out <dir> [--host <url>] [--chatgpt-zip <file>]
//     Writes the feimacode/askrighto-next repository: a Claude marketplace with the plugin
//     `askrighto-next`, built from plugin/ and pointed at the dev host, and optionally a ChatGPT zip
//     of the same plugin for desktop testing. Nothing in this repository changes: plugin/ keeps the
//     prod URL on every branch.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { VERSION_FILES } from "./bump-version.mjs";
import {
  CHATGPT_ICON,
  chatgptManifest,
  chatgptMcp,
  claudeManifest,
  claudeMcp,
} from "./plugin.mjs";

const ROOT = resolve(import.meta.dirname, "..");
export const DEV_HOST = "https://askrighto-dev.feimacode.com/mcp";
export const NEXT_REPO = "feimacode/askrighto-next";
export const NEXT_NAME = "askrighto-next";

const json = (o) => JSON.stringify(o, null, 2) + "\n";

const parse = (v) => {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-.+)?$/.exec(v);
  if (!m) throw new Error(`not a version: ${v}`);
  return m.slice(1, 4).map(Number);
};

/** The dev build version for `current` (package.json's version), given the release tags that exist. */
export function devVersion(current, tags, run) {
  if (!/^\d+$/.test(String(run)))
    throw new Error(`run number must be a whole number, got ${run}`);
  let [major, minor, patch] = parse(current);
  if (tags.includes(`v${major}.${minor}.${patch}`)) {
    minor += 1;
    patch = 0;
  }
  return `${major}.${minor}.${patch}-dev.${run}`;
}

/** The release tags on the remote (the CI checkout is shallow and has no tags). */
function remoteTags() {
  const out = execFileSync("git", ["ls-remote", "--tags", "origin"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  return out
    .split("\n")
    .map((l) => l.split("refs/tags/")[1])
    .filter((t) => t && !t.endsWith("^{}"));
}

export function stamp(version, root = ROOT) {
  for (const { file, set } of VERSION_FILES) {
    const p = join(root, file);
    const j = JSON.parse(readFileSync(p, "utf8"));
    set(j, version);
    writeFileSync(p, json(j));
  }
}

/** The plugin config for the next channel: another name, the dev host, the dev version. */
export function nextConfig(config, { version, host = DEV_HOST }) {
  return {
    ...config,
    name: NEXT_NAME,
    displayName: "Ask Righto next",
    serverName: NEXT_NAME,
    serverUrl: host,
    version,
    description: `Preview build of Ask Righto from its dev branch; it can break. ${config.description}`,
    openai: {
      ...config.openai,
      shortDescription: "Ask Righto preview build",
      releaseNotes: `Preview build ${version} from the dev branch. Not for the directory.`,
    },
  };
}

const README = (version, host) => `# Ask Righto next

Preview builds of [Ask Righto](https://github.com/feimacode/askrighto), rebuilt every night from its \`dev\` branch when it has changed. They can break: for everyday use, install \`askrighto\` from the main repository or the directory instead.

This build: \`${version}\`, server \`${host}\`. A workflow writes this repository; changes made here are overwritten.

## Install

**Claude Code:** \`/plugin marketplace add ${NEXT_REPO}\`, then \`/plugin install ${NEXT_NAME}@${NEXT_NAME}\`.

**claude.ai and Claude Desktop:** Customize > Plugins > Add marketplace, enter \`${NEXT_REPO}\`, and install **Ask Righto next**.

**ChatGPT desktop:** download \`askrighto-next-chatgpt-plugin.zip\` from the latest Dev publish run in feimacode/askrighto (Actions) and upload it.

Install one Ask Righto plugin at a time: the stable and next plugins have the same skills.
`;

export function buildNextRepo({ out, host = DEV_HOST, chatgptZip }) {
  const config = JSON.parse(
    readFileSync(join(ROOT, "plugin/askrighto.config.json"), "utf8"),
  );
  const c = nextConfig(config, { version: config.version, host });
  rmSync(join(out, "plugins"), { recursive: true, force: true });
  rmSync(join(out, ".claude-plugin"), { recursive: true, force: true });

  const plugin = join(out, "plugins", NEXT_NAME);
  cpSync(join(ROOT, "plugin/skills"), join(plugin, "skills"), {
    recursive: true,
  });
  mkdirSync(join(plugin, ".claude-plugin"), { recursive: true });
  writeFileSync(
    join(plugin, ".claude-plugin/plugin.json"),
    json(claudeManifest(c)),
  );
  writeFileSync(join(plugin, ".mcp.json"), json(claudeMcp(c)));
  mkdirSync(dirname(join(plugin, c.icon)), { recursive: true });
  cpSync(join(ROOT, "plugin", c.icon), join(plugin, c.icon));
  cpSync(join(ROOT, "LICENSE"), join(plugin, "LICENSE"));
  writeFileSync(join(plugin, "README.md"), README(c.version, host));

  mkdirSync(join(out, ".claude-plugin"), { recursive: true });
  writeFileSync(
    join(out, ".claude-plugin/marketplace.json"),
    json({
      name: NEXT_NAME,
      description: "Ask Righto preview builds from the dev branch.",
      owner: { name: config.marketplace.owner },
      plugins: [
        {
          name: NEXT_NAME,
          source: `./plugins/${NEXT_NAME}`,
          description: c.description,
        },
      ],
    }),
  );
  writeFileSync(join(out, "README.md"), README(c.version, host));
  cpSync(join(ROOT, "LICENSE"), join(out, "LICENSE"));

  if (chatgptZip) {
    const dir = join(ROOT, "dist/next-chatgpt");
    rmSync(dir, { recursive: true, force: true });
    cpSync(join(ROOT, "plugin/skills"), join(dir, "skills"), {
      recursive: true,
    });
    mkdirSync(dirname(join(dir, CHATGPT_ICON)), { recursive: true });
    cpSync(join(ROOT, "plugin", c.icon), join(dir, CHATGPT_ICON));
    writeFileSync(join(dir, "plugin.json"), json(chatgptManifest(c)));
    writeFileSync(join(dir, "mcp.json"), json(chatgptMcp(c)));
    const target = resolve(chatgptZip);
    rmSync(target, { force: true });
    execFileSync("zip", ["-qrX", target, "."], { cwd: dir });
  }
  return c;
}

const flag = (args, name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === "version") {
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
    console.log(devVersion(pkg.version, remoteTags(), args[0]));
  } else if (cmd === "stamp") {
    if (!args[0]) throw new Error("usage: next-channel.mjs stamp <version>");
    parse(args[0]);
    stamp(args[0]);
  } else if (cmd === "plugins") {
    const out = flag(args, "--out");
    if (!out)
      throw new Error(
        "usage: next-channel.mjs plugins --out <dir> [--host <url>] [--chatgpt-zip <file>]",
      );
    const c = buildNextRepo({
      out: resolve(out),
      host: flag(args, "--host"),
      chatgptZip: flag(args, "--chatgpt-zip"),
    });
    console.log(`wrote ${NEXT_NAME} ${c.version} for ${c.serverUrl} to ${out}`);
  } else {
    console.error(
      "usage: next-channel.mjs version <run> | stamp <version> | plugins --out <dir>",
    );
    process.exit(1);
  }
}
