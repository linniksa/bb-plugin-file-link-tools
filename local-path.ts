import { posix, win32 } from "node:path";

export function isLocalFilePathForPlatform(value: string, platform = process.platform): boolean {
  if (/[\x00-\x1f\x7f]/u.test(value)) return false;
  return platform === "win32"
    ? /^[a-zA-Z]:[\\/]/u.test(value) && win32.isAbsolute(value)
    : posix.isAbsolute(value) && !value.startsWith("//");
}
