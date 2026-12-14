// Adapted from reveal-file 0.1.2 by Sindre Sorhus; see resources/LICENSE.reveal-file.
import process from "node:process";
import { isLocalFilePathForPlatform } from "./local-path.ts";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";
import { execFile as execFileCallback, spawn } from "node:child_process";

const execFile = promisify(execFileCallback);

export function fileManagerUris(filePath: string) {
  // gdbus parses GVariant, whose string-array syntax accepts this JSON encoding.
  return JSON.stringify([pathToFileURL(filePath, { windows: false }).href]);
}

export function windowsRevealArgs(filePath: string) {
  if (!isLocalFilePathForPlatform(filePath, "win32") || filePath.includes('"')) {
    throw new TypeError("Expected a local drive path without quotes");
  }
  return ['/select,"' + filePath.replaceAll("/", "\\") + '"'];
}

export default async function revealFile(filePath: string) {
  if (typeof filePath !== "string") {
    throw new TypeError(`Expected a string, got ${typeof filePath}`);
  }
  if (!isLocalFilePathForPlatform(filePath)) throw new TypeError("Path must be absolute");

  if (process.platform === "darwin") {
    await execFile("open", ["--reveal", filePath]);
  } else if (process.platform === "win32") {
    await new Promise<void>((resolve, reject) => {
      const child = spawn("explorer.exe", windowsRevealArgs(filePath), {
        windowsVerbatimArguments: true, stdio: "ignore", windowsHide: true,
      });
      child.once("error", reject);
      child.once("exit", (code, signal) => {
        // Explorer also reports a successful selection with exit code 1.
        if (code === 0 || code === 1) resolve();
        else reject(new Error("Explorer failed with " + (signal ?? code)));
      });
    });
  } else {
    await execFile("gdbus", [
      "call", "--session", "--dest", "org.freedesktop.FileManager1",
      "--object-path", "/org/freedesktop/FileManager1",
      "--method", "org.freedesktop.FileManager1.ShowItems",
      fileManagerUris(filePath), "",
    ]);
  }
}
