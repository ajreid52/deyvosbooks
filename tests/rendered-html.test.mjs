import assert from "node:assert/strict";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${pathname}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Deyvos homepage", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>AJ Griever \| Shadow of the Beast<\/title>/i);
  assert.match(html, />Shadow of<br\/>the Beast</i);
  assert.match(html, /<h2>AJ Griever<\/h2>/);
  assert.match(html, /AJ Griever writes dark fantasy/);
  assert.ok(html.includes('href="https://www.facebook.com/AJGriever">Facebook</a>'));
  assert.ok(html.includes('href="https://www.instagram.com/ajgriever_author/">Instagram</a>'));
  assert.ok(html.includes('href="https://x.com/AJGriever">X</a>'));
  assert.match(html, /href="\/books">Books<\/a>/i);
  assert.match(html, /Join Deyvos Letters/i);
  assert.doesNotMatch(html, /Building your site|codex-preview/i);
});

test("server-renders the Books catalog", async () => {
  const response = await render("/books");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /<title>Books of Deyvos \| AJ Griever<\/title>/i);
  assert.match(html, /Books of<br\/>Deyvos/i);
  assert.match(html, /Shadow of the Beast/i);
  assert.match(html, /Volume One/i);
  assert.match(html, /Volume Two/i);
  assert.match(html, /Birthright/i);
  assert.match(html, /Inheritance/i);
  assert.match(html, /Currently in editing/i);
  assert.match(html, /Future Deyvos novels will join the shelf here/i);
});

for (const [slug, volume, image] of [
  ["shadow-of-the-beast-volume-one", "Volume One", "/telmut-hero-v2.png"],
  ["shadow-of-the-beast-volume-two", "Volume Two", "/unreleased-book-placeholder.png"],
]) {
  test(`server-renders ${volume}`, async () => {
    const response = await render(`/books/${slug}`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, new RegExp(`<title>Shadow of the Beast: ${volume} \\| AJ Griever</title>`, "i"));
    assert.match(html, new RegExp(`>${volume}<`, "i"));
    assert.match(html, /Inside[\s\S]*?(Birthright|Inheritance)/i);
    assert.match(html, /Reading order/i);
    assert.match(html, new RegExp(image.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  });
}

for (const [oldPath, destination, expectedContent] of [
  ["/author-2/", "/#author", /id="author"/],
  ["/events/", "/#news", /id="news"/],
  ["/freebies/", "/stories", /<title>Free Stories \| AJ Griever<\/title>/],
  ["/category/freebies/", "/stories", /<title>Free Stories \| AJ Griever<\/title>/],
  [
    "/2023/10/02/the-eternal-goodbye/",
    "/stories/the-eternal-goodbye",
    /<title>The Eternal Goodbye \| AJ Griever<\/title>[\s\S]*?<span>By AJ Griever<\/span>/,
  ],
  [
    "/2023/10/11/the-wish-that-killed-us/",
    "/stories/the-wish-that-killed-us",
    /<title>The Wish that Killed Us \| AJ Griever<\/title>[\s\S]*?<span>By AJ Griever<\/span>/,
  ],
]) {
  test(`redirects ${oldPath} to ${destination}`, async () => {
    const origin = "http://localhost";
    const oldPathWithoutSlash = oldPath.slice(0, -1);
    let response = await render(oldPath);
    assert.equal(response.status, 308);
    let location = new URL(response.headers.get("location"), origin);

    if (location.href === origin + oldPathWithoutSlash) {
      response = await render(oldPathWithoutSlash);
      assert.equal(response.status, 308);
      location = new URL(response.headers.get("location"), origin);
    }

    assert.equal(location.href, origin + destination);
    const page = await render(location.pathname);
    assert.equal(page.status, 200);
    assert.match(await page.text(), expectedContent);
  });
}
