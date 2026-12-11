// Rebuild assets/app.js from src/ and data/*.csv.
//   npm install && npm run build
import { build } from "esbuild";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
execSync("python3 tools/gen_data_js.py", { cwd: root, stdio: "inherit" });
await build({
  entryPoints: [path.join(root, "src/main.tsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2020"],
  jsx: "automatic",
  outfile: path.join(root, "assets/app.js"),
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "none",
});
console.log("built assets/app.js", fs.statSync(path.join(root, "assets/app.js")).size, "bytes");
