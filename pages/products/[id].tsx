import { GetServerSideProps } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../api/auth/[...nextauth]";
import Link from "next/link";
import Image from "next/image";
import prisma from "../../lib/prisma";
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

interface ProductDetailProps {
  product: Product | null;
  session: any;
}

export default function ProductDetail({
  product,
  session,
}: ProductDetailProps) {
  const [adding, setAdding] = useState(false);

  if (!product) {
    return <div>Product not found</div>;
  }

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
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
      setAdding(false);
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
        <Link
          href="/"
          className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
        >
          ← Back to Products
        </Link>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="md:flex">
            <div className="md:w-1/2 relative h-96 bg-gray-200">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="md:w-1/2 p-8">
              <h1
                data-testid="product-name"
                className="text-3xl font-bold text-gray-900 mb-4"
              >
                {product.name}
              </h1>
              <p
                data-testid="product-price"
                className="text-4xl font-bold text-blue-600 mb-6"
              >
                ${product.price.toFixed(2)}
              </p>
              <p
                data-testid="product-description"
                className="text-gray-600 mb-8 text-lg"
              >
                {product.description}
              </p>
              <button
                onClick={handleAddToCart}
                disabled={adding}
                data-testid="add-to-cart-button"
                className="w-full px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                {adding ? "Adding to Cart..." : "Add to Cart"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { id } = context.params as { id: string };
  const session = await getServerSession(
    context.req,
    context.res,
    authOptions as any,
  );

  const product = await prisma.product.findUnique({
    where: { id: id as string },
  });

  if (!product) {
    return {
      notFound: true,
    };
  }

  return {
    props: {
      product: JSON.parse(JSON.stringify(product)),
      session: session ? JSON.parse(JSON.stringify(session)) : null,
    },
  };
};
