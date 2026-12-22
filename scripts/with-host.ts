// Starts a local host of the built site, runs a command against it and stops the host.
// Usage: node scripts/with-host.ts <worker|container> <command> [arguments…]
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { setTimeout } from "node:timers/promises";

interface Host {
  url: string;
  /** Starts the host and returns how to stop it, and whether it has died. */
  start(): { stop(): void; hasExited(): boolean };
}

function run(command: string, args: string[]): void {
  const { status } = spawnSync(command, args, { stdio: "inherit" });
  if (status !== 0) throw new Error(`\`${command} ${args.join(" ")}\` failed`);
}

const HOSTS: Record<string, Host> = {
  // Cloudflare's own runtime, on this machine and without an account.
  worker: {
    url: "http://127.0.0.1:8787",
    start() {
      const child = spawn(
        "wrangler",
        ["dev", "--env", "preview", "--ip", "127.0.0.1", "--port", "8787"],
        {
          // Its own process group, so that stopping it also stops the runtime it starts.
          detached: true,
          stdio: ["ignore", "inherit", "inherit"],
          env: {
            ...process.env,
            WRANGLER_SEND_METRICS: "false",
            WRANGLER_HIDE_BANNER: "true",
            CLOUDFLARE_CF_FETCH_ENABLED: "false",
          },
        },
      );
      return {
        stop() {
          if (child.pid !== undefined && child.exitCode === null) process.kill(-child.pid);
        },
        hasExited: () => child.exitCode !== null,
      };
    },
  },
  container: {
    url: "http://127.0.0.1:8080",
    start() {
      run("docker", ["compose", "up", "--build", "--detach"]);
      return { stop: () => run("docker", ["compose", "down"]), hasExited: () => false };
    },
  },
};

async function answers(url: string): Promise<boolean> {
  try {
    await fetch(url, { redirect: "manual" });
    return true;
  } catch {
    return false;
  }
}

async function main([name = "", command, ...args]: string[]): Promise<number> {
  const host = HOSTS[name];
  if (!host || command === undefined) {
    throw new Error("Usage: node scripts/with-host.ts <worker|container> <command> [arguments…]");
  }
  if (!existsSync("dist/index.html")) {
    throw new Error("There is no build in dist/. Run `pnpm build` first.");
  }
  // Otherwise the command would test whatever is already there.
  if (await answers(host.url)) {
    throw new Error(`Something is already listening on ${host.url}. Stop it first.`);
  }

  const server = host.start();
  try {
    const deadline = Date.now() + 60_000;
    while (!(await answers(host.url))) {
      if (server.hasExited() || Date.now() > deadline) {
        throw new Error(`The ${name} did not start on ${host.url}`);
      }
      await setTimeout(500);
    }
    // Asynchronous, so that the output of the host keeps flowing while the command runs.
    return await new Promise<number>((resolve, reject) => {
      spawn(command, args, { stdio: "inherit", env: { ...process.env, BASE_URL: host.url } })
        .on("error", reject)
        .on("exit", (code) => resolve(code ?? 1));
    });
  } finally {
    server.stop();
  }
}

process.exitCode = await main(process.argv.slice(2));
