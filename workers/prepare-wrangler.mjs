import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PLACEHOLDER = "REPLACE_AFTER_CREATING_KV_NAMESPACE";

export function renderWranglerDeployConfig(source, namespaceId) {
  if (typeof namespaceId !== "string" || !/^[A-Za-z0-9_-]{16,64}$/.test(namespaceId)) {
    throw new TypeError("ALVIS_PUBLIC_LEARNING_KV_ID is missing or invalid");
  }
  const count = source.split(PLACEHOLDER).length - 1;
  if (count !== 1) throw new Error("Expected exactly one KV namespace placeholder");
  return source.replace(PLACEHOLDER, namespaceId);
}

async function main() {
  const sourcePath = fileURLToPath(new URL("./wrangler.toml", import.meta.url));
  const outputPath = fileURLToPath(new URL("./wrangler.deploy.toml", import.meta.url));
  const source = await readFile(sourcePath, "utf8");
  const rendered = renderWranglerDeployConfig(source, process.env.ALVIS_PUBLIC_LEARNING_KV_ID || "");
  await writeFile(outputPath, rendered, { encoding: "utf8", mode: 0o600 });
  process.stdout.write("Temporary Wrangler config prepared.\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => {
    process.stderr.write(String(error?.message || error) + "\n");
    process.exitCode = 1;
  });
}
