import { GetServerSideProps } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./api/auth/[...nextauth]";
import Link from "next/link";
import Image from "next/image";
import prisma from "../lib/prisma";
import { useState } from "react";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

interface HomeProps {
  products: Product[];
  totalPages: number;
  currentPage: number;
  searchQuery: string;
  session: any;
}

export default function Home({
  products,
  totalPages,
  currentPage,
  searchQuery,
  session,
}: HomeProps) {
  const [addingToCart, setAddingToCart] = useState<Record<string, boolean>>({});

  const handleAddToCart = async (productId: string) => {
    setAddingToCart((prev) => ({ ...prev, [productId]: true }));
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });

      if (response.ok) {
        alert("Added to cart!");
      } else if (response.status === 401) {
        window.location.href = "/api/auth/signin";
      } else {
        alert("Failed to add to cart");
      }
    } catch (error) {
      alert("Error adding to cart");
    } finally {
      setAddingToCart((prev) => ({ ...prev, [productId]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-gray-900">
              E-Commerce Store
            </Link>
            <div className="flex items-center gap-4">
              {session ? (
                <>
                  <Link
                    href="/cart"
                    className="text-gray-700 hover:text-gray-900"
                  >
                    Cart
                  </Link>
                  <span className="text-gray-600">{session.user.name}</span>
                  <button
                    onClick={() => (window.location.href = "/api/auth/signout")}
                    data-testid="signout-button"
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => (window.location.href = "/api/auth/signin")}
                  data-testid="signin-button"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search */}
        <div className="mb-8">
          <form method="GET" action="/" className="flex gap-2">
            <input
              type="text"
              name="q"
              data-testid="search-input"
              defaultValue={searchQuery}
              placeholder="Search products..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              data-testid="search-button"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Search
            </button>
          </form>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {products.map((product: Product) => (
            <div
              key={product.id}
              data-testid={`product-card-${product.id}`}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              <Link href={`/products/${product.id}`}>
                <div className="relative h-48 bg-gray-200">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </div>
              </Link>
              <div className="p-4">
                <Link href={`/products/${product.id}`}>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-blue-600">
                    {product.name}
                  </h3>
                </Link>
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {product.description}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-blue-600">
                    ${product.price.toFixed(2)}
                  </span>
                  <button
                    onClick={() => handleAddToCart(product.id)}
                    disabled={addingToCart[product.id]}
                    data-testid={`add-to-cart-button-${product.id}`}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 text-sm"
                  >
                    {addingToCart[product.id] ? "Adding..." : "Add to Cart"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-4">
            {currentPage > 1 && (
              <Link
                href={`/?page=${currentPage - 1}${searchQuery ? `&q=${searchQuery}` : ""}`}
                data-testid="pagination-prev"
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Previous
              </Link>
            )}
            <span className="px-6 py-2 bg-gray-200 rounded">
              Page {currentPage} of {totalPages}
            </span>
            {currentPage < totalPages && (
              <Link
                href={`/?page=${currentPage + 1}${searchQuery ? `&q=${searchQuery}` : ""}`}
                data-testid="pagination-next"
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Next
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { q = "", page = "1" } = context.query;
  const searchQuery = typeof q === "string" ? q : "";
  const currentPage = parseInt(typeof page === "string" ? page : "1");
  const productsPerPage = 12;

  const session = await getServerSession(
    context.req,
    context.res,
    authOptions as any,
  );

  // Build where clause for search
  const where = searchQuery
    ? {
        OR: [
          { name: { contains: searchQuery, mode: "insensitive" as const } },
          {
            description: {
              contains: searchQuery,
              mode: "insensitive" as const,
            },
          },
        ],
      }
    : {};

  // Get total count for pagination
  const totalProducts = await prisma.product.count({ where });
  const totalPages = Math.ceil(totalProducts / productsPerPage);

  // Fetch products with pagination
  const products = await prisma.product.findMany({
    where,
    skip: (currentPage - 1) * productsPerPage,
    take: productsPerPage,
    orderBy: { createdAt: "desc" },
  });

  return {
    props: {
      products: JSON.parse(JSON.stringify(products)),
      totalPages,
      currentPage,
      searchQuery,
      session: session ? JSON.parse(JSON.stringify(session)) : null,
    },
  };
};
