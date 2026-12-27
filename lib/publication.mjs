const indiaDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" });

/**
 * Publication dates represent midnight in India. Ignore missing and invalid dates.
 * @template {{ date: string }} T
 * @param {T[]} posts
 * @param {Date} [now]
 * @returns {T[]}
 */
export function publishedPosts(posts, now = new Date()) {
    const today = indiaDate.format(now);
    return posts.filter(({ date }) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today) return false;
        const parsed = new Date(date);
        return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
    }).sort((a, b) => b.date.localeCompare(a.date));
}

/** Serialize the same article and FAQ entries displayed by the page. */
export function articleJsonLd(post, url, image) {
    const article = {
        "@type": "Article",
        headline: post.title,
        description: post.description,
        mainEntityOfPage: url,
        url,
        image,
        datePublished: post.date,
        publisher: { "@type": "Organization", name: "SetupSavvy" },
    };
    const graph = [article];
    if (post.faqs?.length) {
        graph.push({
            "@type": "FAQPage",
            mainEntity: post.faqs.map(({ question, answer }) => ({
                "@type": "Question",
                name: question,
                acceptedAnswer: { "@type": "Answer", text: answer },
            })),
        });
    }
    return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
