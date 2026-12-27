import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { getPublishedPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        { url: siteUrl("/"), changeFrequency: "weekly", priority: 1 },
        { url: siteUrl("/blog"), changeFrequency: "weekly", priority: 0.9 },
        ...getPublishedPosts().map(post => ({
            url: siteUrl(`/blog/${post.slug}`),
            lastModified: post.date,
            changeFrequency: "weekly" as const,
            priority: 0.8,
        })),
        { url: siteUrl("/products"), changeFrequency: "weekly", priority: 0.9 },
        ...products.map(product => ({
            url: siteUrl(`/products/${product.id}`),
            changeFrequency: "weekly" as const,
            priority: 0.7,
        })),
        { url: siteUrl("/about"), changeFrequency: "yearly", priority: 0.5 },
        { url: siteUrl("/contact"), changeFrequency: "yearly", priority: 0.5 },
        { url: siteUrl("/privacy-policy"), changeFrequency: "yearly", priority: 0.3 },
        { url: siteUrl("/terms-and-conditions"), changeFrequency: "yearly", priority: 0.3 },
    ];
}
