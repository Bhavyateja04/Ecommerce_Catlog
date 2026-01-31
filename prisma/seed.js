const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seed...");

  // Create test user
  const user = await prisma.user.upsert({
    where: { email: "test.user@example.com" },
    update: {},
    create: {
      id: "user_test_001",
      name: "Test User",
      email: "test.user@example.com",
      emailVerified: new Date(),
      image:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
    },
  });

  console.log("Created test user:", user.email);

  // Create products
  const products = [
    {
      id: "prod_laptop_001",
      name: 'MacBook Pro 16"',
      description:
        "High-performance laptop with M3 chip, 16GB RAM, 512GB SSD. Perfect for developers and creative professionals.",
      price: 2499.99,
      imageUrl:
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop",
    },
    {
      id: "prod_phone_001",
      name: "iPhone 15 Pro",
      description:
        "Latest flagship smartphone with A17 Pro chip, 256GB storage, titanium design.",
      price: 1099.99,
      imageUrl:
        "https://images.unsplash.com/photo-1592286927505-c1e8fb416a80?w=400&h=300&fit=crop",
    },
    {
      id: "prod_tablet_001",
      name: "iPad Air",
      description: "10.9-inch Liquid Retina display, M1 chip, 256GB storage.",
      price: 749.99,
      imageUrl:
        "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop",
    },
    {
      id: "prod_watch_001",
      name: "Apple Watch Series 9",
      description: "GPS + Cellular, 45mm, always-on Retina display.",
      price: 499.99,
      imageUrl:
        "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400&h=300&fit=crop",
    },
    {
      id: "prod_headphones_001",
      name: "AirPods Pro (2nd gen)",
      description: "Active Noise Cancellation, Adaptive Audio, USB-C charging.",
      price: 249.99,
      imageUrl:
        "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=300&fit=crop",
    },
    {
      id: "prod_keyboard_001",
      name: "Magic Keyboard",
      description: "Wireless keyboard with Touch ID and numeric keypad.",
      price: 149.99,
      imageUrl:
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop",
    },
    {
      id: "prod_mouse_001",
      name: "Magic Mouse",
      description: "Multi-Touch surface, rechargeable battery.",
      price: 79.99,
      imageUrl:
        "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop",
    },
    {
      id: "prod_charger_001",
      name: "140W USB-C Power Adapter",
      description: "Fast charging for MacBook Pro and other USB-C devices.",
      price: 99.99,
      imageUrl:
        "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&h=300&fit=crop",
    },
    {
      id: "prod_cable_001",
      name: "USB-C to Lightning Cable",
      description: "1m cable for fast charging and data transfer.",
      price: 29.99,
      imageUrl:
        "https://images.unsplash.com/photo-1585484673449-86f3d9bc580d?w=400&h=300&fit=crop",
    },
    {
      id: "prod_case_001",
      name: "iPhone 15 Pro Leather Case",
      description: "Premium leather case with MagSafe support.",
      price: 59.99,
      imageUrl:
        "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=300&fit=crop",
    },
    {
      id: "prod_monitor_001",
      name: "Studio Display",
      description: "27-inch 5K Retina display, 600 nits brightness.",
      price: 1599.99,
      imageUrl:
        "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop",
    },
    {
      id: "prod_speaker_001",
      name: "HomePod mini",
      description: "Smart speaker with Siri and 360-degree audio.",
      price: 99.99,
      imageUrl:
        "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop",
    },
    {
      id: "prod_hub_001",
      name: "USB-C Hub 7-in-1",
      description: "USB-C hub with HDMI, USB-A, SD card reader.",
      price: 49.99,
      imageUrl:
        "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&h=300&fit=crop",
    },
    {
      id: "prod_stand_001",
      name: "Laptop Stand",
      description: "Aluminum laptop stand with ergonomic design.",
      price: 39.99,
      imageUrl:
        "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop",
    },
    {
      id: "prod_bag_001",
      name: "Laptop Backpack",
      description: "Water-resistant backpack with padded laptop compartment.",
      price: 89.99,
      imageUrl:
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop",
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {},
      create: product,
    });
  }

  console.log(`Created ${products.length} products`);
  console.log("Database seeding completed!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
