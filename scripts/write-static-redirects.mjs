import { writeFile } from "node:fs/promises";
import wordpressRedirects from "../wordpress-redirects.json" with { type: "json" };

const rules = Object.entries(wordpressRedirects).flatMap(([source, destination]) => [
  `${source} ${destination} 308`,
  `${source}/ ${destination} 308`,
]);

await writeFile(new URL("../dist/client/_redirects", import.meta.url), `${rules.join("\n")}\n`);
