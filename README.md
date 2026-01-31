# E-Commerce Product Catalog with Next.js

A full-stack e-commerce application built with Next.js featuring Server-Side Rendering (SSR), NextAuth.js authentication, and a complete shopping cart system.

## Features

- 🚀 **Server-Side Rendering (SSR)** - Fresh data on every request for product catalog and details
- 🔐 **Authentication** - Secure OAuth authentication with NextAuth.js (GitHub provider)
- 🛒 **Shopping Cart** - Full cart management with add, remove, and quantity updates
- 🔍 **Search & Filter** - Server-side search functionality across products
- 📄 **Pagination** - Efficient product browsing with server-side pagination
- 🐳 **Docker Ready** - Fully containerized with Docker Compose
- 🗄️ **PostgreSQL Database** - Prisma ORM with automated migrations and seeding
- ✅ **Validation** - Request validation using Zod schema validation
- 🔒 **Protected Routes** - Middleware-based route protection
- 🧪 **Test Ready** - All UI elements instrumented with data-testid attributes

## Tech Stack

- **Framework**: Next.js 16 (Pages Router)
- **Authentication**: NextAuth.js v4
- **Database**: PostgreSQL 15
- **ORM**: Prisma
- **Validation**: Zod
- **Styling**: Tailwind CSS 4
- **Containerization**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- GitHub OAuth App credentials (for authentication)

### Setup GitHub OAuth App

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Click "New OAuth App"
3. Fill in:
   - Application name: `My E-Commerce App`
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy the Client ID and generate a Client Secret

### Installation & Running

1. **Clone the repository** (or navigate to the project directory)

```bash
cd my-ecommerce-app
```

2. **Create environment file**

```bash
cp .env.example .env
```

3. **Edit `.env` file** with your GitHub OAuth credentials:

```env
DATABASE_URL="postgresql://user:password@db:5432/ecommerce?schema=public"
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_generated_secret_here
GITHUB_ID=your_github_client_id
GITHUB_SECRET=your_github_client_secret
```

To generate a secure `NEXTAUTH_SECRET`, run:

```bash
openssl rand -base64 32
```

4. **Start the application** with Docker Compose:

```bash
docker-compose up
```

This single command will:

- Start PostgreSQL database
- Wait for database health check
- Build the Next.js application
- Run Prisma migrations
- Seed the database with sample products
- Start the development server

5. **Access the application**

Open your browser and navigate to: http://localhost:3000

The database will be automatically seeded with 15 sample products and a test user.

### First Time Setup

On first run, you may need to generate the Prisma client and run migrations:

```bash
# Generate Prisma client
docker-compose exec app npx prisma generate

# Run migrations
docker-compose exec app npx prisma migrate dev --name init
```

## Project Structure

```
my-ecommerce-app/
├── pages/
│   ├── index.tsx                    # Product listing page (SSR)
│   ├── cart.tsx                     # Shopping cart page (Protected)
│   ├── products/
│   │   └── [id].tsx                 # Product detail page (SSR)
│   └── api/
│       ├── auth/
│       │   └── [...nextauth].js     # NextAuth configuration
│       └── cart/
│           └── index.js             # Cart API routes
├── lib/
│   └── prisma.js                    # Prisma client singleton
├── prisma/
│   ├── schema.prisma                # Database schema
│   └── seed-data/
│       └── 01-seed.sql              # Database seed script
├── middleware.js                     # Route protection middleware
├── docker-compose.yml               # Docker services configuration
├── Dockerfile                       # Application container
├── .env.example                     # Environment variables template
└── submission.json                  # Test user credentials

```

## Database Schema

### Core Models

- **User** - User accounts (NextAuth)
- **Product** - Product catalog
- **Cart** - User shopping carts
- **CartItem** - Cart-Product join table
- **Account** - OAuth accounts (NextAuth)
- **Session** - User sessions (NextAuth)

### Seeded Data

The database is pre-populated with:

