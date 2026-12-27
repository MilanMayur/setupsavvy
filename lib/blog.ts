import { cache } from "react";
import blogs from "@/data/blogs.json";
import { publishedPosts } from "./publication.mjs";

// Reuse one publication cutoff for metadata, visible content and related links in this request.
export const getPublishedPosts = cache(() => publishedPosts(blogs));

export function getPublishedPost(slug: string) {
    return getPublishedPosts().find(post => post.slug === slug);
}
