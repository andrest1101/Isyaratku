import { readFile } from "node:fs/promises";
import path from "node:path";

const artifactRoot = path.join(process.cwd(), "ml", "experiments", "pilot-01", "artifacts");

const allowedFiles = new Map([
  ["meta.json", { path: path.join(artifactRoot, "meta.json"), type: "application/json" }],
  ["model.json", { path: path.join(artifactRoot, "tfjs", "model.json"), type: "application/json" }],
  [
    "group1-shard1of1.bin",
    {
      path: path.join(artifactRoot, "tfjs", "group1-shard1of1.bin"),
      type: "application/octet-stream",
    },
  ],
]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
): Promise<Response> {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const { filename } = await context.params;
  const file = allowedFiles.get(filename);
  if (!file) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const bytes = await readFile(file.path);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Cache-Control": "no-store",
        "Content-Length": String(bytes.byteLength),
        "Content-Type": file.type,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
}
