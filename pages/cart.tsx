import { GetServerSideProps } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./api/auth/[...nextauth]";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
  };
}

interface CartData {
  id: string;
  items: CartItem[];
}

interface CartProps {
  session: any;
}

export default function Cart({ session }: CartProps) {
  const [cart, setCart] = useState<CartData>({ id: "", items: [] });
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<Record<string, boolean>>({});
  const [updatingQuantity, setUpdatingQuantity] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await fetch("/api/cart");
      if (response.ok) {
        const data = await response.json();
        setCart(data);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveItem = async (productId: string) => {
    setRemoving((prev) => ({ ...prev, [productId]: true }));
    try {
      const response = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (response.ok) {
        const data = await response.json();
        setCart(data);
      } else {
        alert("Failed to remove item");
      }
    } catch (error) {
      alert("Error removing item");
    } finally {
      setRemoving((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const handleUpdateQuantity = async (
    productId: string,
    newQuantity: number,
  ) => {
    if (newQuantity < 1) return;

    setUpdatingQuantity((prev) => ({ ...prev, [productId]: true }));

    // Remove and re-add with new quantity
    try {
      await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: newQuantity }),
      });

      if (response.ok) {
        const data = await response.json();
        setCart(data);
      }
    } catch (error) {
      alert("Error updating quantity");
    } finally {
      setUpdatingQuantity((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const calculateTotal = (): number => {
    return cart.items.reduce(
      (sum: number, item: CartItem) => sum + item.product.price * item.quantity,
      0,
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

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
              {session && (
                <>
                  <Link
                    href="/cart"
                    className="text-gray-700 hover:text-gray-900 font-semibold"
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
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

        {cart.items.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-xl text-gray-600 mb-4">Your cart is empty</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  data-testid={`cart-item-${item.product.id}`}
                  className="bg-white rounded-lg shadow-md p-6 flex gap-6"
                >
                  <div className="relative w-32 h-32 bg-gray-200 rounded flex-shrink-0">
                    <Image
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      fill
                      className="object-cover rounded"
                    />
                  </div>
                  <div className="flex-grow">
                    <Link href={`/products/${item.product.id}`}>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-blue-600">
                        {item.product.name}
                      </h3>
                    </Link>
                    <p className="text-gray-600 text-sm mb-3">
                      {item.product.description.substring(0, 100)}...
                    </p>
                    <p className="text-xl font-bold text-blue-600">
                      ${item.product.price.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-4">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handleUpdateQuantity(
                          item.product.id,
                          parseInt(e.target.value),
                        )
                      }
                      disabled={updatingQuantity[item.product.id]}
                      data-testid={`quantity-input-${item.product.id}`}
                      className="w-20 px-3 py-2 border border-gray-300 rounded text-center"
                    />
                    <button
                      onClick={() => handleRemoveItem(item.product.id)}
                      disabled={removing[item.product.id]}
                      data-testid={`remove-item-button-${item.product.id}`}
                      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-400"
                    >
                      {removing[item.product.id] ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Order Summary
                </h2>
                <div className="space-y-3 mb-6">
                  {cart.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between text-gray-600"
                    >
                      <span>
                        {item.product.name} x {item.quantity}
                      </span>
                      <span>
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-gray-900">
                      Total:
                    </span>
                    <span
                      data-testid="cart-total"
                      className="text-2xl font-bold text-blue-600"
                    >
                      ${calculateTotal().toFixed(2)}
                    </span>
                  </div>
                </div>
                <button className="w-full px-6 py-3 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700">
                  Proceed to Checkout
                </button>
                <Link
                  href="/"
                  className="block w-full text-center px-6 py-3 mt-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(
    context.req,
    context.res,
    authOptions as any,
  );

  // This will be handled by middleware, but adding extra check
  if (!session) {
    return {
      redirect: {
        destination: "/api/auth/signin",
        permanent: false,
      },
    };
  }

  return {
    props: {
      session: JSON.parse(JSON.stringify(session)),
    },
  };
};
