# Stock Management System

A comprehensive inventory management solution built with Next.js, TypeScript, Prisma, and PostgreSQL.

## Features

- **Inventory Management**: Track products, stock levels, and categories
- **Customer Management**: Manage customer database and relationships
- **Supplier Management**: Track vendor information and ratings
- **Sales Orders**: Create and manage customer orders with automatic stock updates
- **Purchase Orders**: Manage supplier orders and inventory replenishment
- **Warehouse Operations**: Track storage locations and movements
- **Reports & Analytics**: View detailed insights and trends

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **UI**: Tailwind CSS, Radix UI components
- **Validation**: Zod

## Prerequisites

- Node.js 18+ and npm/pnpm
- PostgreSQL database (local or cloud)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
# or
pnpm install
```

### 2. Set Up Database

1. Create a PostgreSQL database (locally or using a service like Supabase, Neon, etc.)

2. Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/stock_management?schema=public"
```

Replace the connection string with your actual database credentials.

### 3. Initialize Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (for development)
npm run db:push

# Or run migrations (for production)
npm run db:migrate
```

### 4. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Database Schema

The application uses the following main entities:

- **Product**: Inventory items with SKU, stock levels, pricing
- **Customer**: Customer information and order statistics
- **Supplier**: Vendor information and ratings
- **SalesOrder**: Customer orders with line items
- **PurchaseOrder**: Supplier orders with line items

## API Routes

All API routes are located in the `app/api` directory:

- `/api/products` - Product CRUD operations
- `/api/customers` - Customer CRUD operations
- `/api/suppliers` - Supplier CRUD operations
- `/api/sales-orders` - Sales order management
- `/api/purchase-orders` - Purchase order management

## Development

### Database Management

```bash
# Open Prisma Studio (database GUI)
npm run db:studio

# Create a new migration
npm run db:migrate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Build for Production

```bash
npm run build
npm start
```

## Environment Variables

Required environment variables:

- `DATABASE_URL`: PostgreSQL connection string

Optional:

- `NEXT_PUBLIC_APP_URL`: Application URL (default: http://localhost:3000)

## Features in Detail

### Inventory Management
- Add, edit, and delete products
- Track stock levels with automatic status updates (In Stock, Low Stock, Out of Stock)
- Search and filter products
- Export inventory data

### Sales Orders
- Create orders with multiple line items
- Automatic stock deduction on order creation
- Update order status (Pending, Processing, Shipped, Delivered, Cancelled)
- Track customer order history and spending

### Purchase Orders
- Create purchase orders from suppliers
- Automatic stock replenishment when order status changes to "Received"
- Track order status (Draft, Ordered, Received, Cancelled)

### Customer & Supplier Management
- Full CRUD operations for customers and suppliers
- Track customer order statistics
- Supplier rating system

## Troubleshooting

### Database Connection Issues

1. Verify your `DATABASE_URL` is correct
2. Ensure PostgreSQL is running
3. Check database credentials and permissions

### Prisma Client Issues

If you encounter Prisma Client errors:

```bash
npm run db:generate
```

### Migration Issues

If migrations fail:

```bash
# Reset and reapply migrations
npx prisma migrate reset
npm run db:migrate
```

## License

This project is private and proprietary.



