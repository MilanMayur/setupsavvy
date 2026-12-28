import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { amazonProductUrl, purchaseLink } from "../lib/amazonProductUrl.mjs";

const readJson = (file) => JSON.parse(readFileSync(new URL("../data/" + file, import.meta.url), "utf8"));

test("missing and invalid retailer URLs cannot produce a purchase link", () => {
    for (const url of [undefined, null, "", "   ", "www.amazon.in", "/products/example",
        "https://amzn.to/", "https://amzn.to.example.org/item", "https://amzn.to@fake.test/item",
        "javascript:void(0)", "http://amzn.to/example", "https://www.amazon.in/"]) {
        assert.equal(amazonProductUrl(url), null, String(url));
        assert.equal(purchaseLink("unknown", url), null);
    }
});

test("every catalog item has its own supported destination and the correct store label", () => {
    const stores = new Map([
        ["portronics-toad-101", "Portronics"],
        ["zebronics-transformer-m", "Zebronics"],
        ["samsung-990-pro-4tb-nvme-gen4", "Computech Store"],
    ]);
    const seen = new Set();
    for (const dir of readdirSync(new URL("../data/", import.meta.url), { withFileTypes: true })) {
        const file = `${dir.name}/${dir.name}.json`;
        if (!dir.isDirectory() || !existsSync(new URL("../data/" + file, import.meta.url))) continue;
        for (const { id, url } of readJson(file)) {
            const link = purchaseLink(id, url);
            assert.ok(link, id + " has no supported retailer URL");
            assert.equal(link.href, url);
            assert.ok(!seen.has(url), id + " shares a retailer URL");
            seen.add(url);
            if (stores.has(id)) {
                assert.equal(link.label, "View at " + stores.get(id));
                assert.equal(purchaseLink("unrelated-product", url), null);
                stores.delete(id);
            } else {
                assert.equal(link.label, "Buy on Amazon");
            }
        }
    }
    assert.equal(stores.size, 0);
});

test("catalog prices omit the currency symbol added by product pages and cards", () => {
    const data = new URL("../data/", import.meta.url);
    for (const dir of readdirSync(data, { withFileTypes: true })) {
        const file = `${dir.name}/${dir.name}.json`;
        if (!dir.isDirectory() || !existsSync(new URL(file, data))) continue;
        for (const { id, price } of readJson(file)) {
            assert.doesNotMatch(String(price), /\p{Sc}/u, id + " price already includes a currency symbol");
        }
    }
});

test("valid Amazon product links retain their path and attribution", () => {
    for (const url of ["https://amzn.to/Abc1234", "https://www.amazon.in/dp/B012345678?tag=example"]) {
        assert.equal(amazonProductUrl(" " + url + " "), url);
    }
});

test("the mouse guide resolves ten distinct picks with images, links and prices under ₹4,000", () => {
    const guide = readJson("curated-picks.json").find(pick => pick.title === "best-10-mouse-under-4000");
    assert.equal(guide.category, "mouse");
    assert.equal(guide.ids.length, 10);
    assert.equal(new Set(guide.ids).size, 10);

    const catalog = readJson("mouse/mouse.json");
    const picks = catalog.filter(product => guide.ids.includes(product.id));
    assert.deepEqual(picks.map(product => product.id).sort(), [...guide.ids].sort());
    for (const { id, price, image, url } of picks) {
        const rupees = Number(price.replaceAll(",", ""));
        assert.ok(rupees > 0 && rupees < 4000, id + " costs ₹" + price);
        assert.ok(image && existsSync(new URL("../public" + image, import.meta.url)), id + " needs an image");
        assert.ok(amazonProductUrl(url), id + " needs a purchase link");
    }
});

test("curated guides resolve every pick and include their named suggestions", () => {
    const posts = readJson("blogs.json");
    for (const { title, category, ids } of readJson("curated-picks.json")) {
        const post = posts.find(item => item.slug === title);
        assert.ok(post, title);
        const picks = readJson(category + "/" + category + ".json").filter(item => ids.includes(item.id));
        assert.equal(new Set(ids).size, ids.length, title + " repeats a pick");
        assert.deepEqual(picks.map(item => item.id).sort(), [...ids].sort(), title);
        const names = new Set(picks.map(item => item.name.trim().toLowerCase()));
        for (const suggestion of post.suggestion ?? []) {
            assert.ok(names.has(suggestion.title.trim().toLowerCase()), title + " is missing " + suggestion.title);
        }
    }
});

test("the desk guide distinguishes the full comparison from the highlighted picks", () => {
    const slug = "best-10-desks-for-wfh-gaming-study";
    const guide = readJson("curated-picks.json").find(item => item.title === slug);
    const post = readJson("blogs.json").find(item => item.slug === slug);
    const desks = readJson("table/table.json").filter(item => guide.ids.includes(item.id));
    assert.equal(guide.category, "table");
    assert.ok(post.title.includes("Top " + post.suggestion.length + " Picks"));
    const counts = [...(post.intro + " " + post.finalThoughts).matchAll(/\b(\d+) desks\b/gi)];
    assert.deepEqual(counts.map(match => Number(match[1])), [desks.length]);
});

test("Intel catalog distinguishes the exact processor variant and compatible platform", () => {
    const processors = new Map(readJson("processor/processor.json").map(p => [p.id, p]));
    // Intel specifications checked against SKUs 134589, 232167, 230490, 230491 and 241063.
    for (const model of ["i5-12600k", "i9-13900ks", "i7-13700"]) {
        const product = processors.get("intel-core-" + model);
        assert.equal(product.details["Integrated Graphics"], "Intel UHD Graphics 770", model);
        assert.doesNotMatch(product.cons.join(" "), /no integrated|discrete graphics required/i);
    }
    const f = processors.get("intel-core-i7-13700f");
    assert.match(f.details["Integrated Graphics"], /discrete GPU required/i);
    const ultra = processors.get("intel-core-ultra-7-265k");
    assert.equal(ultra.details.Socket, "LGA1851");
    assert.match(ultra.details["Memory Support"], /DDR5/);
    assert.doesNotMatch(JSON.stringify(ultra), /LGA1700|DDR4|Hyper-Threading/i);
});

test("gaming CPU cards match only exact reviewed models, including suffixes", () => {
    const slug = "best-10-processors-for-gaming-2025";
    const post = readJson("blogs.json").find(item => item.slug === slug);
    const guide = readJson("curated-picks.json").find(item => item.title === slug);
    const reviewed = post.guide.points.map(point => point.label.split(" - ")[0]);
    assert.equal(reviewed.length, 10);
    assert.equal(new Set(reviewed).size, 10);
    assert.equal(guide.category, "processor");
    const matches = readJson("processor/processor.json").filter(product =>
        reviewed.includes(product.name.replace(/ Desktop Processor$/, ""))
    );
    assert.equal(matches.length, 5);
    assert.deepEqual([...guide.ids].sort(), matches.map(product => product.id).sort());
    assert.match(post.note, /five of the ten processors.*exact matches/i);
});
