-- Bestie: run once in Supabase → SQL Editor (new project). Creates tables, locks them down, adds the image bucket and categories.
-- Then run 'npm run db:seed' locally to create the admin login.
begin;
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('CUSTOMER', 'ADMIN');
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED');
CREATE TYPE "PaymentMethod" AS ENUM ('ONLINE', 'COD');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED');

-- CreateTable
CREATE TABLE "bestie_users" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "passwordHash" TEXT,
    "role" "Role" NOT NULL DEFAULT 'CUSTOMER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "bestie_users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bestie_addresses" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "label" TEXT,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "line1" TEXT NOT NULL,
    "line2" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "bestie_addresses_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bestie_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "bestie_categories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bestie_products" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "specifications" TEXT,
    "price" INTEGER NOT NULL,
    "compareAtPrice" INTEGER,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "images" TEXT[],
    "sizes" TEXT[],
    "colors" TEXT[],
    "fabric" TEXT,
    "categoryId" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "isNew" BOOLEAN NOT NULL DEFAULT true,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "bestie_products_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bestie_orders" (
    "id" TEXT NOT NULL,
    "orderNumber" SERIAL NOT NULL,
    "userId" TEXT,
    "customerName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "line1" TEXT NOT NULL,
    "line2" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "subtotal" INTEGER NOT NULL,
    "discount" INTEGER NOT NULL DEFAULT 0,
    "shipping" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL,
    "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'ONLINE',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "razorpayOrderId" TEXT,
    "razorpayPaymentId" TEXT,
    "trackingNumber" TEXT,
    "courier" TEXT,
    "notes" TEXT,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "bestie_orders_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bestie_order_items" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT,
    "name" TEXT NOT NULL,
    "image" TEXT,
    "size" TEXT,
    "color" TEXT,
    "price" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    CONSTRAINT "bestie_order_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bestie_messages" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "message" TEXT NOT NULL,
    "handled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "bestie_messages_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bestie_subscribers" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "bestie_subscribers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bestie_settings" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    CONSTRAINT "bestie_settings_pkey" PRIMARY KEY ("key")
);

-- Indexes
CREATE UNIQUE INDEX "bestie_users_email_key" ON "bestie_users"("email");
CREATE INDEX "bestie_addresses_userId_idx" ON "bestie_addresses"("userId");
CREATE UNIQUE INDEX "bestie_categories_slug_key" ON "bestie_categories"("slug");
CREATE UNIQUE INDEX "bestie_products_slug_key" ON "bestie_products"("slug");
CREATE INDEX "bestie_products_categoryId_idx" ON "bestie_products"("categoryId");
CREATE INDEX "bestie_products_active_featured_idx" ON "bestie_products"("active", "featured");
CREATE UNIQUE INDEX "bestie_orders_orderNumber_key" ON "bestie_orders"("orderNumber");
CREATE UNIQUE INDEX "bestie_orders_razorpayOrderId_key" ON "bestie_orders"("razorpayOrderId");
CREATE INDEX "bestie_orders_userId_idx" ON "bestie_orders"("userId");
CREATE INDEX "bestie_orders_status_idx" ON "bestie_orders"("status");
CREATE INDEX "bestie_orders_createdAt_idx" ON "bestie_orders"("createdAt");
CREATE INDEX "bestie_order_items_orderId_idx" ON "bestie_order_items"("orderId");
CREATE UNIQUE INDEX "bestie_subscribers_email_key" ON "bestie_subscribers"("email");

-- Foreign keys
ALTER TABLE "bestie_addresses" ADD CONSTRAINT "bestie_addresses_userId_fkey" FOREIGN KEY ("userId") REFERENCES "bestie_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bestie_products" ADD CONSTRAINT "bestie_products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "bestie_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "bestie_orders" ADD CONSTRAINT "bestie_orders_userId_fkey" FOREIGN KEY ("userId") REFERENCES "bestie_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "bestie_order_items" ADD CONSTRAINT "bestie_order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "bestie_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bestie_order_items" ADD CONSTRAINT "bestie_order_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "bestie_products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Start order numbers at 1001
ALTER SEQUENCE "bestie_orders_orderNumber_seq" RESTART WITH 1001;

-- Record migration so `prisma migrate deploy` on Railway skips it
CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id" VARCHAR(36) PRIMARY KEY NOT NULL,
    "checksum" VARCHAR(64) NOT NULL,
    "finished_at" TIMESTAMPTZ,
    "migration_name" VARCHAR(255) NOT NULL,
    "logs" TEXT,
    "rolled_back_at" TIMESTAMPTZ,
    "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count" INTEGER NOT NULL DEFAULT 0
);
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, applied_steps_count)
VALUES (gen_random_uuid()::text, '1b8052b9528fdbbacac6378e0e592bddbc6b9304c2fe7953e2a1fd14f82d85e1', now(), '0001_init', 1);

-- Security: block Supabase public API access to app tables (the app connects as owner and is unaffected)
DO $$ DECLARE t text; BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND (tablename LIKE 'bestie_%' OR tablename = '_prisma_migrations')
  LOOP EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t); END LOOP;
END $$;

-- Public image bucket for product photos (uploads happen server-side with the service role key)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('products', 'products', true, 8388608, ARRAY['image/jpeg','image/png','image/webp','image/avif'])
ON CONFLICT (id) DO UPDATE SET public = true;

-- Starter categories (edit anytime in Admin → Categories)
INSERT INTO "bestie_categories" (id, name, slug, description, "sortOrder") VALUES
  ('cat_kurtis', 'Kurtis', 'kurtis', 'Everyday & festive kurtis', 0),
  ('cat_kurti_sets', 'Kurti Sets', 'kurti-sets', 'Kurti, pant & dupatta sets', 1),
  ('cat_coords', 'Co-ord Sets', 'co-ord-sets', 'Matching sets for easy style', 2),
  ('cat_tops', 'Tops & Tunics', 'tops-tunics', 'Casual and office-ready tops', 3),
  ('cat_gowns', 'Gowns', 'gowns', 'Anarkalis and flowy gowns', 4),
  ('cat_bottoms', 'Bottoms & Dupattas', 'bottoms-dupattas', 'Pants, palazzos and dupattas', 5)
ON CONFLICT (slug) DO NOTHING;
commit;
