import { open } from "node:fs/promises";

export async function readHookFile(path: string) {
  const file = await open(path, "r");
  try {
    return { inode: (await file.stat()).ino, contents: await file.readFile("utf8") };
  } finally {
    await file.close();
  }
}
