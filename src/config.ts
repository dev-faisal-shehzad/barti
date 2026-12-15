import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import { join } from "node:path";

/** config.json: which workspace this machine is connected to. Never holds the key. */
export interface Config {
  api: string;
  machine_id: number;
  machine_name: string;
  workspace: string;
  user: string;
}

export class NotConnectedError extends Error {
  constructor() {
    super("This machine isn't connected to Berto. Run `barti connect`.");
  }
}

/** <user config dir>/Barti, as Go's os.UserConfigDir names it on each system. */
export function configDir(): string {
  if (process.platform === "darwin") return join(os.homedir(), "Library", "Application Support", "Barti");
  if (process.platform === "win32")
    return join(process.env.APPDATA || join(os.homedir(), "AppData", "Roaming"), "Barti");
  return join(process.env.XDG_CONFIG_HOME || join(os.homedir(), ".config"), "Barti");
}

const configFile = (dir: string) => join(dir, "config.json");

export function loadConfig(dir: string): Config {
  let raw: string;
  try {
    raw = readFileSync(configFile(dir), "utf8");
  } catch {
    throw new NotConnectedError();
  }
  return JSON.parse(raw) as Config;
}

export function saveConfig(dir: string, config: Config): void {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  writeFileSync(configFile(dir), `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 });
}

export function removeConfig(dir: string): void {
  rmSync(configFile(dir), { force: true });
}

/** The keyring account for an API address: its host and port. */
export function account(api: string): string {
  try {
    return new URL(api).host || api;
  } catch {
    return api;
  }
}

export const logPath = (dir: string) => join(dir, "runner.log");
/** Holds the background runner's process id while it runs, so an update can stop it. */
export const pidPath = (dir: string) => join(dir, "runner.pid");
