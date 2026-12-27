// Run against a local production server with node scripts/check-product-search.mjs [port].
import assert from "node:assert/strict";
import test from "node:test";

const port = Number(process.argv[2] ?? 3000);
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535, "Invalid local port");

for (const [encoded, expected] of [
    ["10%25", "10%"],
    ["USB%2BC", "usb+c"],
    ["USB+C", "usb c"],
    ["USB%20C", "usb c"],
    ["10%2525", "10%25"],
]) {
    test(`/products?q=${encoded} decodes once`, async () => {
        const response = await fetch(`http://127.0.0.1:${port}/products?q=${encoded}`, {
            redirect: "error",
            signal: AbortSignal.timeout(15000),
        });
        assert.equal(response.status, 200);
        const html = await response.text();
        const heading = html.match(/<h1\b[^>]*>(.*?)<\/h1>/is)?.[1];
        assert.ok(heading, "Missing search results heading");
        assert.ok(heading.toLowerCase().replaceAll("&quot;", '"').includes('"' + expected + '"'), `Expected ${expected} in ${heading}`);
    });
}
