import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import prisma from "../../../lib/prisma";
import { z } from "zod";

const addToCartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).default(1),
});

const removeFromCartSchema = z.object({
  productId: z.string().min(1),
});

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session || !session.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const userId = session.user.id || session.user.email;

  // Ensure user has a cart
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!cart) {
    // Find user by email if no cart exists
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    cart = await prisma.cart.create({
      data: { userId: user.id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  if (req.method === "GET") {
    // Get cart contents
    return res.status(200).json({
      id: cart.id,
      items: cart.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        product: item.product,
      })),
    });
  }

  if (req.method === "POST") {
    // Add item to cart
    try {
      const body = addToCartSchema.parse(req.body);
      const { productId, quantity } = body;

      // Check if product exists
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      // Check if item already in cart
      const existingItem = await prisma.cartItem.findFirst({
        where: {
          cartId: cart.id,
          productId,
        },
      });

      if (existingItem) {
        // Update quantity
        await prisma.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: existingItem.quantity + quantity },
        });
      } else {
        // Add new item
        await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId,
            quantity,
          },
        });
      }

      // Fetch updated cart
      const updatedCart = await prisma.cart.findUnique({
        where: { id: cart.id },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return res.status(200).json({
        id: updatedCart.id,
        items: updatedCart.items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          product: item.product,
        })),
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ error: "Invalid request body", details: error.errors });
      }
      console.error("Error adding to cart:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  if (req.method === "DELETE") {
    // Remove item from cart
    try {
      const body = removeFromCartSchema.parse(req.body);
      const { productId } = body;

      const cartItem = await prisma.cartItem.findFirst({
        where: {
          cartId: cart.id,
          productId,
        },
      });

      if (!cartItem) {
        return res.status(404).json({ error: "Item not found in cart" });
      }

      await prisma.cartItem.delete({
        where: { id: cartItem.id },
      });

      // Fetch updated cart
      const updatedCart = await prisma.cart.findUnique({
        where: { id: cart.id },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return res.status(200).json({
        id: updatedCart.id,
        items: updatedCart.items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          product: item.product,
        })),
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ error: "Invalid request body", details: error.errors });
      }
      console.error("Error removing from cart:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
