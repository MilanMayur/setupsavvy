/** Return a catalog purchase link only for Amazon short links or India product pages. */
export function amazonProductUrl(value) {
    if (typeof value !== "string") return null;
    const url = value.trim();
    if (/^https:\/\/amzn\.to\/[a-z0-9]+(?:[?#]\S*)?$/i.test(url)) return url;
    if (/^https:\/\/(?:www\.)?amazon\.in\/(?:[\w-]+\/)?(?:dp|gp\/product)\/[a-z0-9]{10}\/?(?:[?#]\S*)?$/i.test(url)) return url;
    return null;
}

// Direct product pages are approved for one model each. Never label these as Amazon offers.
const directLinks = new Map([
    ["portronics-toad-101", { href: "https://www.portronics.com/products/toad-101", label: "View at Portronics" }],
    ["zebronics-transformer-m", { href: "https://shop.zebronics.com/products/zeb-transformer-m", label: "View at Zebronics" }],
    ["samsung-990-pro-4tb-nvme-gen4", { href: "https://computechstore.in/product/samsung-990-pro-4tb-ssd/", label: "View at Computech Store" }],
]);

export function purchaseLink(id, value) {
    const amazon = amazonProductUrl(value);
    if (amazon) return { href: amazon, label: "Buy on Amazon", rel: "sponsored noopener" };
    const direct = directLinks.get(id);
    if (!direct || value !== direct.href) return null;
    return { ...direct, rel: "noopener" };
}
