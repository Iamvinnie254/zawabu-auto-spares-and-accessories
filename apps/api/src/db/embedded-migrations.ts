export const embeddedMigrations = [
  `
    CREATE TABLE "enquiries" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "name" text NOT NULL,
      "phone" text NOT NULL,
      "email" text,
      "subject" text NOT NULL,
      "message" text NOT NULL,
      "status" text DEFAULT 'New' NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL
    );
    CREATE TABLE "order_items" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "order_id" uuid NOT NULL,
      "product_id" uuid NOT NULL,
      "name" text NOT NULL,
      "sku" text NOT NULL,
      "qty" integer NOT NULL,
      "unit_price" integer NOT NULL,
      "line_total" integer NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL
    );
    CREATE TABLE "orders" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "order_number" text NOT NULL,
      "customer" text NOT NULL,
      "phone" text NOT NULL,
      "email" text,
      "location" text NOT NULL,
      "delivery" text NOT NULL,
      "payment" text NOT NULL,
      "payment_status" text DEFAULT 'Unpaid' NOT NULL,
      "status" text DEFAULT 'Pending' NOT NULL,
      "subtotal" integer NOT NULL,
      "delivery_fee" integer NOT NULL,
      "total" integer NOT NULL,
      "notes" text,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
      CONSTRAINT "orders_order_number_unique" UNIQUE("order_number")
    );
    CREATE TABLE "products" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "sku" text NOT NULL,
      "name" text NOT NULL,
      "category" text NOT NULL,
      "vehicle" text NOT NULL,
      "make" text,
      "model" text,
      "year_from" integer,
      "year_to" integer,
      "engine" text,
      "part_number" text,
      "brand" text,
      "condition" text DEFAULT 'Aftermarket' NOT NULL,
      "price" integer NOT NULL,
      "old_price" integer,
      "stock" integer DEFAULT 0 NOT NULL,
      "low_stock_threshold" integer DEFAULT 5 NOT NULL,
      "description" text,
      "img" text,
      "is_active" boolean DEFAULT true NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
      CONSTRAINT "products_sku_unique" UNIQUE("sku")
    );
    CREATE TABLE "stock_movements" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "product_id" uuid NOT NULL,
      "order_id" uuid,
      "delta" integer NOT NULL,
      "reason" text NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    );
    CREATE TABLE "users" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "name" text NOT NULL,
      "email" text NOT NULL,
      "password_hash" text NOT NULL,
      "role" text DEFAULT 'SALES_PERSON' NOT NULL,
      "is_active" boolean DEFAULT true NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
      CONSTRAINT "users_email_unique" UNIQUE("email")
    );
    ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE restrict ON UPDATE no action;
    ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
    CREATE INDEX "order_items_order_id_idx" ON "order_items" USING btree ("order_id");
    CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");
    CREATE INDEX "orders_phone_idx" ON "orders" USING btree ("phone");
    CREATE INDEX "products_category_idx" ON "products" USING btree ("category");
    CREATE INDEX "products_vehicle_idx" ON "products" USING btree ("vehicle");
    CREATE INDEX "products_make_idx" ON "products" USING btree ("make");
    CREATE INDEX "products_part_number_idx" ON "products" USING btree ("part_number");
    CREATE INDEX "stock_movements_product_id_idx" ON "stock_movements" USING btree ("product_id");
  `,
  `
    CREATE SEQUENCE "public"."order_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1043 CACHE 1;
    ALTER TABLE "orders" ALTER COLUMN "order_number" SET DEFAULT 'ZW-' || nextval('order_number_seq')::text;
  `,
  `
    ALTER TABLE "orders" ADD COLUMN "payment_reference" text;
    ALTER TABLE "orders" ADD CONSTRAINT "orders_payment_reference_unique" UNIQUE("payment_reference");
  `,
];
