import BlogPostCard from "@/components/blogPostCard";
import { getPublishedPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/site";
import HomeClient from "./HomeClient";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "SetupSavvy.in - Guide For Your Dream Setup",
    description: "Find work-from-home accessories with reviews and curated picks for Indian buyers.",
    alternates: { canonical: siteUrl("/") },
};

export default function HomePage() {
    return (
        <HomeClient>
            {getPublishedPosts().slice(0, 3).map(post => (
                <BlogPostCard key={post.slug} post={post} showDescription={false} />
            ))}
        </HomeClient>
    );
}