- 15 sample products (laptops, phones, accessories)
- 1 test user: `test.user@example.com`

## API Endpoints

### Authentication

- `GET /api/auth/signin` - Sign in page
- `GET /api/auth/signout` - Sign out
- `GET /api/auth/providers` - List OAuth providers

### Cart Management (Protected)

- `GET /api/cart` - Fetch user's cart
- `POST /api/cart` - Add item to cart
  ```json
  { "productId": "string", "quantity": number }
  ```
- `DELETE /api/cart` - Remove item from cart
  ```json
  { "productId": "string" }
  ```

## Pages

### Product Listing (`/`)

- Server-side rendered product catalog
- Search functionality: `/?q=laptop`
- Pagination: `/?page=2`
- Combine: `/?q=phone&page=1`

### Product Detail (`/products/[id]`)

- Server-side rendered product details
- Add to cart functionality
- Returns 404 for invalid product IDs

### Shopping Cart (`/cart`)

- Protected route (requires authentication)
- View cart items
- Update quantities
- Remove items
- Order summary with total

## Authentication Flow

1. User clicks "Sign In"
2. Redirected to GitHub OAuth
3. After approval, redirected back to the app
4. Session created in database
5. User can access protected routes and cart

## Testing

All interactive elements have `data-testid` attributes for automated testing:

### Product Listing

- `search-input` - Search input field
- `search-button` - Search submit button
- `product-card-{productId}` - Product card container
- `add-to-cart-button-{productId}` - Add to cart button
- `pagination-next` - Next page button
- `pagination-prev` - Previous page button

### Product Detail

- `product-name` - Product name display
- `product-price` - Product price display
- `product-description` - Product description
- `add-to-cart-button` - Add to cart button

### Cart

- `cart-item-{productId}` - Cart item container
- `remove-item-button-{productId}` - Remove button
- `quantity-input-{productId}` - Quantity input
- `cart-total` - Total price display

### Authentication

- `signin-button` - Sign in button
- `signout-button` - Sign out button

## Development

### Running Prisma Studio

To view and edit database data:

```bash
docker-compose exec app npx prisma studio
```

Access at: http://localhost:5555

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f db
```

### Rebuild Application

```bash
docker-compose down
docker-compose up --build
```

### Access Container Shell

```bash
docker-compose exec app sh
```

## Troubleshooting

### Database Connection Issues

If you see database connection errors:

```bash
# Restart services
docker-compose down
docker-compose up
```

### Prisma Client Not Generated

```bash
docker-compose exec app npx prisma generate
```

### Authentication Not Working

1. Verify GitHub OAuth credentials in `.env`
2. Ensure callback URL is `http://localhost:3000/api/auth/callback/github`
3. Check `NEXTAUTH_SECRET` is set
4. Clear browser cookies and try again

### Port Already in Use

If port 3000 or 5432 is already in use:

```bash
# Stop conflicting services or change ports in docker-compose.yml
# For example, change "3000:3000" to "3001:3000"
```

## Production Deployment

For production deployment:

1. Change `NEXTAUTH_SECRET` to a strong random value
2. Update `NEXTAUTH_URL` to your production domain
3. Use production-grade PostgreSQL (not Docker)
4. Set up proper GitHub OAuth app with production callback URL
5. Build for production:

```bash
npm run build
npm start
```

## Environment Variables

| Variable          | Description                  | Required |
| ----------------- | ---------------------------- | -------- |
| `DATABASE_URL`    | PostgreSQL connection string | Yes      |
| `NEXTAUTH_URL`    | Application URL              | Yes      |
| `NEXTAUTH_SECRET` | Secret for signing tokens    | Yes      |
| `GITHUB_ID`       | GitHub OAuth Client ID       | Yes      |
| `GITHUB_SECRET`   | GitHub OAuth Client Secret   | Yes      |

## License

MIT

## Support

For issues or questions, please create an issue in the repository.
