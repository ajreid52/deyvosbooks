import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import wordpressRedirects from "../wordpress-redirects.json" with { type: "json" };

const input = fileURLToPath(new URL("../dist/client/", import.meta.url));
const output = fileURLToPath(new URL("../dist/github-pages/", import.meta.url));
const basePath = process.env.PAGES_BASE_PATH ?? "/deyvosbooks";
if (!/^(?:\/[a-z0-9_.-]+)?$/i.test(basePath)) {
  throw new Error(`Invalid GitHub Pages base path: ${basePath}`);
}

async function write(file, content) {
  const target = path.join(output, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content);
}

await rm(output, { recursive: true, force: true });
await cp(new URL("../public/", import.meta.url), output, {
  recursive: true,
  filter: (file) => !path.basename(file).startsWith("."),
});

for (const file of await readdir(input, { recursive: true })) {
  if (file.endsWith(".html")) {
    const html = await readFile(path.join(input, file), "utf8");
    const page = html
      // Plain HTML navigation keeps this export independent of Vinext's router.
      .replace(/<script(?: id="_R_")?>(?:self\.__VINEXT_|import\("\/assets\/)[\s\S]*?<\/script>/g, "")
      .replace(/<link rel="modulepreload"[^>]*>/g, "")
      .replace(/(<link rel="(?:icon|shortcut icon|apple-touch-icon)" href=")https:\/\/deyvosbooks\.com(?=\/)/g, "$1")
      .replace(/<[a-z][a-z0-9-]*\b(?:[^<>"']|"[^"]*"|'[^']*')*>/gi, (tag) =>
        tag.replace(/\s(href|src)="(\/(?!\/)[^"]*)"/g, (_, attribute, url) => {
          const target = attribute === "href" && /^<a\b/i.test(tag) ? directoryUrl(url) : url;
          return ` ${attribute}="${basePath}${target}"`;
        }),
      );
    const pageFile = file === "index.html" || file === "404.html"
      ? file
      : path.join(file.slice(0, -5), "index.html");
    await write(pageFile, page);
  } else if (file.startsWith("assets/") && file.endsWith(".css")) {
    const css = await readFile(path.join(input, file), "utf8");
    await write(file, css.replace(/(url\(["']?)(\/(?!\/))/g, `$1${basePath}$2`));
  } else if (file.startsWith("assets/") && /\.(?:woff2?|ttf|otf)$/.test(file)) {
    const target = path.join(output, file);
    await mkdir(path.dirname(target), { recursive: true });
    await cp(path.join(input, file), target);
  }
}

function directoryUrl(url) {
  return url.replace(/^([^?#]*[^/?#])(?=[?#]|$)/, "$1/");
}

for (const [source, destination] of Object.entries(wordpressRedirects)) {
  const target = (basePath + directoryUrl(destination)).replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  await write(path.join(source.slice(1), "index.html"), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Page moved</title>
<meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${target}">
</head><body><p>This page has moved. <a href="${target}">Continue to the new page.</a></p></body></html>\n`);
}
