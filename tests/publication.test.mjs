import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { articleJsonLd, publishedPosts } from "../lib/publication.mjs";

const posts = JSON.parse(readFileSync(new URL("../data/blogs.json", import.meta.url), "utf8"));
const beforeMidnight = new Date("2026-12-23T18:29:59.999Z");
const atMidnight = new Date("2026-12-23T18:30:00Z");

test("the scheduled year-end post becomes visible exactly at midnight in India", () => {
    const slug = "year-end-workspace-refresh-2026";
    assert.equal(publishedPosts(posts, beforeMidnight).some(post => post.slug === slug), false);
    assert.equal(publishedPosts(posts, atMidnight).find(post => post.slug === slug)?.date, "2026-12-24");
});

test("only valid published dates are listed newest first, without mutating the catalog", () => {
    const rows = Object.freeze([
        { date: "2026-01-06" }, { date: "2026-02-29" }, { date: "2026-12-24" },
        { date: "2026-12-23" }, { date: "2026-13-11" }, {}, { date: "2026-1-1" },
    ]);
    assert.deepEqual(publishedPosts(rows, beforeMidnight), [rows[3], rows[0]]);
});

test("laptop article and FAQ structured data match the displayed guide", () => {
    const post = posts.find(post => post.slug === "best-5-laptops-under-60000");
    const url = "https://www.setupsavvy.in/blog/" + post.slug;
    const image = new URL(post.image, url).href;
    const [article, faq] = JSON.parse(articleJsonLd(post, url, image))["@graph"];
    assert.equal(article["@type"], "Article");
    assert.equal(article.mainEntityOfPage, url);
    assert.equal(article.image, image);
    assert.equal(article.headline, post.title);
    assert.equal(article.datePublished, post.date);
    assert.equal(faq["@type"], "FAQPage");
    assert.deepEqual(faq.mainEntity.map(row => ({
        question: row.name, answer: row.acceptedAnswer.text,
    })), post.faqs);
});

test("inline structured data escapes script boundaries and omits an empty FAQ", () => {
    const title = "</script><script>invalid()</script>";
    const raw = articleJsonLd({ title, faqs: [] }, "https://example.org/article", "/cover.png");
    assert.equal(raw.includes("<"), false);
    const graph = JSON.parse(raw)["@graph"];
    assert.equal(graph.length, 1);
    assert.equal(graph[0].headline, title);
});
