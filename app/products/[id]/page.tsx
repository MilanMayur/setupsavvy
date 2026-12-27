//app/products/[id]/page.tsx
import AdUnit from "@/components/adUnit";
import { productsById, type Product } from "@/data/products";
import Image from "next/image";
import { purchaseLink } from "@/lib/amazonProductUrl.mjs";
import { siteUrl } from "@/lib/site";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type Props = {
    params: Promise<{ id: string }>;
};

function findProduct(id: string): Product {
    if (!Object.hasOwn(productsById, id)) notFound();
    return productsById[id];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const product = findProduct((await params).id);
    const canonical = siteUrl(`/products/${product.id}`);
    const description = `Compare ${product.name} specs and trade-offs. Catalog price ₹${product.price}.`;
    return {
        title: `${product.name} | SetupSavvy.in`,
        description,
        alternates: { canonical },
        openGraph: {
            title: product.name,
            description,
            url: canonical,
            images: [
                {
                    url: siteUrl(product.image),
                    alt: product.name,
                },
            ],
        },
    };
}

export default async function ProductDetail({ params }: Props) {
    const product = findProduct((await params).id);
    const purchase = purchaseLink(product.id, product.url);

    return (
        <section className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <Image
                    src={product.image}
                    alt={product.name}
                    width={400}
                    height={400}
                    priority
                    className="text-gray-400 h-80 object-cover mx-auto"
                />
                <div className="p-6">
                    <h1 className="text-3xl text-black font-bold mb-4">{product.name}</h1>
                    <span className="flex justify-between items-center mb-4">
                        <p className="text-2xl text-blue-600 font-semibold">₹ {product.price}</p>
                        {product.rating!==0 && 
                            <p className="text-2xl text-orange-600 font-semibold">☆ {product.rating}</p>
                        }
                    </span>

                    {/* Note */}
                    <p className="text-sm mb-2 italic bg-yellow-100 text-gray-700 border-l-4 
                                border-yellow-500 pl-2">
                        {"Note: Prices are approximate and may vary across online and offline stores."} 
                        {"We recommend checking multiple retailers for the best deal."}
                    </p>

                    {/* Product Details */}
                    {product.details && (
                    <div className="mb-6">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Specifications</h2>

                        {/* Case 1: Object (key-value) */}
                        {typeof product.details === "object" && !Array.isArray(product.details) ? (
                        <div className="border rounded-lg overflow-hidden">
                            {Object.entries(product.details).map(([key, value], index) => (
                            <div
                                key={key}
                                className={`grid grid-cols-2 gap-4 px-4 py-2 border-b last:border-b-0 ${
                                    index % 2 === 0 ? "bg-gray-50" : "bg-white"
                                }`}
                            >
                                <span className="text-lg font-semibold text-gray-800">{key}</span>
                                <span className="text-lg text-gray-600">{value}</span>
                            </div>
                            ))}
                        </div>
                        ) : Array.isArray(product.details) ? (

                        /* Case 2: Array of strings */
                        <ul className="list-disc list-inside text-gray-600 space-y-2">
                        {product.details.map((item, idx) => {
                            const [title, desc] = item.split("–", 2);
                            return (
                                <p key={idx} className="text-gray-700">
                                    <span className="block text-lg font-semibold text-gray-900">{title?.trim()}:</span>
                                    <span className="block text-lg text-gray-600 pl-7">{desc?.trim()}</span>
                                </p>
                            );
                        })}
                        </ul>
                        ) : (

                        /* Case 3: Plain string */
                        <p className="text-gray-600">{product.details}</p>
                        )}
                    </div>
                    )}
 
                    {/* AdSense Ad Unit */}
                    <AdUnit slot="1234567890" />

                    {/* Pros & Cons */}
                    {("pros" in product || "cons" in product) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {/* Pros */}
                        {product.pros && (
                            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                                <h3 className="text-green-700 text-xl font-semibold mb-2">✅ Pros</h3>
                                <ul className="list-disc list-outside pl-5 space-y-1 text-gray-700">
                                {Array.isArray(product.pros)
                                    ? product.pros.map((pro: string, index: number) => (
                                        <li className="ml-2 text-lg" key={index}>{pro}</li>
                                    ))
                                    : <li>{product.pros}</li>
                                }
                                </ul>
                            </div>
                        )}

                        {/* Cons */}
                        {product.cons && (
                            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                                <h3 className="text-red-700 text-xl font-semibold mb-2">❌ Cons</h3>
                                <ul className="list-disc list-outside pl-5 space-y-1 text-gray-700">
                                {Array.isArray(product.cons)
                                    ? product.cons.map((con: string, index: number) => (
                                        <li className="ml-2 text-lg" key={index}>{con}</li>
                                    ))
                                    : <li>{product.cons}</li>
                                }
                                </ul>
                            </div>
                        )}
                    </div>
                    )}

                    {purchase ? (
                        <div className="text-center">
                            <a
                                href={purchase.href}
                                target="_blank"
                                rel={purchase.rel}
                                className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg
                                    font-semibold hover:bg-blue-700 transition"
                            >
                                {purchase.label}
                            </a>
                        </div>
                    ) : (
                        <p className="text-center text-gray-600">Purchase link unavailable for this model.</p>
                    )}
                </div>

                {/* AdSense Ad Unit */}
                <AdUnit slot="1234567890" />
            </div>
        </section>
    );
}

