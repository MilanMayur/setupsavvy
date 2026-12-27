//app/blog/page.tsx
import { getPublishedPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/site";
import AdUnit from "@/components/adUnit";
import Pagination from "@/components/pagination";
import BlogPostCard from "@/components/blogPostCard";

export const dynamic = "force-dynamic";

type SearchParamsType = {
    page?: string;
};

const BLOGS_PER_PAGE = 12;

function pageNumber(params: SearchParamsType) {
    const page = Number(params.page);
    return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParamsType> }) {
    const page = pageNumber(await searchParams);
    return {
        title: `SetupSavvy.in Blog - Reviews, Guides & Top Picks${page > 1 ? " - Page " + page : ""}`,
        description: "Read reviews, buying guides and curated lists of laptops, headsets, chairs and accessories in India.",
        alternates: { canonical: siteUrl(page === 1 ? "/blog" : `/blog?page=${page}`) },
    };
}

export default async function BlogIndex({ searchParams }: { searchParams: Promise<SearchParamsType> }) {
    const currentPage = pageNumber(await searchParams);
    const availableBlogs = getPublishedPosts();

    // Pagination
    const startIndex = (currentPage - 1) * BLOGS_PER_PAGE;
    const endIndex = startIndex + BLOGS_PER_PAGE;

    const paginatedBlogs = availableBlogs.slice(startIndex, endIndex);
    const totalPages = Math.ceil(availableBlogs.length / BLOGS_PER_PAGE);

    return (
        <section className="container mx-auto">
            <h1 className="text-3xl font-bold mb-6">Latest Blog Posts</h1>
            <p className="mb-8">
                Expert articles on productivity, ergonomic setups, and best gear for remote workers.
            </p>
            
            {/* AdSense Ad Unit */}
            <AdUnit slot="1234567890" />

            {/* Blog Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8">
                {paginatedBlogs.map((post) => (
                    <BlogPostCard key={post.slug} post={post} />
                ))}
            </div>

            {/* AdSense Ad Unit */}
                <AdUnit slot="1234567890" />

            {/* Pagination */}
            <Pagination 
                currentPage={currentPage} 
                totalPages={totalPages} 
                basePath="/blog" 
            />
        </section>
    );
}

