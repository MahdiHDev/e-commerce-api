var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/app.ts
import { toNodeHandler } from "better-auth/node";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import path3 from "path";
import qs from "qs";

// src/app/middleware/globalErrorHandler.ts
import status4 from "http-status";
import z from "zod";

// src/generated/client.ts
import * as path from "path";
import { fileURLToPath } from "url";

// src/generated/internal/class.ts
import * as runtime from "@prisma/client/runtime/client";
var config = {
  "previewFeatures": [],
  "clientVersion": "7.8.0",
  "engineVersion": "3c6e192761c0362d496ed980de936e2f3cebcd3a",
  "activeProvider": "postgresql",
  "inlineSchema": '// This is your Prisma schema file,\n// learn more about it in the docs: https://pris.ly/d/prisma-schema\n\n// Looking for ways to speed up your queries, or scale easily with your serverless or edge functions?\n// Try Prisma Accelerate: https://pris.ly/cli/accelerate-init\n\ngenerator client {\n  provider = "prisma-client"\n  // output   = "../generated/prisma"\n  output   = "../src/generated"\n  // moduleFormat = "cjs"\n}\n\ndatasource db {\n  provider = "postgresql"\n}\n\n// Enums \nenum UserRole {\n  ADMIN\n  USER\n  MODERATOR\n}\n\nenum UserStatus {\n  ACTIVE\n  INACTIVE\n  BANNED\n}\n\nenum ProductStatus {\n  DRAFT\n  ACTIVE\n  ARCHIVED\n}\n\nenum OrderStatus {\n  PENDING\n  CONFIRMED\n  PROCESSING\n  SHIPPED\n  DELIVERED\n  CANCELLED\n  REFUNDED\n}\n\nenum PaymentMethod {\n  CASH_ON_DELIVERY\n  CARD\n  MOBILE_BANKING\n  BANK_TRANSFER\n}\n\nenum PaymentStatus {\n  PENDING\n  PROCESSING\n  PAID\n  FAILED\n  REFUNDED\n  CANCELLED\n}\n\nenum DiscountType {\n  PERCENTAGE\n  FIXED\n}\n\n// Tables\n\nmodel User {\n  id                 String     @id\n  name               String\n  email              String\n  emailVerified      Boolean    @default(false)\n  image              String?\n  role               UserRole   @default(USER)\n  status             UserStatus @default(ACTIVE)\n  needPasswordChange Boolean    @default(false)\n  isDeleted          Boolean    @default(false)\n  sessions           Session[]\n  accounts           Account[]\n  address            Address?\n  cart               Cart?\n  orders             Order[]\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@unique([email])\n  @@map("user")\n}\n\nmodel Session {\n  id        String   @id\n  expiresAt DateTime\n  token     String\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n  ipAddress String?\n  userAgent String?\n  userId    String\n  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@unique([token])\n  @@index([userId])\n  @@map("session")\n}\n\nmodel Account {\n  id                    String    @id\n  accountId             String\n  providerId            String\n  userId                String\n  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)\n  accessToken           String?\n  refreshToken          String?\n  idToken               String?\n  accessTokenExpiresAt  DateTime?\n  refreshTokenExpiresAt DateTime?\n  scope                 String?\n  password              String?\n  createdAt             DateTime  @default(now())\n  updatedAt             DateTime  @updatedAt\n\n  @@index([userId])\n  @@map("account")\n}\n\nmodel Verification {\n  id         String   @id\n  identifier String\n  value      String\n  expiresAt  DateTime\n  createdAt  DateTime @default(now())\n  updatedAt  DateTime @updatedAt\n\n  @@index([identifier])\n  @@map("verification")\n}\n\nmodel Address {\n  id        String    @id @default(uuid())\n  userId    String    @unique\n  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)\n  fullName  String\n  phone     String\n  address1  String\n  address2  String?\n  city      String\n  upozila   String\n  district  String\n  country   String    @default("Bangladesh")\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n}\n\nmodel Category {\n  id   String @id @default(uuid())\n  name String\n  slug String @unique\n\n  parentId String?\n  parent   Category?  @relation("CategoryChildren", fields: [parentId], references: [id])\n  children Category[] @relation("CategoryChildren")\n\n  imageUrl         String?\n  imageUrlPublicId String?\n  imageUrlName     String?\n  imageUrlType     String?\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  products           Product[]\n  featuredCategories featuredCategory[]\n\n  @@index([parentId])\n}\n\nmodel Product {\n  id          String  @id @default(uuid())\n  name        String\n  slug        String  @unique\n  description String?\n\n  categoryId String\n  category   Category @relation(fields: [categoryId], references: [id])\n\n  brandId String?\n  brand   Brand?  @relation(fields: [brandId], references: [id])\n\n  status         ProductStatus @default(DRAFT)\n  imageAttribute String? // set automatically by createProduct\n\n  variants    ProductVariant[]\n  hasVariants Boolean          @default(false) //remove it after resetting db -- this one replaced by noVariants\n  noVariants  Boolean          @default(false)\n\n  images      ProductImage[]\n  collections ProductCollection[]\n\n  isDeleted Boolean @default(false)\n\n  createdAt      DateTime        @default(now())\n  updatedAt      DateTime        @updatedAt\n  deletedAt      DateTime?\n  productOptions ProductOption[]\n\n  @@index([categoryId])\n  @@index([brandId])\n  @@index([status, isDeleted])\n}\n\nmodel ProductVariant {\n  id String @id @default(uuid())\n\n  productId String\n  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)\n\n  sku String\n\n  price          Decimal  @db.Decimal(10, 2)\n  compareAtPrice Decimal? @db.Decimal(10, 2)\n\n  stockQuantity Int @default(0)\n\n  attributes Json @default("{}")\n  position   Int  @default(0)\n\n  cartItems    CartItem[]\n  orderItems   OrderItem[]\n  optionValues VariantOptionValue[]\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@unique([productId, sku])\n  @@index([productId])\n}\n\nmodel ProductOption {\n  id        String        @id @default(uuid())\n  name      String\n  productId String\n  product   Product       @relation(fields: [productId], references: [id])\n  values    OptionValue[]\n\n  @@unique([productId, name])\n}\n\nmodel OptionValue {\n  id       String @id @default(cuid())\n  optionId String\n  value    String\n\n  option   ProductOption        @relation(fields: [optionId], references: [id])\n  variants VariantOptionValue[]\n  images   ProductImage[]\n\n  @@unique([optionId, value])\n}\n\nmodel VariantOptionValue {\n  variantId     String\n  optionValueId String\n\n  variant     ProductVariant @relation(fields: [variantId], references: [id])\n  optionValue OptionValue    @relation(fields: [optionValueId], references: [id])\n\n  @@id([variantId, optionValueId])\n}\n\nmodel ProductImage {\n  id String @id @default(uuid())\n\n  productId     String\n  product       Product      @relation(fields: [productId], references: [id], onDelete: Cascade)\n  optionValueId String?\n  optionValue   OptionValue? @relation(fields: [optionValueId], references: [id])\n\n  url      String\n  urlName  String\n  publicId String\n  type     String\n\n  position   Int     @default(0)\n  groupValue String?\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@index([productId])\n}\n\nmodel Brand {\n  id          String  @id @default(uuid())\n  name        String\n  slug        String  @unique\n  description String?\n\n  logoUrl         String?\n  logoUrlPublicId String?\n  logoUrlName     String?\n  logoUrlType     String?\n\n  products Product[]\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n}\n\nmodel Cart {\n  id String @id @default(uuid())\n\n  userId String @unique\n  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  items CartItem[]\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n}\n\nmodel CartItem {\n  id String @id @default(uuid())\n\n  cartId String\n  cart   Cart   @relation(fields: [cartId], references: [id], onDelete: Cascade)\n\n  variantId String\n  variant   ProductVariant @relation(fields: [variantId], references: [id])\n\n  quantity Int @default(1)\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@unique([cartId, variantId])\n  @@index([variantId])\n}\n\nmodel Order {\n  id String @id @default(uuid())\n\n  orderNumber String @unique\n\n  userId String\n  user   User   @relation(fields: [userId], references: [id])\n\n  couponId    String?\n  couponUsage CouponUsage?\n\n  status OrderStatus @default(PENDING)\n\n  subtotal      Decimal @db.Decimal(10, 2)\n  discountTotal Decimal @default(0) @db.Decimal(10, 2)\n  shippingFee   Decimal @default(0) @db.Decimal(10, 2)\n  tax           Decimal @default(0) @db.Decimal(10, 2)\n  grandTotal    Decimal @db.Decimal(10, 2)\n\n  // Shipping address snapshot\n  shippingName       String\n  shippingPhone      String\n  shippingAddress    String\n  shippingCity       String\n  shippingPostalCode String?\n  shippingCountry    String  @default("Bangladesh")\n\n  items    OrderItem[]\n  payments Payment[]\n  coupon   Coupon?     @relation(fields: [couponId], references: [id])\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@index([userId])\n  @@index([status])\n}\n\nmodel ShippingSettings {\n  id String @id @default(uuid())\n\n  insideDhakaFee  Decimal @db.Decimal(10, 2)\n  outsideDhakaFee Decimal @db.Decimal(10, 2)\n\n  isActive Boolean @default(true)\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n}\n\nmodel OrderItem {\n  id String @id @default(uuid())\n\n  orderId String\n  order   Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)\n\n  variantId String\n  variant   ProductVariant @relation(fields: [variantId], references: [id])\n\n  productName String\n  sku         String\n\n  unitPrice Decimal @db.Decimal(10, 2)\n  quantity  Int\n\n  totalPrice Decimal @db.Decimal(10, 2)\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@index([orderId])\n  @@index([variantId])\n}\n\nmodel Payment {\n  id String @id @default(uuid())\n\n  orderId String\n  order   Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)\n\n  method   PaymentMethod\n  provider String?\n\n  transactionId String? @unique\n\n  amount Decimal @db.Decimal(10, 2)\n\n  status PaymentStatus @default(PENDING)\n\n  paidAt DateTime?\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  @@index([orderId])\n  @@index([status])\n}\n\nmodel Coupon {\n  id                String       @id @default(uuid())\n  code              String       @unique\n  description       String?\n  discountType      DiscountType\n  discountValue     Decimal      @db.Decimal(10, 2)\n  minOrderAmount    Decimal?     @db.Decimal(10, 2)\n  maxDiscountAmount Decimal?     @db.Decimal(10, 2)\n\n  usageLimit   Int?\n  usagePerUser Int?\n  usedCount    Int  @default(0)\n\n  startsAt  DateTime\n  expiresAt DateTime\n  isActive  Boolean  @default(true)\n\n  isDeleted Boolean   @default(false)\n  deletedAt DateTime?\n\n  usages CouponUsage[]\n  orders Order[]\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  @@index([code])\n  @@index([isActive, startsAt, expiresAt])\n}\n\nmodel CouponUsage {\n  id       String @id @default(uuid())\n  couponId String\n  userId   String\n  orderId  String @unique\n\n  coupon Coupon @relation(fields: [couponId], references: [id])\n  order  Order  @relation(fields: [orderId], references: [id])\n\n  createdAt DateTime @default(now())\n\n  @@index([couponId, userId])\n}\n\nmodel Collection {\n  id          String  @id @default(uuid())\n  name        String\n  slug        String  @unique\n  description String?\n  imageUrl    String?\n  isActive    Boolean @default(true)\n\n  products ProductCollection[]\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n}\n\nmodel ProductCollection {\n  productId    String\n  collectionId String\n\n  product    Product    @relation(fields: [productId], references: [id], onDelete: Cascade)\n  collection Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)\n\n  createdAt DateTime @default(now())\n\n  @@id([productId, collectionId])\n  @@index([collectionId])\n}\n\nmodel BannerImage {\n  id String @id @default(uuid())\n\n  url      String\n  urlName  String\n  publicId String\n  type     String\n\n  position   Int     @default(0)\n  groupValue String?\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n}\n\nmodel featuredCategory {\n  id String @id @default(uuid())\n\n  categoryId String\n  category   Category @relation(fields: [categoryId], references: [id])\n\n  position Int @default(0)\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n}\n',
  "runtimeDataModel": {
    "models": {},
    "enums": {},
    "types": {}
  },
  "parameterizationSchema": {
    "strings": [],
    "graph": ""
  }
};
config.runtimeDataModel = JSON.parse('{"models":{"User":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"emailVerified","kind":"scalar","type":"Boolean"},{"name":"image","kind":"scalar","type":"String"},{"name":"role","kind":"enum","type":"UserRole"},{"name":"status","kind":"enum","type":"UserStatus"},{"name":"needPasswordChange","kind":"scalar","type":"Boolean"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"sessions","kind":"object","type":"Session","relationName":"SessionToUser"},{"name":"accounts","kind":"object","type":"Account","relationName":"AccountToUser"},{"name":"address","kind":"object","type":"Address","relationName":"AddressToUser"},{"name":"cart","kind":"object","type":"Cart","relationName":"CartToUser"},{"name":"orders","kind":"object","type":"Order","relationName":"OrderToUser"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":"user"},"Session":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"token","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"ipAddress","kind":"scalar","type":"String"},{"name":"userAgent","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"SessionToUser"}],"dbName":"session"},"Account":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"accountId","kind":"scalar","type":"String"},{"name":"providerId","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"AccountToUser"},{"name":"accessToken","kind":"scalar","type":"String"},{"name":"refreshToken","kind":"scalar","type":"String"},{"name":"idToken","kind":"scalar","type":"String"},{"name":"accessTokenExpiresAt","kind":"scalar","type":"DateTime"},{"name":"refreshTokenExpiresAt","kind":"scalar","type":"DateTime"},{"name":"scope","kind":"scalar","type":"String"},{"name":"password","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":"account"},"Verification":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"identifier","kind":"scalar","type":"String"},{"name":"value","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":"verification"},"Address":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"AddressToUser"},{"name":"fullName","kind":"scalar","type":"String"},{"name":"phone","kind":"scalar","type":"String"},{"name":"address1","kind":"scalar","type":"String"},{"name":"address2","kind":"scalar","type":"String"},{"name":"city","kind":"scalar","type":"String"},{"name":"upozila","kind":"scalar","type":"String"},{"name":"district","kind":"scalar","type":"String"},{"name":"country","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Category":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"parentId","kind":"scalar","type":"String"},{"name":"parent","kind":"object","type":"Category","relationName":"CategoryChildren"},{"name":"children","kind":"object","type":"Category","relationName":"CategoryChildren"},{"name":"imageUrl","kind":"scalar","type":"String"},{"name":"imageUrlPublicId","kind":"scalar","type":"String"},{"name":"imageUrlName","kind":"scalar","type":"String"},{"name":"imageUrlType","kind":"scalar","type":"String"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"products","kind":"object","type":"Product","relationName":"CategoryToProduct"},{"name":"featuredCategories","kind":"object","type":"featuredCategory","relationName":"CategoryTofeaturedCategory"}],"dbName":null},"Product":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"categoryId","kind":"scalar","type":"String"},{"name":"category","kind":"object","type":"Category","relationName":"CategoryToProduct"},{"name":"brandId","kind":"scalar","type":"String"},{"name":"brand","kind":"object","type":"Brand","relationName":"BrandToProduct"},{"name":"status","kind":"enum","type":"ProductStatus"},{"name":"imageAttribute","kind":"scalar","type":"String"},{"name":"variants","kind":"object","type":"ProductVariant","relationName":"ProductToProductVariant"},{"name":"hasVariants","kind":"scalar","type":"Boolean"},{"name":"noVariants","kind":"scalar","type":"Boolean"},{"name":"images","kind":"object","type":"ProductImage","relationName":"ProductToProductImage"},{"name":"collections","kind":"object","type":"ProductCollection","relationName":"ProductToProductCollection"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"productOptions","kind":"object","type":"ProductOption","relationName":"ProductToProductOption"}],"dbName":null},"ProductVariant":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"productId","kind":"scalar","type":"String"},{"name":"product","kind":"object","type":"Product","relationName":"ProductToProductVariant"},{"name":"sku","kind":"scalar","type":"String"},{"name":"price","kind":"scalar","type":"Decimal"},{"name":"compareAtPrice","kind":"scalar","type":"Decimal"},{"name":"stockQuantity","kind":"scalar","type":"Int"},{"name":"attributes","kind":"scalar","type":"Json"},{"name":"position","kind":"scalar","type":"Int"},{"name":"cartItems","kind":"object","type":"CartItem","relationName":"CartItemToProductVariant"},{"name":"orderItems","kind":"object","type":"OrderItem","relationName":"OrderItemToProductVariant"},{"name":"optionValues","kind":"object","type":"VariantOptionValue","relationName":"ProductVariantToVariantOptionValue"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"ProductOption":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"productId","kind":"scalar","type":"String"},{"name":"product","kind":"object","type":"Product","relationName":"ProductToProductOption"},{"name":"values","kind":"object","type":"OptionValue","relationName":"OptionValueToProductOption"}],"dbName":null},"OptionValue":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"optionId","kind":"scalar","type":"String"},{"name":"value","kind":"scalar","type":"String"},{"name":"option","kind":"object","type":"ProductOption","relationName":"OptionValueToProductOption"},{"name":"variants","kind":"object","type":"VariantOptionValue","relationName":"OptionValueToVariantOptionValue"},{"name":"images","kind":"object","type":"ProductImage","relationName":"OptionValueToProductImage"}],"dbName":null},"VariantOptionValue":{"fields":[{"name":"variantId","kind":"scalar","type":"String"},{"name":"optionValueId","kind":"scalar","type":"String"},{"name":"variant","kind":"object","type":"ProductVariant","relationName":"ProductVariantToVariantOptionValue"},{"name":"optionValue","kind":"object","type":"OptionValue","relationName":"OptionValueToVariantOptionValue"}],"dbName":null},"ProductImage":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"productId","kind":"scalar","type":"String"},{"name":"product","kind":"object","type":"Product","relationName":"ProductToProductImage"},{"name":"optionValueId","kind":"scalar","type":"String"},{"name":"optionValue","kind":"object","type":"OptionValue","relationName":"OptionValueToProductImage"},{"name":"url","kind":"scalar","type":"String"},{"name":"urlName","kind":"scalar","type":"String"},{"name":"publicId","kind":"scalar","type":"String"},{"name":"type","kind":"scalar","type":"String"},{"name":"position","kind":"scalar","type":"Int"},{"name":"groupValue","kind":"scalar","type":"String"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Brand":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"logoUrl","kind":"scalar","type":"String"},{"name":"logoUrlPublicId","kind":"scalar","type":"String"},{"name":"logoUrlName","kind":"scalar","type":"String"},{"name":"logoUrlType","kind":"scalar","type":"String"},{"name":"products","kind":"object","type":"Product","relationName":"BrandToProduct"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Cart":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"CartToUser"},{"name":"items","kind":"object","type":"CartItem","relationName":"CartToCartItem"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"CartItem":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"cartId","kind":"scalar","type":"String"},{"name":"cart","kind":"object","type":"Cart","relationName":"CartToCartItem"},{"name":"variantId","kind":"scalar","type":"String"},{"name":"variant","kind":"object","type":"ProductVariant","relationName":"CartItemToProductVariant"},{"name":"quantity","kind":"scalar","type":"Int"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Order":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"orderNumber","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"OrderToUser"},{"name":"couponId","kind":"scalar","type":"String"},{"name":"couponUsage","kind":"object","type":"CouponUsage","relationName":"CouponUsageToOrder"},{"name":"status","kind":"enum","type":"OrderStatus"},{"name":"subtotal","kind":"scalar","type":"Decimal"},{"name":"discountTotal","kind":"scalar","type":"Decimal"},{"name":"shippingFee","kind":"scalar","type":"Decimal"},{"name":"tax","kind":"scalar","type":"Decimal"},{"name":"grandTotal","kind":"scalar","type":"Decimal"},{"name":"shippingName","kind":"scalar","type":"String"},{"name":"shippingPhone","kind":"scalar","type":"String"},{"name":"shippingAddress","kind":"scalar","type":"String"},{"name":"shippingCity","kind":"scalar","type":"String"},{"name":"shippingPostalCode","kind":"scalar","type":"String"},{"name":"shippingCountry","kind":"scalar","type":"String"},{"name":"items","kind":"object","type":"OrderItem","relationName":"OrderToOrderItem"},{"name":"payments","kind":"object","type":"Payment","relationName":"OrderToPayment"},{"name":"coupon","kind":"object","type":"Coupon","relationName":"CouponToOrder"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"ShippingSettings":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"insideDhakaFee","kind":"scalar","type":"Decimal"},{"name":"outsideDhakaFee","kind":"scalar","type":"Decimal"},{"name":"isActive","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"OrderItem":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"orderId","kind":"scalar","type":"String"},{"name":"order","kind":"object","type":"Order","relationName":"OrderToOrderItem"},{"name":"variantId","kind":"scalar","type":"String"},{"name":"variant","kind":"object","type":"ProductVariant","relationName":"OrderItemToProductVariant"},{"name":"productName","kind":"scalar","type":"String"},{"name":"sku","kind":"scalar","type":"String"},{"name":"unitPrice","kind":"scalar","type":"Decimal"},{"name":"quantity","kind":"scalar","type":"Int"},{"name":"totalPrice","kind":"scalar","type":"Decimal"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Payment":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"orderId","kind":"scalar","type":"String"},{"name":"order","kind":"object","type":"Order","relationName":"OrderToPayment"},{"name":"method","kind":"enum","type":"PaymentMethod"},{"name":"provider","kind":"scalar","type":"String"},{"name":"transactionId","kind":"scalar","type":"String"},{"name":"amount","kind":"scalar","type":"Decimal"},{"name":"status","kind":"enum","type":"PaymentStatus"},{"name":"paidAt","kind":"scalar","type":"DateTime"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Coupon":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"code","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"discountType","kind":"enum","type":"DiscountType"},{"name":"discountValue","kind":"scalar","type":"Decimal"},{"name":"minOrderAmount","kind":"scalar","type":"Decimal"},{"name":"maxDiscountAmount","kind":"scalar","type":"Decimal"},{"name":"usageLimit","kind":"scalar","type":"Int"},{"name":"usagePerUser","kind":"scalar","type":"Int"},{"name":"usedCount","kind":"scalar","type":"Int"},{"name":"startsAt","kind":"scalar","type":"DateTime"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"isActive","kind":"scalar","type":"Boolean"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"usages","kind":"object","type":"CouponUsage","relationName":"CouponToCouponUsage"},{"name":"orders","kind":"object","type":"Order","relationName":"CouponToOrder"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"CouponUsage":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"couponId","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"orderId","kind":"scalar","type":"String"},{"name":"coupon","kind":"object","type":"Coupon","relationName":"CouponToCouponUsage"},{"name":"order","kind":"object","type":"Order","relationName":"CouponUsageToOrder"},{"name":"createdAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Collection":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"imageUrl","kind":"scalar","type":"String"},{"name":"isActive","kind":"scalar","type":"Boolean"},{"name":"products","kind":"object","type":"ProductCollection","relationName":"CollectionToProductCollection"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"ProductCollection":{"fields":[{"name":"productId","kind":"scalar","type":"String"},{"name":"collectionId","kind":"scalar","type":"String"},{"name":"product","kind":"object","type":"Product","relationName":"ProductToProductCollection"},{"name":"collection","kind":"object","type":"Collection","relationName":"CollectionToProductCollection"},{"name":"createdAt","kind":"scalar","type":"DateTime"}],"dbName":null},"BannerImage":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"url","kind":"scalar","type":"String"},{"name":"urlName","kind":"scalar","type":"String"},{"name":"publicId","kind":"scalar","type":"String"},{"name":"type","kind":"scalar","type":"String"},{"name":"position","kind":"scalar","type":"Int"},{"name":"groupValue","kind":"scalar","type":"String"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"featuredCategory":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"categoryId","kind":"scalar","type":"String"},{"name":"category","kind":"object","type":"Category","relationName":"CategoryTofeaturedCategory"},{"name":"position","kind":"scalar","type":"Int"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null}},"enums":{},"types":{}}');
config.parameterizationSchema = {
  strings: JSON.parse('["where","orderBy","cursor","user","sessions","accounts","address","cart","parent","children","products","category","featuredCategories","_count","brand","variants","product","values","option","variant","optionValue","images","collection","collections","productOptions","cartItems","usages","orders","coupon","order","couponUsage","items","payments","orderItems","optionValues","User.findUnique","User.findUniqueOrThrow","User.findFirst","User.findFirstOrThrow","User.findMany","data","User.createOne","User.createMany","User.createManyAndReturn","User.updateOne","User.updateMany","User.updateManyAndReturn","create","update","User.upsertOne","User.deleteOne","User.deleteMany","having","_min","_max","User.groupBy","User.aggregate","Session.findUnique","Session.findUniqueOrThrow","Session.findFirst","Session.findFirstOrThrow","Session.findMany","Session.createOne","Session.createMany","Session.createManyAndReturn","Session.updateOne","Session.updateMany","Session.updateManyAndReturn","Session.upsertOne","Session.deleteOne","Session.deleteMany","Session.groupBy","Session.aggregate","Account.findUnique","Account.findUniqueOrThrow","Account.findFirst","Account.findFirstOrThrow","Account.findMany","Account.createOne","Account.createMany","Account.createManyAndReturn","Account.updateOne","Account.updateMany","Account.updateManyAndReturn","Account.upsertOne","Account.deleteOne","Account.deleteMany","Account.groupBy","Account.aggregate","Verification.findUnique","Verification.findUniqueOrThrow","Verification.findFirst","Verification.findFirstOrThrow","Verification.findMany","Verification.createOne","Verification.createMany","Verification.createManyAndReturn","Verification.updateOne","Verification.updateMany","Verification.updateManyAndReturn","Verification.upsertOne","Verification.deleteOne","Verification.deleteMany","Verification.groupBy","Verification.aggregate","Address.findUnique","Address.findUniqueOrThrow","Address.findFirst","Address.findFirstOrThrow","Address.findMany","Address.createOne","Address.createMany","Address.createManyAndReturn","Address.updateOne","Address.updateMany","Address.updateManyAndReturn","Address.upsertOne","Address.deleteOne","Address.deleteMany","Address.groupBy","Address.aggregate","Category.findUnique","Category.findUniqueOrThrow","Category.findFirst","Category.findFirstOrThrow","Category.findMany","Category.createOne","Category.createMany","Category.createManyAndReturn","Category.updateOne","Category.updateMany","Category.updateManyAndReturn","Category.upsertOne","Category.deleteOne","Category.deleteMany","Category.groupBy","Category.aggregate","Product.findUnique","Product.findUniqueOrThrow","Product.findFirst","Product.findFirstOrThrow","Product.findMany","Product.createOne","Product.createMany","Product.createManyAndReturn","Product.updateOne","Product.updateMany","Product.updateManyAndReturn","Product.upsertOne","Product.deleteOne","Product.deleteMany","Product.groupBy","Product.aggregate","ProductVariant.findUnique","ProductVariant.findUniqueOrThrow","ProductVariant.findFirst","ProductVariant.findFirstOrThrow","ProductVariant.findMany","ProductVariant.createOne","ProductVariant.createMany","ProductVariant.createManyAndReturn","ProductVariant.updateOne","ProductVariant.updateMany","ProductVariant.updateManyAndReturn","ProductVariant.upsertOne","ProductVariant.deleteOne","ProductVariant.deleteMany","_avg","_sum","ProductVariant.groupBy","ProductVariant.aggregate","ProductOption.findUnique","ProductOption.findUniqueOrThrow","ProductOption.findFirst","ProductOption.findFirstOrThrow","ProductOption.findMany","ProductOption.createOne","ProductOption.createMany","ProductOption.createManyAndReturn","ProductOption.updateOne","ProductOption.updateMany","ProductOption.updateManyAndReturn","ProductOption.upsertOne","ProductOption.deleteOne","ProductOption.deleteMany","ProductOption.groupBy","ProductOption.aggregate","OptionValue.findUnique","OptionValue.findUniqueOrThrow","OptionValue.findFirst","OptionValue.findFirstOrThrow","OptionValue.findMany","OptionValue.createOne","OptionValue.createMany","OptionValue.createManyAndReturn","OptionValue.updateOne","OptionValue.updateMany","OptionValue.updateManyAndReturn","OptionValue.upsertOne","OptionValue.deleteOne","OptionValue.deleteMany","OptionValue.groupBy","OptionValue.aggregate","VariantOptionValue.findUnique","VariantOptionValue.findUniqueOrThrow","VariantOptionValue.findFirst","VariantOptionValue.findFirstOrThrow","VariantOptionValue.findMany","VariantOptionValue.createOne","VariantOptionValue.createMany","VariantOptionValue.createManyAndReturn","VariantOptionValue.updateOne","VariantOptionValue.updateMany","VariantOptionValue.updateManyAndReturn","VariantOptionValue.upsertOne","VariantOptionValue.deleteOne","VariantOptionValue.deleteMany","VariantOptionValue.groupBy","VariantOptionValue.aggregate","ProductImage.findUnique","ProductImage.findUniqueOrThrow","ProductImage.findFirst","ProductImage.findFirstOrThrow","ProductImage.findMany","ProductImage.createOne","ProductImage.createMany","ProductImage.createManyAndReturn","ProductImage.updateOne","ProductImage.updateMany","ProductImage.updateManyAndReturn","ProductImage.upsertOne","ProductImage.deleteOne","ProductImage.deleteMany","ProductImage.groupBy","ProductImage.aggregate","Brand.findUnique","Brand.findUniqueOrThrow","Brand.findFirst","Brand.findFirstOrThrow","Brand.findMany","Brand.createOne","Brand.createMany","Brand.createManyAndReturn","Brand.updateOne","Brand.updateMany","Brand.updateManyAndReturn","Brand.upsertOne","Brand.deleteOne","Brand.deleteMany","Brand.groupBy","Brand.aggregate","Cart.findUnique","Cart.findUniqueOrThrow","Cart.findFirst","Cart.findFirstOrThrow","Cart.findMany","Cart.createOne","Cart.createMany","Cart.createManyAndReturn","Cart.updateOne","Cart.updateMany","Cart.updateManyAndReturn","Cart.upsertOne","Cart.deleteOne","Cart.deleteMany","Cart.groupBy","Cart.aggregate","CartItem.findUnique","CartItem.findUniqueOrThrow","CartItem.findFirst","CartItem.findFirstOrThrow","CartItem.findMany","CartItem.createOne","CartItem.createMany","CartItem.createManyAndReturn","CartItem.updateOne","CartItem.updateMany","CartItem.updateManyAndReturn","CartItem.upsertOne","CartItem.deleteOne","CartItem.deleteMany","CartItem.groupBy","CartItem.aggregate","Order.findUnique","Order.findUniqueOrThrow","Order.findFirst","Order.findFirstOrThrow","Order.findMany","Order.createOne","Order.createMany","Order.createManyAndReturn","Order.updateOne","Order.updateMany","Order.updateManyAndReturn","Order.upsertOne","Order.deleteOne","Order.deleteMany","Order.groupBy","Order.aggregate","ShippingSettings.findUnique","ShippingSettings.findUniqueOrThrow","ShippingSettings.findFirst","ShippingSettings.findFirstOrThrow","ShippingSettings.findMany","ShippingSettings.createOne","ShippingSettings.createMany","ShippingSettings.createManyAndReturn","ShippingSettings.updateOne","ShippingSettings.updateMany","ShippingSettings.updateManyAndReturn","ShippingSettings.upsertOne","ShippingSettings.deleteOne","ShippingSettings.deleteMany","ShippingSettings.groupBy","ShippingSettings.aggregate","OrderItem.findUnique","OrderItem.findUniqueOrThrow","OrderItem.findFirst","OrderItem.findFirstOrThrow","OrderItem.findMany","OrderItem.createOne","OrderItem.createMany","OrderItem.createManyAndReturn","OrderItem.updateOne","OrderItem.updateMany","OrderItem.updateManyAndReturn","OrderItem.upsertOne","OrderItem.deleteOne","OrderItem.deleteMany","OrderItem.groupBy","OrderItem.aggregate","Payment.findUnique","Payment.findUniqueOrThrow","Payment.findFirst","Payment.findFirstOrThrow","Payment.findMany","Payment.createOne","Payment.createMany","Payment.createManyAndReturn","Payment.updateOne","Payment.updateMany","Payment.updateManyAndReturn","Payment.upsertOne","Payment.deleteOne","Payment.deleteMany","Payment.groupBy","Payment.aggregate","Coupon.findUnique","Coupon.findUniqueOrThrow","Coupon.findFirst","Coupon.findFirstOrThrow","Coupon.findMany","Coupon.createOne","Coupon.createMany","Coupon.createManyAndReturn","Coupon.updateOne","Coupon.updateMany","Coupon.updateManyAndReturn","Coupon.upsertOne","Coupon.deleteOne","Coupon.deleteMany","Coupon.groupBy","Coupon.aggregate","CouponUsage.findUnique","CouponUsage.findUniqueOrThrow","CouponUsage.findFirst","CouponUsage.findFirstOrThrow","CouponUsage.findMany","CouponUsage.createOne","CouponUsage.createMany","CouponUsage.createManyAndReturn","CouponUsage.updateOne","CouponUsage.updateMany","CouponUsage.updateManyAndReturn","CouponUsage.upsertOne","CouponUsage.deleteOne","CouponUsage.deleteMany","CouponUsage.groupBy","CouponUsage.aggregate","Collection.findUnique","Collection.findUniqueOrThrow","Collection.findFirst","Collection.findFirstOrThrow","Collection.findMany","Collection.createOne","Collection.createMany","Collection.createManyAndReturn","Collection.updateOne","Collection.updateMany","Collection.updateManyAndReturn","Collection.upsertOne","Collection.deleteOne","Collection.deleteMany","Collection.groupBy","Collection.aggregate","ProductCollection.findUnique","ProductCollection.findUniqueOrThrow","ProductCollection.findFirst","ProductCollection.findFirstOrThrow","ProductCollection.findMany","ProductCollection.createOne","ProductCollection.createMany","ProductCollection.createManyAndReturn","ProductCollection.updateOne","ProductCollection.updateMany","ProductCollection.updateManyAndReturn","ProductCollection.upsertOne","ProductCollection.deleteOne","ProductCollection.deleteMany","ProductCollection.groupBy","ProductCollection.aggregate","BannerImage.findUnique","BannerImage.findUniqueOrThrow","BannerImage.findFirst","BannerImage.findFirstOrThrow","BannerImage.findMany","BannerImage.createOne","BannerImage.createMany","BannerImage.createManyAndReturn","BannerImage.updateOne","BannerImage.updateMany","BannerImage.updateManyAndReturn","BannerImage.upsertOne","BannerImage.deleteOne","BannerImage.deleteMany","BannerImage.groupBy","BannerImage.aggregate","featuredCategory.findUnique","featuredCategory.findUniqueOrThrow","featuredCategory.findFirst","featuredCategory.findFirstOrThrow","featuredCategory.findMany","featuredCategory.createOne","featuredCategory.createMany","featuredCategory.createManyAndReturn","featuredCategory.updateOne","featuredCategory.updateMany","featuredCategory.updateManyAndReturn","featuredCategory.upsertOne","featuredCategory.deleteOne","featuredCategory.deleteMany","featuredCategory.groupBy","featuredCategory.aggregate","AND","OR","NOT","id","categoryId","position","isDeleted","createdAt","updatedAt","deletedAt","equals","in","notIn","lt","lte","gt","gte","not","contains","startsWith","endsWith","url","urlName","publicId","type","groupValue","productId","collectionId","name","slug","description","imageUrl","isActive","every","some","none","couponId","userId","orderId","code","DiscountType","discountType","discountValue","minOrderAmount","maxDiscountAmount","usageLimit","usagePerUser","usedCount","startsAt","expiresAt","PaymentMethod","method","provider","transactionId","amount","PaymentStatus","status","paidAt","variantId","productName","sku","unitPrice","quantity","totalPrice","insideDhakaFee","outsideDhakaFee","orderNumber","OrderStatus","subtotal","discountTotal","shippingFee","tax","grandTotal","shippingName","shippingPhone","shippingAddress","shippingCity","shippingPostalCode","shippingCountry","cartId","logoUrl","logoUrlPublicId","logoUrlName","logoUrlType","optionValueId","optionId","value","price","compareAtPrice","stockQuantity","attributes","string_contains","string_starts_with","string_ends_with","array_starts_with","array_ends_with","array_contains","brandId","ProductStatus","imageAttribute","hasVariants","noVariants","parentId","imageUrlPublicId","imageUrlName","imageUrlType","fullName","phone","address1","address2","city","upozila","district","country","identifier","accountId","providerId","accessToken","refreshToken","idToken","accessTokenExpiresAt","refreshTokenExpiresAt","scope","password","token","ipAddress","userAgent","email","emailVerified","image","UserRole","role","UserStatus","needPasswordChange","productId_name","productId_collectionId","variantId_optionValueId","optionId_value","productId_sku","cartId_variantId","is","isNot","connectOrCreate","upsert","createMany","set","disconnect","delete","connect","updateMany","deleteMany","increment","decrement","multiply","divide"]'),
  graph: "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_BgAwvAMAABgAEL0DAAC_BgAwvgMBAAAAAb8DAQDGBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHXAwEAxgUAIdgDAQAAAAHZAwEAyAUAIfMDAADABp4EIpwEAQDIBQAhngQBAMgFACGfBCAAyQUAIaAEIADJBQAhAwAAABgAIAEAABkAMAIAABoAIAsLAAC-BgAguwMAAL0GADC8AwAAHAAQvQMAAL0GADC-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_AyL9AwEAxgUAIf8DEADgBQAhgAQQAOAFACGBBBAA4AUAIYIEEADgBQAhgwQQAOAFACGEBAEAxgUAIYUEAQDGBQAhhgQBAMYFACGHBAEAxgUAIYgEAQDIBQAhiQQBAMYFACEIAwAAhwgAIBwAAMEKACAeAAC-CgAgHwAAvwoAICAAAMAKACDEAwAAzQYAIN8DAADNBgAgiAQAAM0GACAcAwAA9gUAIBwAAKQGACAeAAChBgAgHwAAogYAICAAAKMGACC7AwAAnwYAMLwDAABUABC9AwAAnwYAML4DAQAAAAHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAId8DAQDIBQAh4AMBAMYFACHzAwAAoAb_AyL9AwEAAAAB_wMQAOAFACGABBAA4AUAIYEEEADgBQAhggQQAOAFACGDBBAA4AUAIYQEAQDGBQAhhQQBAMYFACGGBAEAxgUAIYcEAQDGBQAhiAQBAMgFACGJBAEAxgUAIQMAAABUACABAABVADACAABWACABAAAATwAgAQAAAFQAIAMAAABLACABAABMADACAABNACAPHQAAngYAILsDAACbBgAwvAMAAFsAEL0DAACbBgAwvgMBAMYFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHhAwEAxgUAIe4DAACcBu4DIu8DAQDIBQAh8AMBAMgFACHxAxAA4AUAIfMDAACdBvMDIvQDQADLBQAhBB0AAL0KACDvAwAAzQYAIPADAADNBgAg9AMAAM0GACAPHQAAngYAILsDAACbBgAwvAMAAFsAEL0DAACbBgAwvgMBAAAAAcEDIADJBQAhwgNAAMoFACHDA0AAygUAIeEDAQDGBQAh7gMAAJwG7gMi7wMBAMgFACHwAwEAAAAB8QMQAOAFACHzAwAAnQbzAyL0A0AAywUAIQMAAABbACABAABcADACAABdACAWGgAA4wUAIBsAAOQFACC7AwAA3gUAMLwDAABfABC9AwAA3gUAML4DAQDGBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHZAwEAyAUAIdsDIADJBQAh4gMBAMYFACHkAwAA3wXkAyLlAxAA4AUAIeYDEADhBQAh5wMQAOEFACHoAwIA4gUAIekDAgDiBQAh6gMCAMcFACHrA0AAygUAIewDQADKBQAhAQAAAF8AIAEAAABLACABAAAAWwAgAwAAADUAIAEAADYAMAIAADcAIAEAAAAPACABAAAASwAgAQAAADUAIAEAAAAPACADAAAAVAAgAQAAVQAwAgAAVgAgAQAAAAMAIAEAAAAHACABAAAAVAAgAQAAAAEAIBQEAACXBgAgBQAAmAYAIAYAAJkGACAHAACaBgAgGwAA5AUAILsDAACUBgAwvAMAAG0AEL0DAACUBgAwvgMBAMYFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAIdcDAQDGBQAh8wMAAJYGwAQiugQBAMYFACG7BCAAyQUAIbwEAQDIBQAhvgQAAJUGvgQiwAQgAMkFACEHBAAAuQoAIAUAALoKACAGAAC7CgAgBwAAvAoAIBsAANAHACDEAwAAzQYAILwEAADNBgAgAwAAAG0AIAEAAG4AMAIAAAEAIAMAAABtACABAABuADACAAABACADAAAAbQAgAQAAbgAwAgAAAQAgEQQAALQKACAFAAC1CgAgBgAAtgoAIAcAALcKACAbAAC4CgAgvgMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAHXAwEAAAAB8wMAAADABAK6BAEAAAABuwQgAAAAAbwEAQAAAAG-BAAAAL4EAsAEIAAAAAEBKAAAcgAgDL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB1wMBAAAAAfMDAAAAwAQCugQBAAAAAbsEIAAAAAG8BAEAAAABvgQAAAC-BALABCAAAAABASgAAHQAMAEoAAB0ADARBAAAhAoAIAUAAIUKACAGAACGCgAgBwAAhwoAIBsAAIgKACC-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh1wMBANMGACHzAwAAgwrABCK6BAEA0wYAIbsEIADVBgAhvAQBAN8GACG-BAAAggq-BCLABCAA1QYAIQIAAAABACAoAAB3ACAMvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIdcDAQDTBgAh8wMAAIMKwAQiugQBANMGACG7BCAA1QYAIbwEAQDfBgAhvgQAAIIKvgQiwAQgANUGACECAAAAbQAgKAAAeQAgAgAAAG0AICgAAHkAIAMAAAABACAvAAByACAwAAB3ACABAAAAAQAgAQAAAG0AIAUNAAD_CQAgNQAAgQoAIDYAAIAKACDEAwAAzQYAILwEAADNBgAgD7sDAACNBgAwvAMAAIABABC9AwAAjQYAML4DAQCwBQAhwQMgALIFACHCA0AAswUAIcMDQACzBQAhxANAALQFACHXAwEAsAUAIfMDAACPBsAEIroEAQCwBQAhuwQgALIFACG8BAEAwgUAIb4EAACOBr4EIsAEIACyBQAhAwAAAG0AIAEAAH8AMDQAAIABACADAAAAbQAgAQAAbgAwAgAAAQAgAQAAAAUAIAEAAAAFACADAAAAAwAgAQAABAAwAgAABQAgAwAAAAMAIAEAAAQAMAIAAAUAIAMAAAADACABAAAEADACAAAFACAJAwAA_gkAIL4DAQAAAAHCA0AAAAABwwNAAAAAAeADAQAAAAHsA0AAAAABtwQBAAAAAbgEAQAAAAG5BAEAAAABASgAAIgBACAIvgMBAAAAAcIDQAAAAAHDA0AAAAAB4AMBAAAAAewDQAAAAAG3BAEAAAABuAQBAAAAAbkEAQAAAAEBKAAAigEAMAEoAACKAQAwCQMAAP0JACC-AwEA0wYAIcIDQADWBgAhwwNAANYGACHgAwEA0wYAIewDQADWBgAhtwQBANMGACG4BAEA3wYAIbkEAQDfBgAhAgAAAAUAICgAAI0BACAIvgMBANMGACHCA0AA1gYAIcMDQADWBgAh4AMBANMGACHsA0AA1gYAIbcEAQDTBgAhuAQBAN8GACG5BAEA3wYAIQIAAAADACAoAACPAQAgAgAAAAMAICgAAI8BACADAAAABQAgLwAAiAEAIDAAAI0BACABAAAABQAgAQAAAAMAIAUNAAD6CQAgNQAA_AkAIDYAAPsJACC4BAAAzQYAILkEAADNBgAgC7sDAACMBgAwvAMAAJYBABC9AwAAjAYAML4DAQCwBQAhwgNAALMFACHDA0AAswUAIeADAQCwBQAh7ANAALMFACG3BAEAsAUAIbgEAQDCBQAhuQQBAMIFACEDAAAAAwAgAQAAlQEAMDQAAJYBACADAAAAAwAgAQAABAAwAgAABQAgAQAAAAkAIAEAAAAJACADAAAABwAgAQAACAAwAgAACQAgAwAAAAcAIAEAAAgAMAIAAAkAIAMAAAAHACABAAAIADACAAAJACAOAwAA-QkAIL4DAQAAAAHCA0AAAAABwwNAAAAAAeADAQAAAAGuBAEAAAABrwQBAAAAAbAEAQAAAAGxBAEAAAABsgQBAAAAAbMEQAAAAAG0BEAAAAABtQQBAAAAAbYEAQAAAAEBKAAAngEAIA2-AwEAAAABwgNAAAAAAcMDQAAAAAHgAwEAAAABrgQBAAAAAa8EAQAAAAGwBAEAAAABsQQBAAAAAbIEAQAAAAGzBEAAAAABtARAAAAAAbUEAQAAAAG2BAEAAAABASgAAKABADABKAAAoAEAMA4DAAD4CQAgvgMBANMGACHCA0AA1gYAIcMDQADWBgAh4AMBANMGACGuBAEA0wYAIa8EAQDTBgAhsAQBAN8GACGxBAEA3wYAIbIEAQDfBgAhswRAANcGACG0BEAA1wYAIbUEAQDfBgAhtgQBAN8GACECAAAACQAgKAAAowEAIA2-AwEA0wYAIcIDQADWBgAhwwNAANYGACHgAwEA0wYAIa4EAQDTBgAhrwQBANMGACGwBAEA3wYAIbEEAQDfBgAhsgQBAN8GACGzBEAA1wYAIbQEQADXBgAhtQQBAN8GACG2BAEA3wYAIQIAAAAHACAoAAClAQAgAgAAAAcAICgAAKUBACADAAAACQAgLwAAngEAIDAAAKMBACABAAAACQAgAQAAAAcAIAoNAAD1CQAgNQAA9wkAIDYAAPYJACCwBAAAzQYAILEEAADNBgAgsgQAAM0GACCzBAAAzQYAILQEAADNBgAgtQQAAM0GACC2BAAAzQYAIBC7AwAAiwYAMLwDAACsAQAQvQMAAIsGADC-AwEAsAUAIcIDQACzBQAhwwNAALMFACHgAwEAsAUAIa4EAQCwBQAhrwQBALAFACGwBAEAwgUAIbEEAQDCBQAhsgQBAMIFACGzBEAAtAUAIbQEQAC0BQAhtQQBAMIFACG2BAEAwgUAIQMAAAAHACABAACrAQAwNAAArAEAIAMAAAAHACABAAAIADACAAAJACAJuwMAAIoGADC8AwAAsgEAEL0DAACKBgAwvgMBAAAAAcIDQADKBQAhwwNAAMoFACHsA0AAygUAIZEEAQDGBQAhrQQBAMYFACEBAAAArwEAIAEAAACvAQAgCbsDAACKBgAwvAMAALIBABC9AwAAigYAML4DAQDGBQAhwgNAAMoFACHDA0AAygUAIewDQADKBQAhkQQBAMYFACGtBAEAxgUAIQADAAAAsgEAIAEAALMBADACAACvAQAgAwAAALIBACABAACzAQAwAgAArwEAIAMAAACyAQAgAQAAswEAMAIAAK8BACAGvgMBAAAAAcIDQAAAAAHDA0AAAAAB7ANAAAAAAZEEAQAAAAGtBAEAAAABASgAALcBACAGvgMBAAAAAcIDQAAAAAHDA0AAAAAB7ANAAAAAAZEEAQAAAAGtBAEAAAABASgAALkBADABKAAAuQEAMAa-AwEA0wYAIcIDQADWBgAhwwNAANYGACHsA0AA1gYAIZEEAQDTBgAhrQQBANMGACECAAAArwEAICgAALwBACAGvgMBANMGACHCA0AA1gYAIcMDQADWBgAh7ANAANYGACGRBAEA0wYAIa0EAQDTBgAhAgAAALIBACAoAAC-AQAgAgAAALIBACAoAAC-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-7AwAAhgYAMLwDAAD1AQAQvQMAAIYGADC-AwEAsAUAIcEDIACyBQAhwgNAALMFACHDA0AAswUAIcQDQAC0BQAh1wMBALAFACHYAwEAsAUAIdoDAQDCBQAhoQQBAMIFACGiBAEAwgUAIaMEAQDCBQAhpAQBAMIFACEDAAAAEwAgAQAA9AEAMDQAAPUBACADAAAAEwAgAQAAFQAwAgAAFgAgAQAAABoAIAEAAAAaACADAAAAGAAgAQAAGQAwAgAAGgAgAwAAABgAIAEAABkAMAIAABoAIAMAAAAYACABAAAZADACAAAaACAUCwAAnAkAIA4AAMAJACAPAACdCQAgFQAAngkAIBcAAJ8JACAYAACgCQAgvgMBAAAAAb8DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB1wMBAAAAAdgDAQAAAAHZAwEAAAAB8wMAAACeBAKcBAEAAAABngQBAAAAAZ8EIAAAAAGgBCAAAAABASgAAP0BACAOvgMBAAAAAb8DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB1wMBAAAAAdgDAQAAAAHZAwEAAAAB8wMAAACeBAKcBAEAAAABngQBAAAAAZ8EIAAAAAGgBCAAAAABASgAAP8BADABKAAA_wEAMAEAAAAjACAUCwAAmQgAIA4AAL8JACAPAACaCAAgFQAAmwgAIBcAAJwIACAYAACdCAAgvgMBANMGACG_AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh1wMBANMGACHYAwEA0wYAIdkDAQDfBgAh8wMAAJcIngQinAQBAN8GACGeBAEA3wYAIZ8EIADVBgAhoAQgANUGACECAAAAGgAgKAAAgwIAIA6-AwEA0wYAIb8DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIdgDAQDTBgAh2QMBAN8GACHzAwAAlwieBCKcBAEA3wYAIZ4EAQDfBgAhnwQgANUGACGgBCAA1QYAIQIAAAAYACAoAACFAgAgAgAAABgAICgAAIUCACABAAAAIwAgAwAAABoAIC8AAP0BACAwAACDAgAgAQAAABoAIAEAAAAYACAHDQAAvAkAIDUAAL4JACA2AAC9CQAgxAMAAM0GACDZAwAAzQYAIJwEAADNBgAgngQAAM0GACARuwMAAIIGADC8AwAAjQIAEL0DAACCBgAwvgMBALAFACG_AwEAsAUAIcEDIACyBQAhwgNAALMFACHDA0AAswUAIcQDQAC0BQAh1wMBALAFACHYAwEAsAUAIdkDAQDCBQAh8wMAAIMGngQinAQBAMIFACGeBAEAwgUAIZ8EIACyBQAhoAQgALIFACEDAAAAGAAgAQAAjAIAMDQAAI0CACADAAAAGAAgAQAAGQAwAgAAGgAgAQAAACkAIAEAAAApACADAAAAJwAgAQAAKAAwAgAAKQAgAwAAACcAIAEAACgAMAIAACkAIAMAAAAnACABAAAoADACAAApACAQEAAAuwkAIBkAAJgJACAhAACZCQAgIgAAmgkAIL4DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdUDAQAAAAH3AwEAAAABkgQQAAAAAZMEEAAAAAGUBAIAAAABlQSAAAAAAQEoAACVAgAgDL4DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdUDAQAAAAH3AwEAAAABkgQQAAAAAZMEEAAAAAGUBAIAAAABlQSAAAAAAQEoAACXAgAwASgAAJcCADAQEAAAugkAIBkAAPcIACAhAAD4CAAgIgAA-QgAIL4DAQDTBgAhwAMCANQGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIdUDAQDTBgAh9wMBANMGACGSBBAAhgcAIZMEEACHBwAhlAQCANQGACGVBIAAAAABAgAAACkAICgAAJoCACAMvgMBANMGACHAAwIA1AYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh1QMBANMGACH3AwEA0wYAIZIEEACGBwAhkwQQAIcHACGUBAIA1AYAIZUEgAAAAAECAAAAJwAgKAAAnAIAIAIAAAAnACAoAACcAgAgAwAAACkAIC8AAJUCACAwAACaAgAgAQAAACkAIAEAAAAnACAHDQAAtQkAIDUAALgJACA2AAC3CQAgpwEAALYJACCoAQAAuQkAIMQDAADNBgAgkwQAAM0GACAPuwMAAP8FADC8AwAAowIAEL0DAAD_BQAwvgMBALAFACHAAwIAsQUAIcEDIACyBQAhwgNAALMFACHDA0AAswUAIcQDQAC0BQAh1QMBALAFACH3AwEAsAUAIZIEEADTBQAhkwQQANQFACGUBAIAsQUAIZUEAACABgAgAwAAACcAIAEAAKICADA0AACjAgAgAwAAACcAIAEAACgAMAIAACkAIAEAAABEACABAAAARAAgAwAAAEIAIAEAAEMAMAIAAEQAIAMAAABCACABAABDADACAABEACADAAAAQgAgAQAAQwAwAgAARAAgBRAAALQJACARAADXCAAgvgMBAAAAAdUDAQAAAAHXAwEAAAABASgAAKsCACADvgMBAAAAAdUDAQAAAAHXAwEAAAABASgAAK0CADABKAAArQIAMAUQAACzCQAgEQAAqQgAIL4DAQDTBgAh1QMBANMGACHXAwEA0wYAIQIAAABEACAoAACwAgAgA74DAQDTBgAh1QMBANMGACHXAwEA0wYAIQIAAABCACAoAACyAgAgAgAAAEIAICgAALICACADAAAARAAgLwAAqwIAIDAAALACACABAAAARAAgAQAAAEIAIAMNAACwCQAgNQAAsgkAIDYAALEJACAGuwMAAP4FADC8AwAAuQIAEL0DAAD-BQAwvgMBALAFACHVAwEAsAUAIdcDAQCwBQAhAwAAAEIAIAEAALgCADA0AAC5AgAgAwAAAEIAIAEAAEMAMAIAAEQAIAEAAAAyACABAAAAMgAgAwAAAC8AIAEAADEAMAIAADIAIAMAAAAvACABAAAxADACAAAyACADAAAALwAgAQAAMQAwAgAAMgAgBg8AANQIACASAACvCQAgFQAA1QgAIL4DAQAAAAGQBAEAAAABkQQBAAAAAQEoAADBAgAgA74DAQAAAAGQBAEAAAABkQQBAAAAAQEoAADDAgAwASgAAMMCADAGDwAAtQgAIBIAAK4JACAVAAC2CAAgvgMBANMGACGQBAEA0wYAIZEEAQDTBgAhAgAAADIAICgAAMYCACADvgMBANMGACGQBAEA0wYAIZEEAQDTBgAhAgAAAC8AICgAAMgCACACAAAALwAgKAAAyAIAIAMAAAAyACAvAADBAgAgMAAAxgIAIAEAAAAyACABAAAALwAgAw0AAKsJACA1AACtCQAgNgAArAkAIAa7AwAA_QUAMLwDAADPAgAQvQMAAP0FADC-AwEAsAUAIZAEAQCwBQAhkQQBALAFACEDAAAALwAgAQAAzgIAMDQAAM8CACADAAAALwAgAQAAMQAwAgAAMgAgAQAAADcAIAEAAAA3ACADAAAANQAgAQAANgAwAgAANwAgAwAAADUAIAEAADYAMAIAADcAIAMAAAA1ACABAAA2ADACAAA3ACAEEwAA0ggAIBQAAIQJACD1AwEAAAABjwQBAAAAAQEoAADXAgAgAvUDAQAAAAGPBAEAAAABASgAANkCADABKAAA2QIAMAQTAADQCAAgFAAAggkAIPUDAQDTBgAhjwQBANMGACECAAAANwAgKAAA3AIAIAL1AwEA0wYAIY8EAQDTBgAhAgAAADUAICgAAN4CACACAAAANQAgKAAA3gIAIAMAAAA3ACAvAADXAgAgMAAA3AIAIAEAAAA3ACABAAAANQAgAw0AAKgJACA1AACqCQAgNgAAqQkAIAW7AwAA_AUAMLwDAADlAgAQvQMAAPwFADD1AwEAsAUAIY8EAQCwBQAhAwAAADUAIAEAAOQCADA0AADlAgAgAwAAADUAIAEAADYAMAIAADcAIAEAAAAtACABAAAALQAgAwAAACsAIAEAACwAMAIAAC0AIAMAAAArACABAAAsADACAAAtACADAAAAKwAgAQAALAAwAgAALQAgDxAAAMQIACAUAADrCAAgvgMBAAAAAcADAgAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB0AMBAAAAAdEDAQAAAAHSAwEAAAAB0wMBAAAAAdQDAQAAAAHVAwEAAAABjwQBAAAAAQEoAADtAgAgDb4DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdADAQAAAAHRAwEAAAAB0gMBAAAAAdMDAQAAAAHUAwEAAAAB1QMBAAAAAY8EAQAAAAEBKAAA7wIAMAEoAADvAgAwAQAAAC8AIA8QAADCCAAgFAAA6QgAIL4DAQDTBgAhwAMCANQGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIdADAQDTBgAh0QMBANMGACHSAwEA0wYAIdMDAQDTBgAh1AMBAN8GACHVAwEA0wYAIY8EAQDfBgAhAgAAAC0AICgAAPMCACANvgMBANMGACHAAwIA1AYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh0AMBANMGACHRAwEA0wYAIdIDAQDTBgAh0wMBANMGACHUAwEA3wYAIdUDAQDTBgAhjwQBAN8GACECAAAAKwAgKAAA9QIAIAIAAAArACAoAAD1AgAgAQAAAC8AIAMAAAAtACAvAADtAgAgMAAA8wIAIAEAAAAtACABAAAAKwAgCA0AAKMJACA1AACmCQAgNgAApQkAIKcBAACkCQAgqAEAAKcJACDEAwAAzQYAINQDAADNBgAgjwQAAM0GACAQuwMAAPsFADC8AwAA_QIAEL0DAAD7BQAwvgMBALAFACHAAwIAsQUAIcEDIACyBQAhwgNAALMFACHDA0AAswUAIcQDQAC0BQAh0AMBALAFACHRAwEAsAUAIdIDAQCwBQAh0wMBALAFACHUAwEAwgUAIdUDAQCwBQAhjwQBAMIFACEDAAAAKwAgAQAA_AIAMDQAAP0CACADAAAAKwAgAQAALAAwAgAALQAgEAoAAPoFACC7AwAA-QUAMLwDAAAjABC9AwAA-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-BwAgHwAAvwcAICAAAMAHACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAd8DAQAAAAHgAwEAAAAB8wMAAAD_AwL9AwEAAAAB_wMQAAAAAYAEEAAAAAGBBBAAAAABggQQAAAAAYMEEAAAAAGEBAEAAAABhQQBAAAAAYYEAQAAAAGHBAEAAAABiAQBAAAAAYkEAQAAAAEBKAAAywMAIBS-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAd8DAQAAAAHgAwEAAAAB8wMAAAD_AwL9AwEAAAAB_wMQAAAAAYAEEAAAAAGBBBAAAAABggQQAAAAAYMEEAAAAAGEBAEAAAABhQQBAAAAAYYEAQAAAAGHBAEAAAABiAQBAAAAAYkEAQAAAAEBKAAAzQMAMAEoAADNAwAwAQAAAF8AIBkDAACXBwAgHAAA6QcAIB4AAJgHACAfAACZBwAgIAAAmgcAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHfAwEA3wYAIeADAQDTBgAh8wMAAJUH_wMi_QMBANMGACH_AxAAhgcAIYAEEACGBwAhgQQQAIYHACGCBBAAhgcAIYMEEACGBwAhhAQBANMGACGFBAEA0wYAIYYEAQDTBgAhhwQBANMGACGIBAEA3wYAIYkEAQDTBgAhAgAAAFYAICgAANEDACAUvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAId8DAQDfBgAh4AMBANMGACHzAwAAlQf_AyL9AwEA0wYAIf8DEACGBwAhgAQQAIYHACGBBBAAhgcAIYIEEACGBwAhgwQQAIYHACGEBAEA0wYAIYUEAQDTBgAhhgQBANMGACGHBAEA0wYAIYgEAQDfBgAhiQQBANMGACECAAAAVAAgKAAA0wMAIAIAAABUACAoAADTAwAgAQAAAF8AIAMAAABWACAvAADLAwAgMAAA0QMAIAEAAABWACABAAAAVAAgCA0AAOQHACA1AADnBwAgNgAA5gcAIKcBAADlBwAgqAEAAOgHACDEAwAAzQYAIN8DAADNBgAgiAQAAM0GACAXuwMAAO8FADC8AwAA2wMAEL0DAADvBQAwvgMBALAFACHBAyAAsgUAIcIDQACzBQAhwwNAALMFACHEA0AAtAUAId8DAQDCBQAh4AMBALAFACHzAwAA8AX_AyL9AwEAsAUAIf8DEADTBQAhgAQQANMFACGBBBAA0wUAIYIEEADTBQAhgwQQANMFACGEBAEAsAUAIYUEAQCwBQAhhgQBALAFACGHBAEAsAUAIYgEAQDCBQAhiQQBALAFACEDAAAAVAAgAQAA2gMAMDQAANsDACADAAAAVAAgAQAAVQAwAgAAVgAgCbsDAADuBQAwvAMAAOEDABC9AwAA7gUAML4DAQAAAAHCA0AAygUAIcMDQADKBQAh2wMgAMkFACH7AxAA4AUAIfwDEADgBQAhAQAAAN4DACABAAAA3gMAIAm7AwAA7gUAMLwDAADhAwAQvQMAAO4FADC-AwEAxgUAIcIDQADKBQAhwwNAAMoFACHbAyAAyQUAIfsDEADgBQAh_AMQAOAFACEAAwAAAOEDACABAADiAwAwAgAA3gMAIAMAAADhAwAgAQAA4gMAMAIAAN4DACADAAAA4QMAIAEAAOIDADACAADeAwAgBr4DAQAAAAHCA0AAAAABwwNAAAAAAdsDIAAAAAH7AxAAAAAB_AMQAAAAAQEoAADmAwAgBr4DAQAAAAHCA0AAAAABwwNAAAAAAdsDIAAAAAH7AxAAAAAB_AMQAAAAAQEoAADoAwAwASgAAOgDADAGvgMBANMGACHCA0AA1gYAIcMDQADWBgAh2wMgANUGACH7AxAAhgcAIfwDEACGBwAhAgAAAN4DACAoAADrAwAgBr4DAQDTBgAhwgNAANYGACHDA0AA1gYAIdsDIADVBgAh-wMQAIYHACH8AxAAhgcAIQIAAADhAwAgKAAA7QMAIAIAAADhAwAgKAAA7QMAIAMAAADeAwAgLwAA5gMAIDAAAOsDACABAAAA3gMAIAEAAADhAwAgBQ0AAN8HACA1AADiBwAgNgAA4QcAIKcBAADgBwAgqAEAAOMHACAJuwMAAO0FADC8AwAA9AMAEL0DAADtBQAwvgMBALAFACHCA0AAswUAIcMDQACzBQAh2wMgALIFACH7AxAA0wUAIfwDEADTBQAhAwAAAOEDACABAADzAwAwNAAA9AMAIAMAAADhAwAgAQAA4gMAMAIAAN4DACABAAAATQAgAQAAAE0AIAMAAABLACABAABMADACAABNACADAAAASwAgAQAATAAwAgAATQAgAwAAAEsAIAEAAEwAMAIAAE0AIA4TAAC2BwAgHQAA3gcAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB4QMBAAAAAfUDAQAAAAH2AwEAAAAB9wMBAAAAAfgDEAAAAAH5AwIAAAAB-gMQAAAAAQEoAAD8AwAgDL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB4QMBAAAAAfUDAQAAAAH2AwEAAAAB9wMBAAAAAfgDEAAAAAH5AwIAAAAB-gMQAAAAAQEoAAD-AwAwASgAAP4DADAOEwAAtAcAIB0AAN0HACC-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh4QMBANMGACH1AwEA0wYAIfYDAQDTBgAh9wMBANMGACH4AxAAhgcAIfkDAgDUBgAh-gMQAIYHACECAAAATQAgKAAAgQQAIAy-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_BgAgvgMBAAAAAcIDQAAAAAHfAwEAAAAB4AMBAAAAAeEDAQAAAAEBKAAAwAQAIAW-AwEAAAABwgNAAAAAAd8DAQAAAAHgAwEAAAAB4QMBAAAAAQEoAADCBAAwASgAAMIEADAHHAAA_AYAIB0AAP0GACC-AwEA0wYAIcIDQADWBgAh3wMBANMGACHgAwEA0wYAIeEDAQDTBgAhAgAAAFIAICgAAMUEACAFvgMBANMGACHCA0AA1gYAId8DAQDTBgAh4AMBANMGACHhAwEA0wYAIQIAAABPACAoAADHBAAgAgAAAE8AICgAAMcEACADAAAAUgAgLwAAwAQAIDAAAMUEACABAAAAUgAgAQAAAE8AIAMNAAD5BgAgNQAA-wYAIDYAAPoGACAIuwMAANAFADC8AwAAzgQAEL0DAADQBQAwvgMBALAFACHCA0AAswUAId8DAQCwBQAh4AMBALAFACHhAwEAsAUAIQMAAABPACABAADNBAAwNAAAzgQAIAMAAABPACABAABRADACAABSACAMCgAAzwUAILsDAADOBQAwvAMAANQEABC9AwAAzgUAML4DAQAAAAHCA0AAygUAIcMDQADKBQAh1wMBAMYFACHYAwEAAAAB2QMBAMgFACHaAwEAyAUAIdsDIADJBQAhAQAAANEEACABAAAA0QQAIAwKAADPBQAguwMAAM4FADC8AwAA1AQAEL0DAADOBQAwvgMBAMYFACHCA0AAygUAIcMDQADKBQAh1wMBAMYFACHYAwEAxgUAIdkDAQDIBQAh2gMBAMgFACHbAyAAyQUAIQMKAAD4BgAg2QMAAM0GACDaAwAAzQYAIAMAAADUBAAgAQAA1QQAMAIAANEEACADAAAA1AQAIAEAANUEADACAADRBAAgAwAAANQEACABAADVBAAwAgAA0QQAIAkKAAD3BgAgvgMBAAAAAcIDQAAAAAHDA0AAAAAB1wMBAAAAAdgDAQAAAAHZAwEAAAAB2gMBAAAAAdsDIAAAAAEBKAAA2QQAIAi-AwEAAAABwgNAAAAAAcMDQAAAAAHXAwEAAAAB2AMBAAAAAdkDAQAAAAHaAwEAAAAB2wMgAAAAAQEoAADbBAAwASgAANsEADAJCgAA6gYAIL4DAQDTBgAhwgNAANYGACHDA0AA1gYAIdcDAQDTBgAh2AMBANMGACHZAwEA3wYAIdoDAQDfBgAh2wMgANUGACECAAAA0QQAICgAAN4EACAIvgMBANMGACHCA0AA1gYAIcMDQADWBgAh1wMBANMGACHYAwEA0wYAIdkDAQDfBgAh2gMBAN8GACHbAyAA1QYAIQIAAADUBAAgKAAA4AQAIAIAAADUBAAgKAAA4AQAIAMAAADRBAAgLwAA2QQAIDAAAN4EACABAAAA0QQAIAEAAADUBAAgBQ0AAOcGACA1AADpBgAgNgAA6AYAINkDAADNBgAg2gMAAM0GACALuwMAAM0FADC8AwAA5wQAEL0DAADNBQAwvgMBALAFACHCA0AAswUAIcMDQACzBQAh1wMBALAFACHYAwEAsAUAIdkDAQDCBQAh2gMBAMIFACHbAyAAsgUAIQMAAADUBAAgAQAA5gQAMDQAAOcEACADAAAA1AQAIAEAANUEADACAADRBAAgAQAAAD4AIAEAAAA-ACADAAAAPAAgAQAAPQAwAgAAPgAgAwAAADwAIAEAAD0AMAIAAD4AIAMAAAA8ACABAAA9ADACAAA-ACAFEAAA5QYAIBYAAOYGACDCA0AAAAAB1QMBAAAAAdYDAQAAAAEBKAAA7wQAIAPCA0AAAAAB1QMBAAAAAdYDAQAAAAEBKAAA8QQAMAEoAADxBAAwBRAAAOMGACAWAADkBgAgwgNAANYGACHVAwEA0wYAIdYDAQDTBgAhAgAAAD4AICgAAPQEACADwgNAANYGACHVAwEA0wYAIdYDAQDTBgAhAgAAADwAICgAAPYEACACAAAAPAAgKAAA9gQAIAMAAAA-ACAvAADvBAAgMAAA9AQAIAEAAAA-ACABAAAAPAAgAw0AAOAGACA1AADiBgAgNgAA4QYAIAa7AwAAzAUAMLwDAAD9BAAQvQMAAMwFADDCA0AAswUAIdUDAQCwBQAh1gMBALAFACEDAAAAPAAgAQAA_AQAMDQAAP0EACADAAAAPAAgAQAAPQAwAgAAPgAgDrsDAADFBQAwvAMAAIMFABC9AwAAxQUAML4DAQAAAAHAAwIAxwUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIcQDQADLBQAh0AMBAMYFACHRAwEAxgUAIdIDAQDGBQAh0wMBAMYFACHUAwEAyAUAIQEAAACABQAgAQAAAIAFACAOuwMAAMUFADC8AwAAgwUAEL0DAADFBQAwvgMBAMYFACHAAwIAxwUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIcQDQADLBQAh0AMBAMYFACHRAwEAxgUAIdIDAQDGBQAh0wMBAMYFACHUAwEAyAUAIQLEAwAAzQYAINQDAADNBgAgAwAAAIMFACABAACEBQAwAgAAgAUAIAMAAACDBQAgAQAAhAUAMAIAAIAFACADAAAAgwUAIAEAAIQFADACAACABQAgC74DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdADAQAAAAHRAwEAAAAB0gMBAAAAAdMDAQAAAAHUAwEAAAABASgAAIgFACALvgMBAAAAAcADAgAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB0AMBAAAAAdEDAQAAAAHSAwEAAAAB0wMBAAAAAdQDAQAAAAEBKAAAigUAMAEoAACKBQAwC74DAQDTBgAhwAMCANQGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIdADAQDTBgAh0QMBANMGACHSAwEA0wYAIdMDAQDTBgAh1AMBAN8GACECAAAAgAUAICgAAI0FACALvgMBANMGACHAAwIA1AYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh0AMBANMGACHRAwEA0wYAIdIDAQDTBgAh0wMBANMGACHUAwEA3wYAIQIAAACDBQAgKAAAjwUAIAIAAACDBQAgKAAAjwUAIAMAAACABQAgLwAAiAUAIDAAAI0FACABAAAAgAUAIAEAAACDBQAgBw0AANoGACA1AADdBgAgNgAA3AYAIKcBAADbBgAgqAEAAN4GACDEAwAAzQYAINQDAADNBgAgDrsDAADBBQAwvAMAAJYFABC9AwAAwQUAML4DAQCwBQAhwAMCALEFACHBAyAAsgUAIcIDQACzBQAhwwNAALMFACHEA0AAtAUAIdADAQCwBQAh0QMBALAFACHSAwEAsAUAIdMDAQCwBQAh1AMBAMIFACEDAAAAgwUAIAEAAJUFADA0AACWBQAgAwAAAIMFACABAACEBQAwAgAAgAUAIAEAAAAeACABAAAAHgAgAwAAABwAIAEAAB0AMAIAAB4AIAMAAAAcACABAAAdADACAAAeACADAAAAHAAgAQAAHQAwAgAAHgAgCAsAANkGACC-AwEAAAABvwMBAAAAAcADAgAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAABASgAAJ4FACAHvgMBAAAAAb8DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAQEoAACgBQAwASgAAKAFADAICwAA2AYAIL4DAQDTBgAhvwMBANMGACHAAwIA1AYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAhAgAAAB4AICgAAKMFACAHvgMBANMGACG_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_AMQAOAFACEXuwMAAO8FADC8AwAA2wMAEL0DAADvBQAwvgMBALAFACHBAyAAsgUAIcIDQACzBQAhwwNAALMFACHEA0AAtAUAId8DAQDCBQAh4AMBALAFACHzAwAA8AX_AyL9AwEAsAUAIf8DEADTBQAhgAQQANMFACGBBBAA0wUAIYIEEADTBQAhgwQQANMFACGEBAEAsAUAIYUEAQCwBQAhhgQBALAFACGHBAEAsAUAIYgEAQDCBQAhiQQBALAFACEHDQAAuQUAIDUAAPIFACA2AADyBQAgxQMAAAD_AwLGAwAAAP8DCMcDAAAA_wMIzAMAAPEF_wMiBw0AALkFACA1AADyBQAgNgAA8gUAIMUDAAAA_wMCxgMAAAD_AwjHAwAAAP8DCMwDAADxBf8DIgTFAwAAAP8DAsYDAAAA_wMIxwMAAAD_AwjMAwAA8gX_AyILuwMAAPMFADC8AwAAwwMAEL0DAADzBQAwvgMBALAFACHBAyAAsgUAIcIDQACzBQAhwwNAALMFACHEA0AAtAUAIfUDAQCwBQAh-QMCALEFACGKBAEAsAUAIQm7AwAA9AUAMLwDAACtAwAQvQMAAPQFADC-AwEAsAUAIcEDIACyBQAhwgNAALMFACHDA0AAswUAIcQDQAC0BQAh4AMBALAFACELAwAA9gUAIB8AAPcFACC7AwAA9QUAMLwDAAANABC9AwAA9QUAML4DAQDGBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHgAwEAxgUAIRYEAACXBgAgBQAAmAYAIAYAAJkGACAHAACaBgAgGwAA5AUAILsDAACUBgAwvAMAAG0AEL0DAACUBgAwvgMBAMYFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAIdcDAQDGBQAh8wMAAJYGwAQiugQBAMYFACG7BCAAyQUAIbwEAQDIBQAhvgQAAJUGvgQiwAQgAMkFACHHBAAAbQAgyAQAAG0AIAPcAwAADwAg3QMAAA8AIN4DAAAPACAPuwMAAPgFADC8AwAAlQMAEL0DAAD4BQAwvgMBALAFACHBAyAAsgUAIcIDQACzBQAhwwNAALMFACHEA0AAtAUAIdcDAQCwBQAh2AMBALAFACHZAwEAwgUAIYsEAQDCBQAhjAQBAMIFACGNBAEAwgUAIY4EAQDCBQAhEAoAAPoFACC7AwAA-QUAMLwDAAAjABC9AwAA-QUAML4DAQDGBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHXAwEAxgUAIdgDAQDGBQAh2QMBAMgFACGLBAEAyAUAIYwEAQDIBQAhjQQBAMgFACGOBAEAyAUAIQPcAwAAGAAg3QMAABgAIN4DAAAYACAQuwMAAPsFADC8AwAA_QIAEL0DAAD7BQAwvgMBALAFACHAAwIAsQUAIcEDIACyBQAhwgNAALMFACHDA0AAswUAIcQDQAC0BQAh0AMBALAFACHRAwEAsAUAIdIDAQCwBQAh0wMBALAFACHUAwEAwgUAIdUDAQCwBQAhjwQBAMIFACEFuwMAAPwFADC8AwAA5QIAEL0DAAD8BQAw9QMBALAFACGPBAEAsAUAIQa7AwAA_QUAMLwDAADPAgAQvQMAAP0FADC-AwEAsAUAIZAEAQCwBQAhkQQBALAFACEGuwMAAP4FADC8AwAAuQIAEL0DAAD-BQAwvgMBALAFACHVAwEAsAUAIdcDAQCwBQAhD7sDAAD_BQAwvAMAAKMCABC9AwAA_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-BAjMAwAAkwa-BCIUBAAAlwYAIAUAAJgGACAGAACZBgAgBwAAmgYAIBsAAOQFACC7AwAAlAYAMLwDAABtABC9AwAAlAYAML4DAQDGBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHXAwEAxgUAIfMDAACWBsAEIroEAQDGBQAhuwQgAMkFACG8BAEAyAUAIb4EAACVBr4EIsAEIADJBQAhBMUDAAAAvgQCxgMAAAC-BAjHAwAAAL4ECMwDAACTBr4EIgTFAwAAAMAEAsYDAAAAwAQIxwMAAADABAjMAwAAkQbABCID3AMAAAMAIN0DAAADACDeAwAAAwAgA9wDAAAHACDdAwAABwAg3gMAAAcAIBMDAAD2BQAguwMAAIgGADC8AwAACwAQvQMAAIgGADC-AwEAxgUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAIeADAQDGBQAhpQQBAMYFACGmBAEAxgUAIacEAQDGBQAhqAQBAMgFACGpBAEAxgUAIaoEAQDGBQAhqwQBAMYFACGsBAEAxgUAIccEAAALACDIBAAACwAgDQMAAPYFACAfAAD3BQAguwMAAPUFADC8AwAADQAQvQMAAPUFADC-AwEAxgUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIcQDQADLBQAh4AMBAMYFACHHBAAADQAgyAQAAA0AIA8dAACeBgAguwMAAJsGADC8AwAAWwAQvQMAAJsGADC-AwEAxgUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIeEDAQDGBQAh7gMAAJwG7gMi7wMBAMgFACHwAwEAyAUAIfEDEADgBQAh8wMAAJ0G8wMi9ANAAMsFACEExQMAAADuAwLGAwAAAO4DCMcDAAAA7gMIzAMAAOsF7gMiBMUDAAAA8wMCxgMAAADzAwjHAwAAAPMDCMwDAADpBfMDIh4DAAD2BQAgHAAApAYAIB4AAKEGACAfAACiBgAgIAAAowYAILsDAACfBgAwvAMAAFQAEL0DAACfBgAwvgMBAMYFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAId8DAQDIBQAh4AMBAMYFACHzAwAAoAb_AyL9AwEAxgUAIf8DEADgBQAhgAQQAOAFACGBBBAA4AUAIYIEEADgBQAhgwQQAOAFACGEBAEAxgUAIYUEAQDGBQAhhgQBAMYFACGHBAEAxgUAIYgEAQDIBQAhiQQBAMYFACHHBAAAVAAgyAQAAFQAIBwDAAD2BQAgHAAApAYAIB4AAKEGACAfAACiBgAgIAAAowYAILsDAACfBgAwvAMAAFQAEL0DAACfBgAwvgMBAMYFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAId8DAQDIBQAh4AMBAMYFACHzAwAAoAb_AyL9AwEAxgUAIf8DEADgBQAhgAQQAOAFACGBBBAA4AUAIYIEEADgBQAhgwQQAOAFACGEBAEAxgUAIYUEAQDGBQAhhgQBAMYFACGHBAEAxgUAIYgEAQDIBQAhiQQBAMYFACEExQMAAAD_AwLGAwAAAP8DCMcDAAAA_wMIzAMAAPIF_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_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_AwL9AwEAAAAB_wMQAAAAAYAEEAAAAAGBBBAAAAABggQQAAAAAYMEEAAAAAGEBAEAAAABhQQBAAAAAYYEAQAAAAGHBAEAAAABiAQBAAAAAYkEAQAAAAECAAAAVgAgLwAAvAcAIAMAAABWACAvAAC8BwAgMAAAlgcAIAEoAADOCwAwHAMAAPYFACAcAACkBgAgHgAAoQYAIB8AAKIGACAgAACjBgAguwMAAJ8GADC8AwAAVAAQvQMAAJ8GADC-AwEAAAABwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHfAwEAyAUAIeADAQDGBQAh8wMAAKAG_wMi_QMBAAAAAf8DEADgBQAhgAQQAOAFACGBBBAA4AUAIYIEEADgBQAhgwQQAOAFACGEBAEAxgUAIYUEAQDGBQAhhgQBAMYFACGHBAEAxgUAIYgEAQDIBQAhiQQBAMYFACECAAAAVgAgKAAAlgcAIAIAAACTBwAgKAAAlAcAIBe7AwAAkgcAMLwDAACTBwAQvQMAAJIHADC-AwEAxgUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIcQDQADLBQAh3wMBAMgFACHgAwEAxgUAIfMDAACgBv8DIv0DAQDGBQAh_wMQAOAFACGABBAA4AUAIYEEEADgBQAhggQQAOAFACGDBBAA4AUAIYQEAQDGBQAhhQQBAMYFACGGBAEAxgUAIYcEAQDGBQAhiAQBAMgFACGJBAEAxgUAIRe7AwAAkgcAMLwDAACTBwAQvQMAAJIHADC-AwEAxgUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIcQDQADLBQAh3wMBAMgFACHgAwEAxgUAIfMDAACgBv8DIv0DAQDGBQAh_wMQAOAFACGABBAA4AUAIYEEEADgBQAhggQQAOAFACGDBBAA4AUAIYQEAQDGBQAhhQQBAMYFACGGBAEAxgUAIYcEAQDGBQAhiAQBAMgFACGJBAEAxgUAIRO-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh4AMBANMGACHzAwAAlQf_AyL9AwEA0wYAIf8DEACGBwAhgAQQAIYHACGBBBAAhgcAIYIEEACGBwAhgwQQAIYHACGEBAEA0wYAIYUEAQDTBgAhhgQBANMGACGHBAEA0wYAIYgEAQDfBgAhiQQBANMGACEBzAQAAAD_AwIXAwAAlwcAIB4AAJgHACAfAACZBwAgIAAAmgcAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHgAwEA0wYAIfMDAACVB_8DIv0DAQDTBgAh_wMQAIYHACGABBAAhgcAIYEEEACGBwAhggQQAIYHACGDBBAAhgcAIYQEAQDTBgAhhQQBANMGACGGBAEA0wYAIYcEAQDTBgAhiAQBAN8GACGJBAEA0wYAIQUvAADCCwAgMAAAzAsAIMkEAADDCwAgygQAAMsLACDPBAAAAQAgBy8AALcHACAwAAC6BwAgyQQAALgHACDKBAAAuQcAIM0EAABPACDOBAAATwAgzwQAAFIAIAsvAACpBwAwMAAArgcAMMkEAACqBwAwygQAAKsHADDLBAAArAcAIMwEAACtBwAwzQQAAK0HADDOBAAArQcAMM8EAACtBwAw0AQAAK8HADDRBAAAsAcAMAsvAACbBwAwMAAAoAcAMMkEAACcBwAwygQAAJ0HADDLBAAAngcAIMwEAACfBwAwzQQAAJ8HADDOBAAAnwcAMM8EAACfBwAw0AQAAKEHADDRBAAAogcAMAq-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAAB7gMAAADuAwLvAwEAAAAB8AMBAAAAAfEDEAAAAAHzAwAAAPMDAvQDQAAAAAECAAAAXQAgLwAAqAcAIAMAAABdACAvAACoBwAgMAAApwcAIAEoAADKCwAwDx0AAJ4GACC7AwAAmwYAMLwDAABbABC9AwAAmwYAML4DAQAAAAHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHhAwEAxgUAIe4DAACcBu4DIu8DAQDIBQAh8AMBAAAAAfEDEADgBQAh8wMAAJ0G8wMi9ANAAMsFACECAAAAXQAgKAAApwcAIAIAAACjBwAgKAAApAcAIA67AwAAogcAMLwDAACjBwAQvQMAAKIHADC-AwEAxgUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIeEDAQDGBQAh7gMAAJwG7gMi7wMBAMgFACHwAwEAyAUAIfEDEADgBQAh8wMAAJ0G8wMi9ANAAMsFACEOuwMAAKIHADC8AwAAowcAEL0DAACiBwAwvgMBAMYFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHhAwEAxgUAIe4DAACcBu4DIu8DAQDIBQAh8AMBAMgFACHxAxAA4AUAIfMDAACdBvMDIvQDQADLBQAhCr4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAh7gMAAKUH7gMi7wMBAN8GACHwAwEA3wYAIfEDEACGBwAh8wMAAKYH8wMi9ANAANcGACEBzAQAAADuAwIBzAQAAADzAwIKvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHuAwAApQfuAyLvAwEA3wYAIfADAQDfBgAh8QMQAIYHACHzAwAApgfzAyL0A0AA1wYAIQq-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAAB7gMAAADuAwLvAwEAAAAB8AMBAAAAAfEDEAAAAAHzAwAAAPMDAvQDQAAAAAEMEwAAtgcAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB9QMBAAAAAfYDAQAAAAH3AwEAAAAB-AMQAAAAAfkDAgAAAAH6AxAAAAABAgAAAE0AIC8AALUHACADAAAATQAgLwAAtQcAIDAAALMHACABKAAAyQsAMBETAACoBgAgHQAAngYAILsDAACnBgAwvAMAAEsAEL0DAACnBgAwvgMBAAAAAcEDIADJBQAhwgNAAMoFACHDA0AAygUAIcQDQADLBQAh4QMBAMYFACH1AwEAxgUAIfYDAQDGBQAh9wMBAMYFACH4AxAA4AUAIfkDAgDHBQAh-gMQAOAFACECAAAATQAgKAAAswcAIAIAAACxBwAgKAAAsgcAIA-7AwAAsAcAMLwDAACxBwAQvQMAALAHADC-AwEAxgUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIcQDQADLBQAh4QMBAMYFACH1AwEAxgUAIfYDAQDGBQAh9wMBAMYFACH4AxAA4AUAIfkDAgDHBQAh-gMQAOAFACEPuwMAALAHADC8AwAAsQcAEL0DAACwBwAwvgMBAMYFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAIeEDAQDGBQAh9QMBAMYFACH2AwEAxgUAIfcDAQDGBQAh-AMQAOAFACH5AwIAxwUAIfoDEADgBQAhC74DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACH1AwEA0wYAIfYDAQDTBgAh9wMBANMGACH4AxAAhgcAIfkDAgDUBgAh-gMQAIYHACEMEwAAtAcAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACH1AwEA0wYAIfYDAQDTBgAh9wMBANMGACH4AxAAhgcAIfkDAgDUBgAh-gMQAIYHACEFLwAAxAsAIDAAAMcLACDJBAAAxQsAIMoEAADGCwAgzwQAACkAIAwTAAC2BwAgvgMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAH1AwEAAAAB9gMBAAAAAfcDAQAAAAH4AxAAAAAB-QMCAAAAAfoDEAAAAAEDLwAAxAsAIMkEAADFCwAgzwQAACkAIAUcAAD-BgAgvgMBAAAAAcIDQAAAAAHfAwEAAAAB4AMBAAAAAQIAAABSACAvAAC3BwAgAwAAAE8AIC8AALcHACAwAAC7BwAgBwAAAE8AIBwAAPwGACAoAAC7BwAgvgMBANMGACHCA0AA1gYAId8DAQDTBgAh4AMBANMGACEFHAAA_AYAIL4DAQDTBgAhwgNAANYGACHfAwEA0wYAIeADAQDTBgAhFwMAAL0HACAeAAC-BwAgHwAAvwcAICAAAMAHACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAeADAQAAAAHzAwAAAP8DAv0DAQAAAAH_AxAAAAABgAQQAAAAAYEEEAAAAAGCBBAAAAABgwQQAAAAAYQEAQAAAAGFBAEAAAABhgQBAAAAAYcEAQAAAAGIBAEAAAABiQQBAAAAAQMvAADCCwAgyQQAAMMLACDPBAAAAQAgAy8AALcHACDJBAAAuAcAIM8EAABSACAELwAAqQcAMMkEAACqBwAwywQAAKwHACDPBAAArQcAMAQvAACbBwAwyQQAAJwHADDLBAAAngcAIM8EAACfBwAwBR0AAP8GACC-AwEAAAABwgNAAAAAAeADAQAAAAHhAwEAAAABAgAAAFIAIC8AAMwHACADAAAAUgAgLwAAzAcAIDAAAMsHACABKAAAwQsAMAocAACmBgAgHQAAngYAILsDAAClBgAwvAMAAE8AEL0DAAClBgAwvgMBAAAAAcIDQADKBQAh3wMBAMYFACHgAwEAxgUAIeEDAQAAAAECAAAAUgAgKAAAywcAIAIAAADJBwAgKAAAygcAIAi7AwAAyAcAMLwDAADJBwAQvQMAAMgHADC-AwEAxgUAIcIDQADKBQAh3wMBAMYFACHgAwEAxgUAIeEDAQDGBQAhCLsDAADIBwAwvAMAAMkHABC9AwAAyAcAML4DAQDGBQAhwgNAAMoFACHfAwEAxgUAIeADAQDGBQAh4QMBAMYFACEEvgMBANMGACHCA0AA1gYAIeADAQDTBgAh4QMBANMGACEFHQAA_QYAIL4DAQDTBgAhwgNAANYGACHgAwEA0wYAIeEDAQDTBgAhBR0AAP8GACC-AwEAAAABwgNAAAAAAeADAQAAAAHhAwEAAAABBC8AAMEHADDJBAAAwgcAMMsEAADEBwAgzwQAAMUHADAELwAAiwcAMMkEAACMBwAwywQAAI4HACDPBAAAjwcAMAAAAAAAAAAFLwAAvAsAIDAAAL8LACDJBAAAvQsAIMoEAAC-CwAgzwQAAFYAIAMvAAC8CwAgyQQAAL0LACDPBAAAVgAgAAAAAAAFLwAAtwsAIDAAALoLACDJBAAAuAsAIMoEAAC5CwAgzwQAAFYAIAMvAAC3CwAgyQQAALgLACDPBAAAVgAgAAAAAAAAAAAAAAcvAACyCwAgMAAAtQsAIMkEAACzCwAgygQAALQLACDNBAAAXwAgzgQAAF8AIM8EAACjBAAgAy8AALILACDJBAAAswsAIM8EAACjBAAgAAAAAAAFLwAAqgsAIDAAALALACDJBAAAqwsAIMoEAACvCwAgzwQAAJgDACAFLwAAqAsAIDAAAK0LACDJBAAAqQsAIMoEAACsCwAgzwQAACkAIAMvAACqCwAgyQQAAKsLACDPBAAAmAMAIAMvAACoCwAgyQQAAKkLACDPBAAAKQAgAAAABS8AAKILACAwAACmCwAgyQQAAKMLACDKBAAApQsAIM8EAAABACALLwAA-QcAMDAAAP4HADDJBAAA-gcAMMoEAAD7BwAwywQAAPwHACDMBAAA_QcAMM0EAAD9BwAwzgQAAP0HADDPBAAA_QcAMNAEAAD_BwAw0QQAAIAIADAIEwAA8wcAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB9QMBAAAAAfkDAgAAAAECAAAAEQAgLwAAhAgAIAMAAAARACAvAACECAAgMAAAgwgAIAEoAACkCwAwDgcAAMoGACATAACoBgAguwMAAMkGADC8AwAADwAQvQMAAMkGADC-AwEAAAABwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACH1AwEAxgUAIfkDAgDHBQAhigQBAMYFACHGBAAAyAYAIAIAAAARACAoAACDCAAgAgAAAIEIACAoAACCCAAgC7sDAACACAAwvAMAAIEIABC9AwAAgAgAML4DAQDGBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACH1AwEAxgUAIfkDAgDHBQAhigQBAMYFACELuwMAAIAIADC8AwAAgQgAEL0DAACACAAwvgMBAMYFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAIfUDAQDGBQAh-QMCAMcFACGKBAEAxgUAIQe-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh9QMBANMGACH5AwIA1AYAIQgTAADxBwAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIfUDAQDTBgAh-QMCANQGACEIEwAA8wcAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB9QMBAAAAAfkDAgAAAAEDLwAAogsAIMkEAACjCwAgzwQAAAEAIAQvAAD5BwAwyQQAAPoHADDLBAAA_AcAIM8EAAD9BwAwBwQAALkKACAFAAC6CgAgBgAAuwoAIAcAALwKACAbAADQBwAgxAMAAM0GACC8BAAAzQYAIAAAAAALLwAAjQgAMDAAAJIIADDJBAAAjggAMMoEAACPCAAwywQAAJAIACDMBAAAkQgAMM0EAACRCAAwzgQAAJEIADDPBAAAkQgAMNAEAACTCAAw0QQAAJQIADASCwAAnAkAIA8AAJ0JACAVAACeCQAgFwAAnwkAIBgAAKAJACC-AwEAAAABvwMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAHXAwEAAAAB2AMBAAAAAdkDAQAAAAHzAwAAAJ4EAp4EAQAAAAGfBCAAAAABoAQgAAAAAQIAAAAaACAvAACbCQAgAwAAABoAIC8AAJsJACAwAACYCAAgASgAAKELADAXCwAAvgYAIA4AAMEGACAPAADCBgAgFQAAtwYAIBcAAM8FACAYAADDBgAguwMAAL8GADC8AwAAGAAQvQMAAL8GADC-AwEAAAABvwMBAMYFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAIdcDAQDGBQAh2AMBAAAAAdkDAQDIBQAh8wMAAMAGngQinAQBAMgFACGeBAEAyAUAIZ8EIADJBQAhoAQgAMkFACECAAAAGgAgKAAAmAgAIAIAAACVCAAgKAAAlggAIBG7AwAAlAgAMLwDAACVCAAQvQMAAJQIADC-AwEAxgUAIb8DAQDGBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHXAwEAxgUAIdgDAQDGBQAh2QMBAMgFACHzAwAAwAaeBCKcBAEAyAUAIZ4EAQDIBQAhnwQgAMkFACGgBCAAyQUAIRG7AwAAlAgAMLwDAACVCAAQvQMAAJQIADC-AwEAxgUAIb8DAQDGBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHXAwEAxgUAIdgDAQDGBQAh2QMBAMgFACHzAwAAwAaeBCKcBAEAyAUAIZ4EAQDIBQAhnwQgAMkFACGgBCAAyQUAIQ2-AwEA0wYAIb8DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIdgDAQDTBgAh2QMBAN8GACHzAwAAlwieBCKeBAEA3wYAIZ8EIADVBgAhoAQgANUGACEBzAQAAACeBAISCwAAmQgAIA8AAJoIACAVAACbCAAgFwAAnAgAIBgAAJ0IACC-AwEA0wYAIb8DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIdgDAQDTBgAh2QMBAN8GACHzAwAAlwieBCKeBAEA3wYAIZ8EIADVBgAhoAQgANUGACEFLwAA_goAIDAAAJ8LACDJBAAA_woAIMoEAACeCwAgzwQAABYAIAsvAADsCAAwMAAA8QgAMMkEAADtCAAwygQAAO4IADDLBAAA7wgAIMwEAADwCAAwzQQAAPAIADDOBAAA8AgAMM8EAADwCAAw0AQAAPIIADDRBAAA8wgAMAsvAADhCAAwMAAA5QgAMMkEAADiCAAwygQAAOMIADDLBAAA5AgAIMwEAAC7CAAwzQQAALsIADDOBAAAuwgAMM8EAAC7CAAw0AQAAOYIADDRBAAAvggAMAsvAADYCAAwMAAA3AgAMMkEAADZCAAwygQAANoIADDLBAAA2wgAIMwEAADvBgAwzQQAAO8GADDOBAAA7wYAMM8EAADvBgAw0AQAAN0IADDRBAAA8gYAMAsvAACeCAAwMAAAowgAMMkEAACfCAAwygQAAKAIADDLBAAAoQgAIMwEAACiCAAwzQQAAKIIADDOBAAAoggAMM8EAACiCAAw0AQAAKQIADDRBAAApQgAMAMRAADXCAAgvgMBAAAAAdcDAQAAAAECAAAARAAgLwAA1ggAIAMAAABEACAvAADWCAAgMAAAqAgAIAEoAACdCwAwCRAAAKsGACARAACsBgAguwMAAKoGADC8AwAAQgAQvQMAAKoGADC-AwEAAAAB1QMBAMYFACHXAwEAxgUAIcEEAACpBgAgAgAAAEQAICgAAKgIACACAAAApggAICgAAKcIACAGuwMAAKUIADC8AwAApggAEL0DAAClCAAwvgMBAMYFACHVAwEAxgUAIdcDAQDGBQAhBrsDAAClCAAwvAMAAKYIABC9AwAApQgAML4DAQDGBQAh1QMBAMYFACHXAwEAxgUAIQK-AwEA0wYAIdcDAQDTBgAhAxEAAKkIACC-AwEA0wYAIdcDAQDTBgAhCy8AAKoIADAwAACvCAAwyQQAAKsIADDKBAAArAgAMMsEAACtCAAgzAQAAK4IADDNBAAArggAMM4EAACuCAAwzwQAAK4IADDQBAAAsAgAMNEEAACxCAAwBA8AANQIACAVAADVCAAgvgMBAAAAAZEEAQAAAAECAAAAMgAgLwAA0wgAIAMAAAAyACAvAADTCAAgMAAAtAgAIAEoAACcCwAwCg8AALYGACASAAC1BgAgFQAAtwYAILsDAAC0BgAwvAMAAC8AEL0DAAC0BgAwvgMBAAAAAZAEAQDGBQAhkQQBAMYFACHEBAAAswYAIAIAAAAyACAoAAC0CAAgAgAAALIIACAoAACzCAAgBrsDAACxCAAwvAMAALIIABC9AwAAsQgAML4DAQDGBQAhkAQBAMYFACGRBAEAxgUAIQa7AwAAsQgAMLwDAACyCAAQvQMAALEIADC-AwEAxgUAIZAEAQDGBQAhkQQBAMYFACECvgMBANMGACGRBAEA0wYAIQQPAAC1CAAgFQAAtggAIL4DAQDTBgAhkQQBANMGACELLwAAxQgAMDAAAMoIADDJBAAAxggAMMoEAADHCAAwywQAAMgIACDMBAAAyQgAMM0EAADJCAAwzgQAAMkIADDPBAAAyQgAMNAEAADLCAAw0QQAAMwIADALLwAAtwgAMDAAALwIADDJBAAAuAgAMMoEAAC5CAAwywQAALoIACDMBAAAuwgAMM0EAAC7CAAwzgQAALsIADDPBAAAuwgAMNAEAAC9CAAw0QQAAL4IADANEAAAxAgAIL4DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdADAQAAAAHRAwEAAAAB0gMBAAAAAdMDAQAAAAHUAwEAAAAB1QMBAAAAAQIAAAAtACAvAADDCAAgAwAAAC0AIC8AAMMIACAwAADBCAAgASgAAJsLADASEAAAqwYAIBQAALkGACC7AwAAuAYAMLwDAAArABC9AwAAuAYAML4DAQAAAAHAAwIAxwUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIcQDQADLBQAh0AMBAMYFACHRAwEAxgUAIdIDAQDGBQAh0wMBAMYFACHUAwEAyAUAIdUDAQDGBQAhjwQBAMgFACECAAAALQAgKAAAwQgAIAIAAAC_CAAgKAAAwAgAIBC7AwAAvggAMLwDAAC_CAAQvQMAAL4IADC-AwEAxgUAIcADAgDHBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHQAwEAxgUAIdEDAQDGBQAh0gMBAMYFACHTAwEAxgUAIdQDAQDIBQAh1QMBAMYFACGPBAEAyAUAIRC7AwAAvggAMLwDAAC_CAAQvQMAAL4IADC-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-7AwAA8wgAMLwDAAD0CAAQvQMAAPMIADC-AwEAxgUAIcADAgDHBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACHVAwEAxgUAIfcDAQDGBQAhkgQQAOAFACGTBBAA4QUAIZQEAgDHBQAhlQQAALwGACAPuwMAAPMIADC8AwAA9AgAEL0DAADzCAAwvgMBAMYFACHAAwIAxwUAIcEDIADJBQAhwgNAAMoFACHDA0AAygUAIcQDQADLBQAh1QMBAMYFACH3AwEAxgUAIZIEEADgBQAhkwQQAOEFACGUBAIAxwUAIZUEAAC8BgAgC74DAQDTBgAhwAMCANQGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIfcDAQDTBgAhkgQQAIYHACGTBBAAhwcAIZQEAgDUBgAhlQSAAAAAAQ4ZAAD3CAAgIQAA-AgAICIAAPkIACC-AwEA0wYAIcADAgDUBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACH3AwEA0wYAIZIEEACGBwAhkwQQAIcHACGUBAIA1AYAIZUEgAAAAAELLwAAjgkAMDAAAJIJADDJBAAAjwkAMMoEAACQCQAwywQAAJEJACDMBAAA_QcAMM0EAAD9BwAwzgQAAP0HADDPBAAA_QcAMNAEAACTCQAw0QQAAIAIADALLwAAhQkAMDAAAIkJADDJBAAAhgkAMMoEAACHCQAwywQAAIgJACDMBAAArQcAMM0EAACtBwAwzgQAAK0HADDPBAAArQcAMNAEAACKCQAw0QQAALAHADALLwAA-ggAMDAAAP4IADDJBAAA-wgAMMoEAAD8CAAwywQAAP0IACDMBAAAyQgAMM0EAADJCAAwzgQAAMkIADDPBAAAyQgAMNAEAAD_CAAw0QQAAMwIADACFAAAhAkAII8EAQAAAAECAAAANwAgLwAAgwkAIAMAAAA3ACAvAACDCQAgMAAAgQkAIAEoAACHCwAwAgAAADcAICgAAIEJACACAAAAzQgAICgAAIAJACABjwQBANMGACECFAAAggkAII8EAQDTBgAhBS8AAIILACAwAACFCwAgyQQAAIMLACDKBAAAhAsAIM8EAAAyACACFAAAhAkAII8EAQAAAAEDLwAAggsAIMkEAACDCwAgzwQAADIAIAwdAADeBwAgvgMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAHhAwEAAAAB9gMBAAAAAfcDAQAAAAH4AxAAAAAB-QMCAAAAAfoDEAAAAAECAAAATQAgLwAAjQkAIAMAAABNACAvAACNCQAgMAAAjAkAIAEoAACBCwAwAgAAAE0AICgAAIwJACACAAAAsQcAICgAAIsJACALvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIeEDAQDTBgAh9gMBANMGACH3AwEA0wYAIfgDEACGBwAh-QMCANQGACH6AxAAhgcAIQwdAADdBwAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIeEDAQDTBgAh9gMBANMGACH3AwEA0wYAIfgDEACGBwAh-QMCANQGACH6AxAAhgcAIQwdAADeBwAgvgMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAHhAwEAAAAB9gMBAAAAAfcDAQAAAAH4AxAAAAAB-QMCAAAAAfoDEAAAAAEIBwAA8gcAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB-QMCAAAAAYoEAQAAAAECAAAAEQAgLwAAlgkAIAMAAAARACAvAACWCQAgMAAAlQkAIAEoAACACwAwAgAAABEAICgAAJUJACACAAAAgQgAICgAAJQJACAHvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIfkDAgDUBgAhigQBANMGACEIBwAA8AcAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACH5AwIA1AYAIYoEAQDTBgAhCAcAAPIHACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAfkDAgAAAAGKBAEAAAABDhkAAJgJACAhAACZCQAgIgAAmgkAIL4DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAfcDAQAAAAGSBBAAAAABkwQQAAAAAZQEAgAAAAGVBIAAAAABBC8AAI4JADDJBAAAjwkAMMsEAACRCQAgzwQAAP0HADAELwAAhQkAMMkEAACGCQAwywQAAIgJACDPBAAArQcAMAQvAAD6CAAwyQQAAPsIADDLBAAA_QgAIM8EAADJCAAwEgsAAJwJACAPAACdCQAgFQAAngkAIBcAAJ8JACAYAACgCQAgvgMBAAAAAb8DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB1wMBAAAAAdgDAQAAAAHZAwEAAAAB8wMAAACeBAKeBAEAAAABnwQgAAAAAaAEIAAAAAEDLwAA_goAIMkEAAD_CgAgzwQAABYAIAQvAADsCAAwyQQAAO0IADDLBAAA7wgAIM8EAADwCAAwBC8AAOEIADDJBAAA4ggAMMsEAADkCAAgzwQAALsIADAELwAA2AgAMMkEAADZCAAwywQAANsIACDPBAAA7wYAMAQvAACeCAAwyQQAAJ8IADDLBAAAoQgAIM8EAACiCAAwBC8AAI0IADDJBAAAjggAMMsEAACQCAAgzwQAAJEIADAAAAAAAAAAAAAAAAAFLwAA-QoAIDAAAPwKACDJBAAA-goAIMoEAAD7CgAgzwQAAEQAIAMvAAD5CgAgyQQAAPoKACDPBAAARAAgAAAABS8AAPQKACAwAAD3CgAgyQQAAPUKACDKBAAA9goAIM8EAAAaACADLwAA9AoAIMkEAAD1CgAgzwQAABoAIAAAAAAABS8AAO8KACAwAADyCgAgyQQAAPAKACDKBAAA8QoAIM8EAAAaACADLwAA7woAIMkEAADwCgAgzwQAABoAIAAAAAcvAADqCgAgMAAA7QoAIMkEAADrCgAgygQAAOwKACDNBAAAIwAgzgQAACMAIM8EAACAAwAgAy8AAOoKACDJBAAA6woAIM8EAACAAwAgAAAABy8AAOIKACAwAADoCgAgyQQAAOMKACDKBAAA5woAIM0EAAATACDOBAAAEwAgzwQAABYAIAsvAADdCQAwMAAA4gkAMMkEAADeCQAwygQAAN8JADDLBAAA4AkAIMwEAADhCQAwzQQAAOEJADDOBAAA4QkAMM8EAADhCQAw0AQAAOMJADDRBAAA5AkAMAsvAADUCQAwMAAA2AkAMMkEAADVCQAwygQAANYJADDLBAAA1wkAIMwEAACRCAAwzQQAAJEIADDOBAAAkQgAMM8EAACRCAAw0AQAANkJADDRBAAAlAgAMAsvAADICQAwMAAAzQkAMMkEAADJCQAwygQAAMoJADDLBAAAywkAIMwEAADMCQAwzQQAAMwJADDOBAAAzAkAMM8EAADMCQAw0AQAAM4JADDRBAAAzwkAMAa-AwEAAAABwAMCAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAECAAAAHgAgLwAA0wkAIAMAAAAeACAvAADTCQAgMAAA0gkAIAEoAADmCgAwCwsAAL4GACC7AwAAvQYAMLwDAAAcABC9AwAAvQYAML4DAQAAAAG_AwEAxgUAIcADAgDHBQAhwQMgAMkFACHCA0AAygUAIcMDQADKBQAhxANAAMsFACECAAAAHgAgKAAA0gkAIAIAAADQCQAgKAAA0QkAIAq7AwAAzwkAMLwDAADQCQAQvQMAAM8JADC-AwEAxgUAIb8DAQDGBQAhwAMCAMcFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAIQq7AwAAzwkAMLwDAADQCQAQvQMAAM8JADC-AwEAxgUAIb8DAQDGBQAhwAMCAMcFACHBAyAAyQUAIcIDQADKBQAhwwNAAMoFACHEA0AAywUAIQa-AwEA0wYAIcADAgDUBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACEGvgMBANMGACHAAwIA1AYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAhBr4DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAARIOAADACQAgDwAAnQkAIBUAAJ4JACAXAACfCQAgGAAAoAkAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB1wMBAAAAAdgDAQAAAAHZAwEAAAAB8wMAAACeBAKcBAEAAAABngQBAAAAAZ8EIAAAAAGgBCAAAAABAgAAABoAIC8AANwJACADAAAAGgAgLwAA3AkAIDAAANsJACABKAAA5QoAMAIAAAAaACAoAADbCQAgAgAAAJUIACAoAADaCQAgDb4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIdgDAQDTBgAh2QMBAN8GACHzAwAAlwieBCKcBAEA3wYAIZ4EAQDfBgAhnwQgANUGACGgBCAA1QYAIRIOAAC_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_BwAgIAAAwAcAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB3wMBAAAAAfMDAAAA_wMC_QMBAAAAAf8DEAAAAAGABBAAAAABgQQQAAAAAYIEEAAAAAGDBBAAAAABhAQBAAAAAYUEAQAAAAGGBAEAAAABhwQBAAAAAYgEAQAAAAGJBAEAAAABAgAAAFYAIC8AAJEKACADAAAAVgAgLwAAkQoAIDAAAJAKACABKAAA0goAMAIAAABWACAoAACQCgAgAgAAAJMHACAoAACPCgAgE74DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHfAwEA3wYAIfMDAACVB_8DIv0DAQDTBgAh_wMQAIYHACGABBAAhgcAIYEEEACGBwAhggQQAIYHACGDBBAAhgcAIYQEAQDTBgAhhQQBANMGACGGBAEA0wYAIYcEAQDTBgAhiAQBAN8GACGJBAEA0wYAIRccAADpBwAgHgAAmAcAIB8AAJkHACAgAACaBwAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAId8DAQDfBgAh8wMAAJUH_wMi_QMBANMGACH_AxAAhgcAIYAEEACGBwAhgQQQAIYHACGCBBAAhgcAIYMEEACGBwAhhAQBANMGACGFBAEA0wYAIYYEAQDTBgAhhwQBANMGACGIBAEA3wYAIYkEAQDTBgAhFxwAAOoHACAeAAC-BwAgHwAAvwcAICAAAMAHACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAd8DAQAAAAHzAwAAAP8DAv0DAQAAAAH_AxAAAAABgAQQAAAAAYEEEAAAAAGCBBAAAAABgwQQAAAAAYQEAQAAAAGFBAEAAAABhgQBAAAAAYcEAQAAAAGIBAEAAAABiQQBAAAAAQYfAACGCAAgvgMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAECAAAAmAMAIC8AAJIKACADAAAADQAgLwAAkgoAIDAAAJYKACAIAAAADQAgHwAA-AcAICgAAJYKACC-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_CgAgIAAAwAoAIMQDAADNBgAg3wMAAM0GACCIBAAAzQYAIAIcAADBCgAgHQAAvQoAIAAACBoAAM8HACAbAADQBwAgxAMAAM0GACDZAwAAzQYAIOYDAADNBgAg5wMAAM0GACDoAwAAzQYAIOkDAADNBgAgBhAAAMMKACAZAACICAAgIQAAvwoAICIAAMgKACDEAwAAzQYAIJMEAADNBgAgCgsAAMoKACAOAADLCgAgDwAAzAoAIBUAAMkKACAXAAD4BgAgGAAAzQoAIMQDAADNBgAg2QMAAM0GACCcBAAAzQYAIJ4EAADNBgAgAAMKAAD4BgAg2QMAAM0GACDaAwAAzQYAIAMPAADICgAgEgAAxwoAIBUAAMkKACACEAAAwwoAIBEAAMQKACAAAAoIAADKCgAgCQAAzgoAIAoAAKIJACAMAADPCgAgxAMAAM0GACDaAwAAzQYAIKEEAADNBgAgogQAAM0GACCjBAAAzQYAIKQEAADNBgAgBwoAAKIJACDEAwAAzQYAINkDAADNBgAgiwQAAM0GACCMBAAAzQYAII0EAADNBgAgjgQAAM0GACAAAAAAB74DAQAAAAHCA0AAAAABwwNAAAAAAewDQAAAAAG3BAEAAAABuAQBAAAAAbkEAQAAAAEMvgMBAAAAAcIDQAAAAAHDA0AAAAABrgQBAAAAAa8EAQAAAAGwBAEAAAABsQQBAAAAAbIEAQAAAAGzBEAAAAABtARAAAAAAbUEAQAAAAG2BAEAAAABE74DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB3wMBAAAAAfMDAAAA_wMC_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_AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh1wMBANMGACHYAwEA0wYAIdkDAQDfBgAh8wMAAJcIngQinAQBAN8GACGeBAEA3wYAIZ8EIADVBgAhoAQgANUGACETCwAAmQgAIA4AAL8JACAPAACaCAAgFQAAmwgAIBcAAJwIACC-AwEA0wYAIb8DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIdgDAQDTBgAh2QMBAN8GACHzAwAAlwieBCKcBAEA3wYAIZ4EAQDfBgAhnwQgANUGACGgBCAA1QYAIQQQAAC0CQAgvgMBAAAAAdUDAQAAAAHXAwEAAAABAgAAAEQAIC8AAPkKACADAAAAQgAgLwAA-QoAIDAAAP0KACAGAAAAQgAgEAAAswkAICgAAP0KACC-AwEA0wYAIdUDAQDTBgAh1wMBANMGACEEEAAAswkAIL4DAQDTBgAh1QMBANMGACHXAwEA0wYAIQ8IAADsCQAgCQAA6QkAIAwAAOsJACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdcDAQAAAAHYAwEAAAAB2gMBAAAAAaEEAQAAAAGiBAEAAAABowQBAAAAAaQEAQAAAAECAAAAFgAgLwAA_goAIAe-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAfkDAgAAAAGKBAEAAAABC74DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB4QMBAAAAAfYDAQAAAAH3AwEAAAAB-AMQAAAAAfkDAgAAAAH6AxAAAAABBRIAAK8JACAVAADVCAAgvgMBAAAAAZAEAQAAAAGRBAEAAAABAgAAADIAIC8AAIILACADAAAALwAgLwAAggsAIDAAAIYLACAHAAAALwAgEgAArgkAIBUAALYIACAoAACGCwAgvgMBANMGACGQBAEA0wYAIZEEAQDTBgAhBRIAAK4JACAVAAC2CAAgvgMBANMGACGQBAEA0wYAIZEEAQDTBgAhAY8EAQAAAAELvgMBAAAAAcADAgAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB9wMBAAAAAZIEEAAAAAGTBBAAAAABlAQCAAAAAZUEgAAAAAEFDwAA1AgAIBIAAK8JACC-AwEAAAABkAQBAAAAAZEEAQAAAAECAAAAMgAgLwAAiQsAIAMAAAAvACAvAACJCwAgMAAAjQsAIAcAAAAvACAPAAC1CAAgEgAArgkAICgAAI0LACC-AwEA0wYAIZAEAQDTBgAhkQQBANMGACEFDwAAtQgAIBIAAK4JACC-AwEA0wYAIZAEAQDTBgAhkQQBANMGACEMvgMBAAAAAcADAgAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB0AMBAAAAAdEDAQAAAAHSAwEAAAAB0wMBAAAAAdQDAQAAAAGPBAEAAAABAsIDQAAAAAHWAwEAAAABDxAAALsJACAZAACYCQAgIQAAmQkAIL4DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdUDAQAAAAH3AwEAAAABkgQQAAAAAZMEEAAAAAGUBAIAAAABlQSAAAAAAQIAAAApACAvAACQCwAgAwAAACcAIC8AAJALACAwAACUCwAgEQAAACcAIBAAALoJACAZAAD3CAAgIQAA-AgAICgAAJQLACC-AwEA0wYAIcADAgDUBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHVAwEA0wYAIfcDAQDTBgAhkgQQAIYHACGTBBAAhwcAIZQEAgDUBgAhlQSAAAAAAQ8QAAC6CQAgGQAA9wgAICEAAPgIACC-AwEA0wYAIcADAgDUBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHVAwEA0wYAIfcDAQDTBgAhkgQQAIYHACGTBBAAhwcAIZQEAgDUBgAhlQSAAAAAAQH1AwEAAAABEwsAAJwJACAOAADACQAgDwAAnQkAIBcAAJ8JACAYAACgCQAgvgMBAAAAAb8DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB1wMBAAAAAdgDAQAAAAHZAwEAAAAB8wMAAACeBAKcBAEAAAABngQBAAAAAZ8EIAAAAAGgBCAAAAABAgAAABoAIC8AAJYLACADAAAAGAAgLwAAlgsAIDAAAJoLACAVAAAAGAAgCwAAmQgAIA4AAL8JACAPAACaCAAgFwAAnAgAIBgAAJ0IACAoAACaCwAgvgMBANMGACG_AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh1wMBANMGACHYAwEA0wYAIdkDAQDfBgAh8wMAAJcIngQinAQBAN8GACGeBAEA3wYAIZ8EIADVBgAhoAQgANUGACETCwAAmQgAIA4AAL8JACAPAACaCAAgFwAAnAgAIBgAAJ0IACC-AwEA0wYAIb8DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIdgDAQDTBgAh2QMBAN8GACHzAwAAlwieBCKcBAEA3wYAIZ4EAQDfBgAhnwQgANUGACGgBCAA1QYAIQy-AwEAAAABwAMCAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAHQAwEAAAAB0QMBAAAAAdIDAQAAAAHTAwEAAAAB1AMBAAAAAdUDAQAAAAECvgMBAAAAAZEEAQAAAAECvgMBAAAAAdcDAQAAAAEDAAAAEwAgLwAA_goAIDAAAKALACARAAAAEwAgCAAAxAkAIAkAAMUJACAMAADHCQAgKAAAoAsAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIdgDAQDTBgAh2gMBAN8GACGhBAEA3wYAIaIEAQDfBgAhowQBAN8GACGkBAEA3wYAIQ8IAADECQAgCQAAxQkAIAwAAMcJACC-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh1wMBANMGACHYAwEA0wYAIdoDAQDfBgAhoQQBAN8GACGiBAEA3wYAIaMEAQDfBgAhpAQBAN8GACENvgMBAAAAAb8DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB1wMBAAAAAdgDAQAAAAHZAwEAAAAB8wMAAACeBAKeBAEAAAABnwQgAAAAAaAEIAAAAAEQBAAAtAoAIAUAALUKACAGAAC2CgAgGwAAuAoAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB1wMBAAAAAfMDAAAAwAQCugQBAAAAAbsEIAAAAAG8BAEAAAABvgQAAAC-BALABCAAAAABAgAAAAEAIC8AAKILACAHvgMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAH1AwEAAAAB-QMCAAAAAQMAAABtACAvAACiCwAgMAAApwsAIBIAAABtACAEAACECgAgBQAAhQoAIAYAAIYKACAbAACICgAgKAAApwsAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIfMDAACDCsAEIroEAQDTBgAhuwQgANUGACG8BAEA3wYAIb4EAACCCr4EIsAEIADVBgAhEAQAAIQKACAFAACFCgAgBgAAhgoAIBsAAIgKACC-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh1wMBANMGACHzAwAAgwrABCK6BAEA0wYAIbsEIADVBgAhvAQBAN8GACG-BAAAggq-BCLABCAA1QYAIQ8QAAC7CQAgIQAAmQkAICIAAJoJACC-AwEAAAABwAMCAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAHVAwEAAAAB9wMBAAAAAZIEEAAAAAGTBBAAAAABlAQCAAAAAZUEgAAAAAECAAAAKQAgLwAAqAsAIAcDAACFCAAgvgMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAHgAwEAAAABAgAAAJgDACAvAACqCwAgAwAAACcAIC8AAKgLACAwAACuCwAgEQAAACcAIBAAALoJACAhAAD4CAAgIgAA-QgAICgAAK4LACC-AwEA0wYAIcADAgDUBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHVAwEA0wYAIfcDAQDTBgAhkgQQAIYHACGTBBAAhwcAIZQEAgDUBgAhlQSAAAAAAQ8QAAC6CQAgIQAA-AgAICIAAPkIACC-AwEA0wYAIcADAgDUBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHVAwEA0wYAIfcDAQDTBgAhkgQQAIYHACGTBBAAhwcAIZQEAgDUBgAhlQSAAAAAAQMAAAANACAvAACqCwAgMAAAsQsAIAkAAAANACADAAD3BwAgKAAAsQsAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHgAwEA0wYAIQcDAAD3BwAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIeADAQDTBgAhEhoAAM0HACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdkDAQAAAAHbAyAAAAAB4gMBAAAAAeQDAAAA5AMC5QMQAAAAAeYDEAAAAAHnAxAAAAAB6AMCAAAAAekDAgAAAAHqAwIAAAAB6wNAAAAAAewDQAAAAAECAAAAowQAIC8AALILACADAAAAXwAgLwAAsgsAIDAAALYLACAUAAAAXwAgGgAAiQcAICgAALYLACC-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh2QMBAN8GACHbAyAA1QYAIeIDAQDTBgAh5AMAAIUH5AMi5QMQAIYHACHmAxAAhwcAIecDEACHBwAh6AMCAIgHACHpAwIAiAcAIeoDAgDUBgAh6wNAANYGACHsA0AA1gYAIRIaAACJBwAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIdkDAQDfBgAh2wMgANUGACHiAwEA0wYAIeQDAACFB-QDIuUDEACGBwAh5gMQAIcHACHnAxAAhwcAIegDAgCIBwAh6QMCAIgHACHqAwIA1AYAIesDQADWBgAh7ANAANYGACEYAwAAvQcAIBwAAOoHACAeAAC-BwAgIAAAwAcAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB3wMBAAAAAeADAQAAAAHzAwAAAP8DAv0DAQAAAAH_AxAAAAABgAQQAAAAAYEEEAAAAAGCBBAAAAABgwQQAAAAAYQEAQAAAAGFBAEAAAABhgQBAAAAAYcEAQAAAAGIBAEAAAABiQQBAAAAAQIAAABWACAvAAC3CwAgAwAAAFQAIC8AALcLACAwAAC7CwAgGgAAAFQAIAMAAJcHACAcAADpBwAgHgAAmAcAICAAAJoHACAoAAC7CwAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAId8DAQDfBgAh4AMBANMGACHzAwAAlQf_AyL9AwEA0wYAIf8DEACGBwAhgAQQAIYHACGBBBAAhgcAIYIEEACGBwAhgwQQAIYHACGEBAEA0wYAIYUEAQDTBgAhhgQBANMGACGHBAEA0wYAIYgEAQDfBgAhiQQBANMGACEYAwAAlwcAIBwAAOkHACAeAACYBwAgIAAAmgcAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHfAwEA3wYAIeADAQDTBgAh8wMAAJUH_wMi_QMBANMGACH_AxAAhgcAIYAEEACGBwAhgQQQAIYHACGCBBAAhgcAIYMEEACGBwAhhAQBANMGACGFBAEA0wYAIYYEAQDTBgAhhwQBANMGACGIBAEA3wYAIYkEAQDTBgAhGAMAAL0HACAcAADqBwAgHgAAvgcAIB8AAL8HACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAd8DAQAAAAHgAwEAAAAB8wMAAAD_AwL9AwEAAAAB_wMQAAAAAYAEEAAAAAGBBBAAAAABggQQAAAAAYMEEAAAAAGEBAEAAAABhQQBAAAAAYYEAQAAAAGHBAEAAAABiAQBAAAAAYkEAQAAAAECAAAAVgAgLwAAvAsAIAMAAABUACAvAAC8CwAgMAAAwAsAIBoAAABUACADAACXBwAgHAAA6QcAIB4AAJgHACAfAACZBwAgKAAAwAsAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHfAwEA3wYAIeADAQDTBgAh8wMAAJUH_wMi_QMBANMGACH_AxAAhgcAIYAEEACGBwAhgQQQAIYHACGCBBAAhgcAIYMEEACGBwAhhAQBANMGACGFBAEA0wYAIYYEAQDTBgAhhwQBANMGACGIBAEA3wYAIYkEAQDTBgAhGAMAAJcHACAcAADpBwAgHgAAmAcAIB8AAJkHACC-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh3wMBAN8GACHgAwEA0wYAIfMDAACVB_8DIv0DAQDTBgAh_wMQAIYHACGABBAAhgcAIYEEEACGBwAhggQQAIYHACGDBBAAhgcAIYQEAQDTBgAhhQQBANMGACGGBAEA0wYAIYcEAQDTBgAhiAQBAN8GACGJBAEA0wYAIQS-AwEAAAABwgNAAAAAAeADAQAAAAHhAwEAAAABEAQAALQKACAFAAC1CgAgBgAAtgoAIAcAALcKACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdcDAQAAAAHzAwAAAMAEAroEAQAAAAG7BCAAAAABvAQBAAAAAb4EAAAAvgQCwAQgAAAAAQIAAAABACAvAADCCwAgDxAAALsJACAZAACYCQAgIgAAmgkAIL4DAQAAAAHAAwIAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdUDAQAAAAH3AwEAAAABkgQQAAAAAZMEEAAAAAGUBAIAAAABlQSAAAAAAQIAAAApACAvAADECwAgAwAAACcAIC8AAMQLACAwAADICwAgEQAAACcAIBAAALoJACAZAAD3CAAgIgAA-QgAICgAAMgLACC-AwEA0wYAIcADAgDUBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHVAwEA0wYAIfcDAQDTBgAhkgQQAIYHACGTBBAAhwcAIZQEAgDUBgAhlQSAAAAAAQ8QAAC6CQAgGQAA9wgAICIAAPkIACC-AwEA0wYAIcADAgDUBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHVAwEA0wYAIfcDAQDTBgAhkgQQAIYHACGTBBAAhwcAIZQEAgDUBgAhlQSAAAAAAQu-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAfUDAQAAAAH2AwEAAAAB9wMBAAAAAfgDEAAAAAH5AwIAAAAB-gMQAAAAAQq-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAAB7gMAAADuAwLvAwEAAAAB8AMBAAAAAfEDEAAAAAHzAwAAAPMDAvQDQAAAAAEDAAAAbQAgLwAAwgsAIDAAAM0LACASAAAAbQAgBAAAhAoAIAUAAIUKACAGAACGCgAgBwAAhwoAICgAAM0LACC-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh1wMBANMGACHzAwAAgwrABCK6BAEA0wYAIbsEIADVBgAhvAQBAN8GACG-BAAAggq-BCLABCAA1QYAIRAEAACECgAgBQAAhQoAIAYAAIYKACAHAACHCgAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIdcDAQDTBgAh8wMAAIMKwAQiugQBANMGACG7BCAA1QYAIbwEAQDfBgAhvgQAAIIKvgQiwAQgANUGACETvgMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAHgAwEAAAAB8wMAAAD_AwL9AwEAAAAB_wMQAAAAAYAEEAAAAAGBBBAAAAABggQQAAAAAYMEEAAAAAGEBAEAAAABhQQBAAAAAYYEAQAAAAGHBAEAAAABiAQBAAAAAYkEAQAAAAEYAwAAvQcAIBwAAOoHACAfAAC_BwAgIAAAwAcAIL4DAQAAAAHBAyAAAAABwgNAAAAAAcMDQAAAAAHEA0AAAAAB3wMBAAAAAeADAQAAAAHzAwAAAP8DAv0DAQAAAAH_AxAAAAABgAQQAAAAAYEEEAAAAAGCBBAAAAABgwQQAAAAAYQEAQAAAAGFBAEAAAABhgQBAAAAAYcEAQAAAAGIBAEAAAABiQQBAAAAAQIAAABWACAvAADPCwAgEhsAAM4HACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdkDAQAAAAHbAyAAAAAB4gMBAAAAAeQDAAAA5AMC5QMQAAAAAeYDEAAAAAHnAxAAAAAB6AMCAAAAAekDAgAAAAHqAwIAAAAB6wNAAAAAAewDQAAAAAECAAAAowQAIC8AANELACADAAAAVAAgLwAAzwsAIDAAANULACAaAAAAVAAgAwAAlwcAIBwAAOkHACAfAACZBwAgIAAAmgcAICgAANULACC-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh3wMBAN8GACHgAwEA0wYAIfMDAACVB_8DIv0DAQDTBgAh_wMQAIYHACGABBAAhgcAIYEEEACGBwAhggQQAIYHACGDBBAAhgcAIYQEAQDTBgAhhQQBANMGACGGBAEA0wYAIYcEAQDTBgAhiAQBAN8GACGJBAEA0wYAIRgDAACXBwAgHAAA6QcAIB8AAJkHACAgAACaBwAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAId8DAQDfBgAh4AMBANMGACHzAwAAlQf_AyL9AwEA0wYAIf8DEACGBwAhgAQQAIYHACGBBBAAhgcAIYIEEACGBwAhgwQQAIYHACGEBAEA0wYAIYUEAQDTBgAhhgQBANMGACGHBAEA0wYAIYgEAQDfBgAhiQQBANMGACEDAAAAXwAgLwAA0QsAIDAAANgLACAUAAAAXwAgGwAAigcAICgAANgLACC-AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh2QMBAN8GACHbAyAA1QYAIeIDAQDTBgAh5AMAAIUH5AMi5QMQAIYHACHmAxAAhwcAIecDEACHBwAh6AMCAIgHACHpAwIAiAcAIeoDAgDUBgAh6wNAANYGACHsA0AA1gYAIRIbAACKBwAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIdkDAQDfBgAh2wMgANUGACHiAwEA0wYAIeQDAACFB-QDIuUDEACGBwAh5gMQAIcHACHnAxAAhwcAIegDAgCIBwAh6QMCAIgHACHqAwIA1AYAIesDQADWBgAh7ANAANYGACECwgNAAAAAAdUDAQAAAAEIvgMBAAAAAcIDQAAAAAHDA0AAAAAB1wMBAAAAAdgDAQAAAAHZAwEAAAAB2gMBAAAAAdsDIAAAAAECAAAA0QQAIC8AANoLACATCwAAnAkAIA4AAMAJACAPAACdCQAgFQAAngkAIBgAAKAJACC-AwEAAAABvwMBAAAAAcEDIAAAAAHCA0AAAAABwwNAAAAAAcQDQAAAAAHXAwEAAAAB2AMBAAAAAdkDAQAAAAHzAwAAAJ4EApwEAQAAAAGeBAEAAAABnwQgAAAAAaAEIAAAAAECAAAAGgAgLwAA3AsAIAMAAADUBAAgLwAA2gsAIDAAAOALACAKAAAA1AQAICgAAOALACC-AwEA0wYAIcIDQADWBgAhwwNAANYGACHXAwEA0wYAIdgDAQDTBgAh2QMBAN8GACHaAwEA3wYAIdsDIADVBgAhCL4DAQDTBgAhwgNAANYGACHDA0AA1gYAIdcDAQDTBgAh2AMBANMGACHZAwEA3wYAIdoDAQDfBgAh2wMgANUGACEDAAAAGAAgLwAA3AsAIDAAAOMLACAVAAAAGAAgCwAAmQgAIA4AAL8JACAPAACaCAAgFQAAmwgAIBgAAJ0IACAoAADjCwAgvgMBANMGACG_AwEA0wYAIcEDIADVBgAhwgNAANYGACHDA0AA1gYAIcQDQADXBgAh1wMBANMGACHYAwEA0wYAIdkDAQDfBgAh8wMAAJcIngQinAQBAN8GACGeBAEA3wYAIZ8EIADVBgAhoAQgANUGACETCwAAmQgAIA4AAL8JACAPAACaCAAgFQAAmwgAIBgAAJ0IACC-AwEA0wYAIb8DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIdgDAQDTBgAh2QMBAN8GACHzAwAAlwieBCKcBAEA3wYAIZ4EAQDfBgAhnwQgANUGACGgBCAA1QYAIQ8IAADsCQAgCQAA6QkAIAoAAOoJACC-AwEAAAABwQMgAAAAAcIDQAAAAAHDA0AAAAABxANAAAAAAdcDAQAAAAHYAwEAAAAB2gMBAAAAAaEEAQAAAAGiBAEAAAABowQBAAAAAaQEAQAAAAECAAAAFgAgLwAA5AsAIAMAAAATACAvAADkCwAgMAAA6AsAIBEAAAATACAIAADECQAgCQAAxQkAIAoAAMYJACAoAADoCwAgvgMBANMGACHBAyAA1QYAIcIDQADWBgAhwwNAANYGACHEA0AA1wYAIdcDAQDTBgAh2AMBANMGACHaAwEA3wYAIaEEAQDfBgAhogQBAN8GACGjBAEA3wYAIaQEAQDfBgAhDwgAAMQJACAJAADFCQAgCgAAxgkAIL4DAQDTBgAhwQMgANUGACHCA0AA1gYAIcMDQADWBgAhxANAANcGACHXAwEA0wYAIdgDAQDTBgAh2gMBAN8GACGhBAEA3wYAIaIEAQDfBgAhowQBAN8GACGkBAEA3wYAIQYEBgIFCgMGDAQHDgUNACEbaBkBAwABAQMAAQEDAAEDAwABDQAgHxIGAgcABRMABwUNAB8QAAgZSgYhThgiYxIHCwAJDQAXDiQMDyoHFS4OFz8UGEUQBQgUCQkXCQobCAwfCg0ACwELAAkDCSAACiEADCIAAgolCA0ADQEKJgACEAAIFDAPBA0AEw84EhIAEBU5DgMNABEQAAgRMw8BETQAAhMABxQADwIPOgAVOwACEAAIFgAVAgpAFA0AFgEKQQAED0YAFUcAF0gAGEkAAhMABx0AGQYDAAENAB4cYBseUBofWhggXh0CHAAbHQAZAw0AHBpTGhtXGQIaWAAbWQABHQAZAh9hACBiAAMZZAAhZQAiZgABH2cAAwRpAAVqABtrAAAAAAMNACY1ACc2ACgAAAADDQAmNQAnNgAoAQMAAQEDAAEDDQAtNQAuNgAvAAAAAw0ALTUALjYALwEDAAEBAwABAw0ANDUANTYANgAAAAMNADQ1ADU2ADYAAAADDQA8NQA9NgA-AAAAAw0APDUAPTYAPgEDAAEBAwABAw0AQzUARDYARQAAAAMNAEM1AEQ2AEUBCOoBCQEI8AEJAw0ASjUASzYATAAAAAMNAEo1AEs2AEwCCwAJDoICDAILAAkOiAIMAw0AUTUAUjYAUwAAAAMNAFE1AFI2AFMBEAAIARAACAUNAFg1AFs2AFynAQBZqAEAWgAAAAAABQ0AWDUAWzYAXKcBAFmoAQBaARAACAEQAAgDDQBhNQBiNgBjAAAAAw0AYTUAYjYAYwESABABEgAQAw0AaDUAaTYAagAAAAMNAGg1AGk2AGoCEwAHFAAPAhMABxQADwMNAG81AHA2AHEAAAADDQBvNQBwNgBxAhAACBTyAg8CEAAIFPgCDwUNAHY1AHk2AHqnAQB3qAEAeAAAAAAABQ0AdjUAeTYAeqcBAHeoAQB4AAADDQB_NQCAATYAgQEAAAADDQB_NQCAATYAgQEBAwABAQMAAQMNAIYBNQCHATYAiAEAAAADDQCGATUAhwE2AIgBAgcABRMABwIHAAUTAAcFDQCNATUAkAE2AJEBpwEAjgGoAQCPAQAAAAAABQ0AjQE1AJABNgCRAacBAI4BqAEAjwECAwABHNADGwIDAAEc1gMbBQ0AlgE1AJkBNgCaAacBAJcBqAEAmAEAAAAAAAUNAJYBNQCZATYAmgGnAQCXAagBAJgBAAAABQ0AoAE1AKMBNgCkAacBAKEBqAEAogEAAAAAAAUNAKABNQCjATYApAGnAQChAagBAKIBAhMABx0AGQITAAcdABkFDQCpATUArAE2AK0BpwEAqgGoAQCrAQAAAAAABQ0AqQE1AKwBNgCtAacBAKoBqAEAqwEBHQAZAR0AGQUNALIBNQC1ATYAtgGnAQCzAagBALQBAAAAAAAFDQCyATUAtQE2ALYBpwEAswGoAQC0AQAABQ0AuwE1AL4BNgC_AacBALwBqAEAvQEAAAAAAAUNALsBNQC-ATYAvwGnAQC8AagBAL0BAhwAGx0AGQIcABsdABkDDQDEATUAxQE2AMYBAAAAAw0AxAE1AMUBNgDGAQAAAw0AywE1AMwBNgDNAQAAAAMNAMsBNQDMATYAzQECEAAIFgAVAhAACBYAFQMNANIBNQDTATYA1AEAAAADDQDSATUA0wE2ANQBAAAABQ0A2gE1AN0BNgDeAacBANsBqAEA3AEAAAAAAAUNANoBNQDdATYA3gGnAQDbAagBANwBAQsACQELAAkFDQDjATUA5gE2AOcBpwEA5AGoAQDlAQAAAAAABQ0A4wE1AOYBNgDnAacBAOQBqAEA5QEjAgEkbAElbwEmcAEncQEpcwEqdSIrdiMseAEteiIueyQxfAEyfQEzfiI3gQElOIIBKTmDAQI6hAECO4UBAjyGAQI9hwECPokBAj-LASJAjAEqQY4BAkKQASJDkQErRJIBAkWTAQJGlAEiR5cBLEiYATBJmQEDSpoBA0ubAQNMnAEDTZ0BA06fAQNPoQEiUKIBMVGkAQNSpgEiU6cBMlSoAQNVqQEDVqoBIletATNYrgE3WbABOFqxAThbtAE4XLUBOF22ATheuAE4X7oBImC7ATlhvQE4Yr8BImPAATpkwQE4ZcIBOGbDASJnxgE7aMcBP2nJAQRqygEEa8wBBGzNAQRtzgEEbtABBG_SASJw0wFAcdUBBHLXASJz2AFBdNkBBHXaAQR22wEid94BQnjfAUZ54AEJeuEBCXviAQl84wEJfeQBCX7mAQl_6AEigAHpAUeBAewBCYIB7gEigwHvAUiEAfEBCYUB8gEJhgHzASKHAfYBSYgB9wFNiQH4AQiKAfkBCIsB-gEIjAH7AQiNAfwBCI4B_gEIjwGAAiKQAYECTpEBhAIIkgGGAiKTAYcCT5QBiQIIlQGKAgiWAYsCIpcBjgJQmAGPAlSZAZACB5oBkQIHmwGSAgecAZMCB50BlAIHngGWAgefAZgCIqABmQJVoQGbAgeiAZ0CIqMBngJWpAGfAgelAaACB6YBoQIiqQGkAleqAaUCXasBpgIQrAGnAhCtAagCEK4BqQIQrwGqAhCwAawCELEBrgIisgGvAl6zAbECELQBswIitQG0Al-2AbUCELcBtgIQuAG3AiK5AboCYLoBuwJkuwG8Ag-8Ab0CD70BvgIPvgG_Ag-_AcACD8ABwgIPwQHEAiLCAcUCZcMBxwIPxAHJAiLFAcoCZsYBywIPxwHMAg_IAc0CIskB0AJnygHRAmvLAdICEswB0wISzQHUAhLOAdUCEs8B1gIS0AHYAhLRAdoCItIB2wJs0wHdAhLUAd8CItUB4AJt1gHhAhLXAeICEtgB4wIi2QHmAm7aAecCctsB6AIO3AHpAg7dAeoCDt4B6wIO3wHsAg7gAe4CDuEB8AIi4gHxAnPjAfQCDuQB9gIi5QH3AnTmAfkCDucB-gIO6AH7AiLpAf4CdeoB_wJ76wGBAwzsAYIDDO0BhAMM7gGFAwzvAYYDDPABiAMM8QGKAyLyAYsDfPMBjQMM9AGPAyL1AZADffYBkQMM9wGSAwz4AZMDIvkBlgN--gGXA4IB-wGZAwX8AZoDBf0BnAMF_gGdAwX_AZ4DBYACoAMFgQKiAyKCAqMDgwGDAqUDBYQCpwMihQKoA4QBhgKpAwWHAqoDBYgCqwMiiQKuA4UBigKvA4kBiwKwAwaMArEDBo0CsgMGjgKzAwaPArQDBpACtgMGkQK4AyKSArkDigGTArsDBpQCvQMilQK-A4sBlgK_AwaXAsADBpgCwQMimQLEA4wBmgLFA5IBmwLGAxmcAscDGZ0CyAMZngLJAxmfAsoDGaACzAMZoQLOAyKiAs8DkwGjAtIDGaQC1AMipQLVA5QBpgLXAxmnAtgDGagC2QMiqQLcA5UBqgLdA5sBqwLfA5wBrALgA5wBrQLjA5wBrgLkA5wBrwLlA5wBsALnA5wBsQLpAyKyAuoDnQGzAuwDnAG0Au4DIrUC7wOeAbYC8AOcAbcC8QOcAbgC8gMiuQL1A58BugL2A6UBuwL3Axi8AvgDGL0C-QMYvgL6Axi_AvsDGMAC_QMYwQL_AyLCAoAEpgHDAoIEGMQChAQixQKFBKcBxgKGBBjHAocEGMgCiAQiyQKLBKgBygKMBK4BywKNBB3MAo4EHc0CjwQdzgKQBB3PApEEHdACkwQd0QKVBCLSApYErwHTApgEHdQCmgQi1QKbBLAB1gKcBB3XAp0EHdgCngQi2QKhBLEB2gKiBLcB2wKkBBvcAqUEG90CpwQb3gKoBBvfAqkEG-ACqwQb4QKtBCLiAq4EuAHjArAEG-QCsgQi5QKzBLkB5gK0BBvnArUEG-gCtgQi6QK5BLoB6gK6BMAB6wK7BBrsArwEGu0CvQQa7gK-BBrvAr8EGvACwQQa8QLDBCLyAsQEwQHzAsYEGvQCyAQi9QLJBMIB9gLKBBr3AssEGvgCzAQi-QLPBMMB-gLQBMcB-wLSBBX8AtMEFf0C1gQV_gLXBBX_AtgEFYAD2gQVgQPcBCKCA90EyAGDA98EFYQD4QQihQPiBMkBhgPjBBWHA-QEFYgD5QQiiQPoBMoBigPpBM4BiwPqBBSMA-sEFI0D7AQUjgPtBBSPA-4EFJAD8AQUkQPyBCKSA_MEzwGTA_UEFJQD9wQilQP4BNABlgP5BBSXA_oEFJgD-wQimQP-BNEBmgP_BNUBmwOBBdYBnAOCBdYBnQOFBdYBngOGBdYBnwOHBdYBoAOJBdYBoQOLBSKiA4wF1wGjA44F1gGkA5AFIqUDkQXYAaYDkgXWAacDkwXWAagDlAUiqQOXBdkBqgOYBd8BqwOZBQqsA5oFCq0DmwUKrgOcBQqvA50FCrADnwUKsQOhBSKyA6IF4AGzA6QFCrQDpgUitQOnBeEBtgOoBQq3A6kFCrgDqgUiuQOtBeIBugOuBegB"
};
async function decodeBase64AsWasm(wasmBase64) {
  const { Buffer: Buffer2 } = await import("buffer");
  const wasmArray = Buffer2.from(wasmBase64, "base64");
  return new WebAssembly.Module(wasmArray);
}
config.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.mjs"),
  getQueryCompilerWasmModule: async () => {
    const { wasm } = await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.wasm-base64.mjs");
    return await decodeBase64AsWasm(wasm);
  },
  importName: "./query_compiler_fast_bg.js"
};
function getPrismaClientClass() {
  return runtime.getPrismaClient(config);
}

// src/generated/internal/prismaNamespace.ts
var prismaNamespace_exports = {};
__export(prismaNamespace_exports, {
  AccountScalarFieldEnum: () => AccountScalarFieldEnum,
  AddressScalarFieldEnum: () => AddressScalarFieldEnum,
  AnyNull: () => AnyNull2,
  BannerImageScalarFieldEnum: () => BannerImageScalarFieldEnum,
  BrandScalarFieldEnum: () => BrandScalarFieldEnum,
  CartItemScalarFieldEnum: () => CartItemScalarFieldEnum,
  CartScalarFieldEnum: () => CartScalarFieldEnum,
  CategoryScalarFieldEnum: () => CategoryScalarFieldEnum,
  CollectionScalarFieldEnum: () => CollectionScalarFieldEnum,
  CouponScalarFieldEnum: () => CouponScalarFieldEnum,
  CouponUsageScalarFieldEnum: () => CouponUsageScalarFieldEnum,
  DbNull: () => DbNull2,
  Decimal: () => Decimal2,
  FeaturedCategoryScalarFieldEnum: () => FeaturedCategoryScalarFieldEnum,
  JsonNull: () => JsonNull2,
  JsonNullValueFilter: () => JsonNullValueFilter,
  JsonNullValueInput: () => JsonNullValueInput,
  ModelName: () => ModelName,
  NullTypes: () => NullTypes2,
  NullsOrder: () => NullsOrder,
  OptionValueScalarFieldEnum: () => OptionValueScalarFieldEnum,
  OrderItemScalarFieldEnum: () => OrderItemScalarFieldEnum,
  OrderScalarFieldEnum: () => OrderScalarFieldEnum,
  PaymentScalarFieldEnum: () => PaymentScalarFieldEnum,
  PrismaClientInitializationError: () => PrismaClientInitializationError2,
  PrismaClientKnownRequestError: () => PrismaClientKnownRequestError2,
  PrismaClientRustPanicError: () => PrismaClientRustPanicError2,
  PrismaClientUnknownRequestError: () => PrismaClientUnknownRequestError2,
  PrismaClientValidationError: () => PrismaClientValidationError2,
  ProductCollectionScalarFieldEnum: () => ProductCollectionScalarFieldEnum,
  ProductImageScalarFieldEnum: () => ProductImageScalarFieldEnum,
  ProductOptionScalarFieldEnum: () => ProductOptionScalarFieldEnum,
  ProductScalarFieldEnum: () => ProductScalarFieldEnum,
  ProductVariantScalarFieldEnum: () => ProductVariantScalarFieldEnum,
  QueryMode: () => QueryMode,
  SessionScalarFieldEnum: () => SessionScalarFieldEnum,
  ShippingSettingsScalarFieldEnum: () => ShippingSettingsScalarFieldEnum,
  SortOrder: () => SortOrder,
  Sql: () => Sql2,
  TransactionIsolationLevel: () => TransactionIsolationLevel,
  UserScalarFieldEnum: () => UserScalarFieldEnum,
  VariantOptionValueScalarFieldEnum: () => VariantOptionValueScalarFieldEnum,
  VerificationScalarFieldEnum: () => VerificationScalarFieldEnum,
  defineExtension: () => defineExtension,
  empty: () => empty2,
  getExtensionContext: () => getExtensionContext,
  join: () => join2,
  prismaVersion: () => prismaVersion,
  raw: () => raw2,
  sql: () => sql
});
import * as runtime2 from "@prisma/client/runtime/client";
var PrismaClientKnownRequestError2 = runtime2.PrismaClientKnownRequestError;
var PrismaClientUnknownRequestError2 = runtime2.PrismaClientUnknownRequestError;
var PrismaClientRustPanicError2 = runtime2.PrismaClientRustPanicError;
var PrismaClientInitializationError2 = runtime2.PrismaClientInitializationError;
var PrismaClientValidationError2 = runtime2.PrismaClientValidationError;
var sql = runtime2.sqltag;
var empty2 = runtime2.empty;
var join2 = runtime2.join;
var raw2 = runtime2.raw;
var Sql2 = runtime2.Sql;
var Decimal2 = runtime2.Decimal;
var getExtensionContext = runtime2.Extensions.getExtensionContext;
var prismaVersion = {
  client: "7.8.0",
  engine: "3c6e192761c0362d496ed980de936e2f3cebcd3a"
};
var NullTypes2 = {
  DbNull: runtime2.NullTypes.DbNull,
  JsonNull: runtime2.NullTypes.JsonNull,
  AnyNull: runtime2.NullTypes.AnyNull
};
var DbNull2 = runtime2.DbNull;
var JsonNull2 = runtime2.JsonNull;
var AnyNull2 = runtime2.AnyNull;
var ModelName = {
  User: "User",
  Session: "Session",
  Account: "Account",
  Verification: "Verification",
  Address: "Address",
  Category: "Category",
  Product: "Product",
  ProductVariant: "ProductVariant",
  ProductOption: "ProductOption",
  OptionValue: "OptionValue",
  VariantOptionValue: "VariantOptionValue",
  ProductImage: "ProductImage",
  Brand: "Brand",
  Cart: "Cart",
  CartItem: "CartItem",
  Order: "Order",
  ShippingSettings: "ShippingSettings",
  OrderItem: "OrderItem",
  Payment: "Payment",
  Coupon: "Coupon",
  CouponUsage: "CouponUsage",
  Collection: "Collection",
  ProductCollection: "ProductCollection",
  BannerImage: "BannerImage",
  featuredCategory: "featuredCategory"
};
var TransactionIsolationLevel = runtime2.makeStrictEnum({
  ReadUncommitted: "ReadUncommitted",
  ReadCommitted: "ReadCommitted",
  RepeatableRead: "RepeatableRead",
  Serializable: "Serializable"
});
var UserScalarFieldEnum = {
  id: "id",
  name: "name",
  email: "email",
  emailVerified: "emailVerified",
  image: "image",
  role: "role",
  status: "status",
  needPasswordChange: "needPasswordChange",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var SessionScalarFieldEnum = {
  id: "id",
  expiresAt: "expiresAt",
  token: "token",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  ipAddress: "ipAddress",
  userAgent: "userAgent",
  userId: "userId"
};
var AccountScalarFieldEnum = {
  id: "id",
  accountId: "accountId",
  providerId: "providerId",
  userId: "userId",
  accessToken: "accessToken",
  refreshToken: "refreshToken",
  idToken: "idToken",
  accessTokenExpiresAt: "accessTokenExpiresAt",
  refreshTokenExpiresAt: "refreshTokenExpiresAt",
  scope: "scope",
  password: "password",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var VerificationScalarFieldEnum = {
  id: "id",
  identifier: "identifier",
  value: "value",
  expiresAt: "expiresAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var AddressScalarFieldEnum = {
  id: "id",
  userId: "userId",
  fullName: "fullName",
  phone: "phone",
  address1: "address1",
  address2: "address2",
  city: "city",
  upozila: "upozila",
  district: "district",
  country: "country",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var CategoryScalarFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug",
  parentId: "parentId",
  imageUrl: "imageUrl",
  imageUrlPublicId: "imageUrlPublicId",
  imageUrlName: "imageUrlName",
  imageUrlType: "imageUrlType",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var ProductScalarFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug",
  description: "description",
  categoryId: "categoryId",
  brandId: "brandId",
  status: "status",
  imageAttribute: "imageAttribute",
  hasVariants: "hasVariants",
  noVariants: "noVariants",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var ProductVariantScalarFieldEnum = {
  id: "id",
  productId: "productId",
  sku: "sku",
  price: "price",
  compareAtPrice: "compareAtPrice",
  stockQuantity: "stockQuantity",
  attributes: "attributes",
  position: "position",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var ProductOptionScalarFieldEnum = {
  id: "id",
  name: "name",
  productId: "productId"
};
var OptionValueScalarFieldEnum = {
  id: "id",
  optionId: "optionId",
  value: "value"
};
var VariantOptionValueScalarFieldEnum = {
  variantId: "variantId",
  optionValueId: "optionValueId"
};
var ProductImageScalarFieldEnum = {
  id: "id",
  productId: "productId",
  optionValueId: "optionValueId",
  url: "url",
  urlName: "urlName",
  publicId: "publicId",
  type: "type",
  position: "position",
  groupValue: "groupValue",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var BrandScalarFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug",
  description: "description",
  logoUrl: "logoUrl",
  logoUrlPublicId: "logoUrlPublicId",
  logoUrlName: "logoUrlName",
  logoUrlType: "logoUrlType",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var CartScalarFieldEnum = {
  id: "id",
  userId: "userId",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var CartItemScalarFieldEnum = {
  id: "id",
  cartId: "cartId",
  variantId: "variantId",
  quantity: "quantity",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var OrderScalarFieldEnum = {
  id: "id",
  orderNumber: "orderNumber",
  userId: "userId",
  couponId: "couponId",
  status: "status",
  subtotal: "subtotal",
  discountTotal: "discountTotal",
  shippingFee: "shippingFee",
  tax: "tax",
  grandTotal: "grandTotal",
  shippingName: "shippingName",
  shippingPhone: "shippingPhone",
  shippingAddress: "shippingAddress",
  shippingCity: "shippingCity",
  shippingPostalCode: "shippingPostalCode",
  shippingCountry: "shippingCountry",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var ShippingSettingsScalarFieldEnum = {
  id: "id",
  insideDhakaFee: "insideDhakaFee",
  outsideDhakaFee: "outsideDhakaFee",
  isActive: "isActive",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var OrderItemScalarFieldEnum = {
  id: "id",
  orderId: "orderId",
  variantId: "variantId",
  productName: "productName",
  sku: "sku",
  unitPrice: "unitPrice",
  quantity: "quantity",
  totalPrice: "totalPrice",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var PaymentScalarFieldEnum = {
  id: "id",
  orderId: "orderId",
  method: "method",
  provider: "provider",
  transactionId: "transactionId",
  amount: "amount",
  status: "status",
  paidAt: "paidAt",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var CouponScalarFieldEnum = {
  id: "id",
  code: "code",
  description: "description",
  discountType: "discountType",
  discountValue: "discountValue",
  minOrderAmount: "minOrderAmount",
  maxDiscountAmount: "maxDiscountAmount",
  usageLimit: "usageLimit",
  usagePerUser: "usagePerUser",
  usedCount: "usedCount",
  startsAt: "startsAt",
  expiresAt: "expiresAt",
  isActive: "isActive",
  isDeleted: "isDeleted",
  deletedAt: "deletedAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var CouponUsageScalarFieldEnum = {
  id: "id",
  couponId: "couponId",
  userId: "userId",
  orderId: "orderId",
  createdAt: "createdAt"
};
var CollectionScalarFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug",
  description: "description",
  imageUrl: "imageUrl",
  isActive: "isActive",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var ProductCollectionScalarFieldEnum = {
  productId: "productId",
  collectionId: "collectionId",
  createdAt: "createdAt"
};
var BannerImageScalarFieldEnum = {
  id: "id",
  url: "url",
  urlName: "urlName",
  publicId: "publicId",
  type: "type",
  position: "position",
  groupValue: "groupValue",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var FeaturedCategoryScalarFieldEnum = {
  id: "id",
  categoryId: "categoryId",
  position: "position",
  isDeleted: "isDeleted",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var SortOrder = {
  asc: "asc",
  desc: "desc"
};
var JsonNullValueInput = {
  JsonNull: JsonNull2
};
var QueryMode = {
  default: "default",
  insensitive: "insensitive"
};
var NullsOrder = {
  first: "first",
  last: "last"
};
var JsonNullValueFilter = {
  DbNull: DbNull2,
  JsonNull: JsonNull2,
  AnyNull: AnyNull2
};
var defineExtension = runtime2.Extensions.defineExtension;

// src/generated/enums.ts
var UserRole = {
  ADMIN: "ADMIN",
  USER: "USER",
  MODERATOR: "MODERATOR"
};
var UserStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  BANNED: "BANNED"
};
var OrderStatus = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  PROCESSING: "PROCESSING",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
  REFUNDED: "REFUNDED"
};
var PaymentMethod = {
  CASH_ON_DELIVERY: "CASH_ON_DELIVERY",
  CARD: "CARD",
  MOBILE_BANKING: "MOBILE_BANKING",
  BANK_TRANSFER: "BANK_TRANSFER"
};

// src/generated/client.ts
globalThis["__dirname"] = path.dirname(fileURLToPath(import.meta.url));
var PrismaClient = getPrismaClientClass();

// src/app/config/env.ts
import dotenv from "dotenv";
import status from "http-status";

// src/app/errorHelpers/AppError.ts
var AppError = class extends Error {
  constructor(statusCode, message, stack = "") {
    super(message);
    __publicField(this, "statusCode");
    this.statusCode = statusCode;
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
};
var AppError_default = AppError;

// src/app/config/env.ts
dotenv.config();
var loadEnvVariables = () => {
  const requireEnvVariable = [
    "NODE_ENV",
    "PORT",
    "DATABASE_URL",
    "BETTER_AUTH_URL",
    "BETTER_AUTH_SECRET",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "ACCESS_TOKEN_SECRET",
    "REFRESH_TOKEN_SECRET",
    "ACCESS_TOKEN_EXPIRES_IN",
    "REFRESH_TOKEN_EXPIRES_IN",
    "BETTER_AUTH_SESSION_TOKEN_EXPIRES_IN",
    "BETTER_AUTH_SESSION_TOKEN_UPDATE_AGE",
    "FRONTEND_URL",
    "EMAIL_SENDER_SMTP_USER",
    "EMAIL_SENDER_SMTP_PASS",
    "EMAIL_SENDER_SMTP_HOST",
    "EMAIL_SENDER_SMTP_PORT",
    "EMAIL_SENDER_SMTP_FROM",
    "ADMIN_EMAIL",
    "ADMIN_PASSWORD",
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET"
  ];
  requireEnvVariable.forEach((variable) => {
    if (!process.env[variable]) {
      throw new AppError_default(
        status.INTERNAL_SERVER_ERROR,
        `Environment variable ${variable} is required but not set in .env file.`
      );
    }
  });
  return {
    NODE_ENV: process.env.NODE_ENV,
    PORT: process.env.PORT,
    DATABASE_URL: process.env.DATABASE_URL,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRES_IN: process.env.ACCESS_TOKEN_EXPIRES_IN,
    REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN,
    BETTER_AUTH_SESSION_TOKEN_EXPIRES_IN: process.env.BETTER_AUTH_SESSION_TOKEN_EXPIRES_IN,
    BETTER_AUTH_SESSION_TOKEN_UPDATE_AGE: process.env.BETTER_AUTH_SESSION_TOKEN_UPDATE_AGE,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL,
    FRONTEND_URL: process.env.FRONTEND_URL,
    EMAIL_SENDER: {
      SMTP_USER: process.env.EMAIL_SENDER_SMTP_USER,
      SMTP_PASS: process.env.EMAIL_SENDER_SMTP_PASS,
      SMTP_HOST: process.env.EMAIL_SENDER_SMTP_HOST,
      SMTP_PORT: process.env.EMAIL_SENDER_SMTP_PORT,
      SMTP_FROM: process.env.EMAIL_SENDER_SMTP_FROM
    },
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    CLOUDINARY: {
      CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
      CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
      CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET
    }
  };
};
var envVars = loadEnvVariables();

// src/app/errorHelpers/handlePrismaErrors.ts
import status2 from "http-status";
var getStatusCodeFromPrismaError = (errorCode) => {
  if (errorCode === "P2002") {
    return status2.CONFLICT;
  }
  if (["P2025", "P2001", "P2015", "P2018"].includes(errorCode)) {
    return status2.NOT_FOUND;
  }
  if (["P1000", "P6002"].includes(errorCode)) {
    return status2.UNAUTHORIZED;
  }
  if (["P1010", "P6010"].includes(errorCode)) {
    return status2.FORBIDDEN;
  }
  if (errorCode === "P6003") {
    return status2.PAYMENT_REQUIRED;
  }
  if (["P1008", "P2004", "P6004"].includes(errorCode)) {
    return status2.GATEWAY_TIMEOUT;
  }
  if (errorCode === "P5011") {
    return status2.TOO_MANY_REQUESTS;
  }
  if (errorCode === "P6009") {
    return 413;
  }
  if (errorCode.startsWith("P1") || ["P2024", "P2037", "P6008"].includes(errorCode)) {
    return status2.SERVICE_UNAVAILABLE;
  }
  if (errorCode.startsWith("P2")) {
    return status2.BAD_REQUEST;
  }
  if (errorCode.startsWith("P3") || errorCode.startsWith("P4")) {
    return status2.INTERNAL_SERVER_ERROR;
  }
  return status2.INTERNAL_SERVER_ERROR;
};
var formatErrorMeta = (meta) => {
  if (!meta) return "";
  const parts = [];
  if (meta.target) {
    parts.push(`Field(s): ${String(meta.target)}`);
  }
  if (meta.field_name) {
    parts.push(`Field: ${String(meta.field_name)}`);
  }
  if (meta.column_name) {
    parts.push(`Column: ${String(meta.column_name)}`);
  }
  if (meta.table) {
    parts.push(`Table: ${String(meta.table)}`);
  }
  if (meta.model_name) {
    parts.push(`Model: ${String(meta.model_name)}`);
  }
  if (meta.relation_name) {
    parts.push(`Relation: ${String(meta.relation_name)}`);
  }
  if (meta.constraint) {
    parts.push(`Constraint: ${String(meta.constraint)}`);
  }
  if (meta.database_error) {
    parts.push(`Database Error: ${String(meta.database_error)}`);
  }
  return parts.length > 0 ? parts.join(" |") : "";
};
var handlePrismaClientKnownRequestError = (error) => {
  const statusCode = getStatusCodeFromPrismaError(error.code);
  const metaInfo = formatErrorMeta(error.meta);
  let cleanMessage = error.message;
  cleanMessage = cleanMessage.replace(/Invalid `.*?` invocation:?\s*/i, "");
  const lines = cleanMessage.split("\n").filter((line) => line.trim());
  const mainMessage = lines[0] || "An error occurred with the database operation.";
  const errorSources = [
    {
      path: error.code,
      message: metaInfo ? `${mainMessage} | ${metaInfo}` : mainMessage
    }
  ];
  if (error.meta?.cause) {
    errorSources.push({
      path: "cause",
      message: String(error.meta.cause)
    });
  }
  return {
    success: false,
    statusCode,
    message: `Prisma Client Known Request Error: ${mainMessage}`,
    errorSources
  };
};
var handlePrismaClientUnknownError = (error) => {
  let cleanMessage = error.message;
  cleanMessage = cleanMessage.replace(/Invalid `.*?` invocation:?\s*/i, "");
  const lines = cleanMessage.split("\n").filter((line) => line.trim());
  const mainMessage = lines[0] || "An unknown error occurred with the database operation.";
  const errorSources = [
    {
      path: "Unknown Prisma Error",
      message: mainMessage
    }
  ];
  return {
    success: false,
    statusCode: status2.INTERNAL_SERVER_ERROR,
    message: `Prisma Client Unknown Request Error: ${mainMessage}`,
    errorSources
  };
};
var handlePrismaClientValidationError = (error) => {
  let cleanMessage = error.message;
  cleanMessage = cleanMessage.replace(/Invalid `.*?` invocation:?\s*/i, "");
  const lines = cleanMessage.split("\n").filter((line) => line.trim());
  const errorSources = [];
  const fieldMatch = cleanMessage.match(/Argument `(\w+)`/i);
  const fieldName = fieldMatch?.[1] ?? "Unknown Field";
  const mainMessage = lines.find(
    (line) => !line.includes("Argument") && !line.includes("\u2192") && line.length > 10
  ) || lines[0] || "Invalid query parameters provided to the database operation.";
  errorSources.push({
    path: fieldName,
    message: mainMessage
  });
  return {
    success: false,
    statusCode: status2.BAD_REQUEST,
    message: `Prisma Client Validation Error: ${mainMessage}`,
    errorSources
  };
};
var handlerPrismaClientInitializationError = (error) => {
  const statusCode = error.errorCode ? getStatusCodeFromPrismaError(error.errorCode) : status2.SERVICE_UNAVAILABLE;
  const cleanMessage = error.message;
  cleanMessage.replace(/Invalid `.*?` invocation:?\s*/i, "");
  const lines = cleanMessage.split("\n").filter((line) => line.trim());
  const mainMessage = lines[0] || "An error occurred while initializing the Prisma Client.";
  const errorSources = [
    {
      path: error.errorCode || "Initialization Error",
      message: mainMessage
    }
  ];
  return {
    success: false,
    statusCode,
    message: `Prisma Client Initialization Error: ${mainMessage}`,
    errorSources
  };
};
var handlerPrismaClientRustPanicError = () => {
  const errorSources = [
    {
      path: "Rust Engine Crashed",
      message: "The database engine encountered a fatal error and crashed. This is usually due to an internal bug in the Prisma engine or an unexpected edge case in the database operation. Please check the Prisma logs for more details and consider reporting this issue to the Prisma team if it persists."
    }
  ];
  return {
    success: false,
    statusCode: status2.INTERNAL_SERVER_ERROR,
    message: "Prisma Client Rust Panic Error: The database engine crashed due to a fatal error.",
    errorSources
  };
};

// src/app/errorHelpers/handleZodError.ts
import status3 from "http-status";
var handelZodError = (err) => {
  const statusCode = status3.BAD_REQUEST;
  const message = "Zod Validation Error";
  const errorSources = [];
  err.issues.forEach((issue) => {
    errorSources.push({
      path: issue.path.join(" => "),
      message: issue.message
    });
  });
  return {
    success: true,
    message,
    errorSources,
    statusCode
  };
};

// src/app/middleware/globalErrorHandler.ts
var globalErrorHandler = async (err, req, res, next) => {
  if (envVars.NODE_ENV === "development") {
    console.log("Error from Global Error Handler", err);
  }
  let errorSources = [];
  let statusCode = status4.INTERNAL_SERVER_ERROR;
  let message = "Internal Server Error";
  let stack = void 0;
  if (err instanceof prismaNamespace_exports.PrismaClientKnownRequestError) {
    const simplifiedError = handlePrismaClientKnownRequestError(err);
    statusCode = simplifiedError.statusCode;
    message = simplifiedError.message;
    errorSources = [...simplifiedError.errorSources];
    stack = err.stack;
  } else if (err instanceof prismaNamespace_exports.PrismaClientUnknownRequestError) {
    const simplifiedError = handlePrismaClientUnknownError(err);
    statusCode = simplifiedError.statusCode;
    message = simplifiedError.message;
    errorSources = [...simplifiedError.errorSources];
    stack = err.stack;
  } else if (err instanceof prismaNamespace_exports.PrismaClientValidationError) {
    const simplifiedError = handlePrismaClientValidationError(err);
    statusCode = simplifiedError.statusCode;
    message = simplifiedError.message;
    errorSources = [...simplifiedError.errorSources];
    stack = err.stack;
  } else if (err instanceof prismaNamespace_exports.PrismaClientRustPanicError) {
    const simplifiedError = handlerPrismaClientRustPanicError();
    statusCode = simplifiedError.statusCode;
    message = simplifiedError.message;
    errorSources = [...simplifiedError.errorSources];
    stack = err.stack;
  } else if (err instanceof prismaNamespace_exports.PrismaClientInitializationError) {
    const simplifiedError = handlerPrismaClientInitializationError(err);
    statusCode = simplifiedError.statusCode;
    message = simplifiedError.message;
    errorSources = [...simplifiedError.errorSources];
    stack = err.stack;
  } else if (err instanceof z.ZodError) {
    const simplifiedError = handelZodError(err);
    statusCode = simplifiedError.statusCode;
    message = simplifiedError.message;
    errorSources = [...simplifiedError.errorSources];
    stack = err.stack;
  } else if (err instanceof AppError_default) {
    statusCode = err.statusCode;
    message = err.message;
    stack = err.stack;
    errorSources = [
      {
        path: "",
        message: err.message
      }
    ];
  } else if (err instanceof Error) {
    statusCode = status4.INTERNAL_SERVER_ERROR;
    message = err.message;
    stack = err.stack;
    errorSources = [
      {
        path: "",
        message: err.message
      }
    ];
  }
  const errorResponse = {
    success: false,
    message,
    errorSources,
    ...envVars.NODE_ENV === "development" && { error: err },
    ...envVars.NODE_ENV === "development" && stack && { stack }
  };
  res.status(statusCode).json(errorResponse);
};

// src/app/middleware/notFound.ts
import status5 from "http-status";
var notFound = (req, res) => {
  res.status(status5.NOT_FOUND).json({
    success: false,
    message: `Route ${req.originalUrl} Not Found`
  });
};

// src/app/routes/index.ts
import { Router as Router13 } from "express";

// src/app/modules/address/address.routes.ts
import { Router } from "express";

// src/app/middleware/auth.ts
import status6 from "http-status";

// src/lib/prisma.ts
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
var connectionString = `${process.env.DATABASE_URL}`;
var adapter = new PrismaPg({ connectionString });
var prisma = new PrismaClient({ adapter });

// src/app/utils/jwt.ts
import jwt from "jsonwebtoken";
var createToken = (payload, secret, { expiresIn }) => {
  const token = jwt.sign(payload, secret, { expiresIn });
  return token;
};
var verifyToken = (token, secret) => {
  try {
    const decoded = jwt.verify(token, secret);
    return {
      success: true,
      data: decoded
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
      error
    };
  }
};
var decodeToken = (token) => {
  const decoded = jwt.decode(token);
  return decoded;
};
var jwtUtils = {
  createToken,
  verifyToken,
  decodeToken
};

// src/app/middleware/auth.ts
var checkAuth = (...authRoles) => async (req, res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1] || null;
    }
    if (!token) {
      token = req.cookies?.accessToken;
    }
    if (!token) {
      throw new AppError_default(status6.UNAUTHORIZED, "Unauthorized access!");
    }
    const verifiedToken = jwtUtils.verifyToken(
      token,
      envVars.ACCESS_TOKEN_SECRET
    );
    if (!verifiedToken.success) {
      throw new AppError_default(
        status6.UNAUTHORIZED,
        "Invalid access token."
      );
    }
    const user = await prisma.user.findUnique({
      where: {
        id: verifiedToken.data.userId
      }
    });
    if (!user) {
      throw new AppError_default(status6.UNAUTHORIZED, "User not found.");
    }
    if (user.isDeleted) {
      throw new AppError_default(status6.UNAUTHORIZED, "User deleted.");
    }
    if (user.status !== "ACTIVE") {
      throw new AppError_default(
        status6.UNAUTHORIZED,
        user.status === "BANNED" ? "User banned." : "User inactive."
      );
    }
    if (authRoles.length && !authRoles.includes(user.role)) {
      throw new AppError_default(status6.FORBIDDEN, "Forbidden access.");
    }
    req.user = {
      userId: user.id,
      role: user.role,
      email: user.email
    };
    next();
  } catch (error) {
    next(error);
  }
};

// src/app/modules/address/address.controller.ts
import status8 from "http-status";

// src/app/shared/catchAsync.ts
var catchAsync = (fn) => {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};

// src/app/shared/sendResponse.ts
var sendResponse = (res, responseData) => {
  const { httpStatusCode, success, message, data, meta } = responseData;
  res.status(httpStatusCode).json({
    success,
    message,
    data,
    meta
  });
};

// src/app/modules/address/address.services.ts
import status7 from "http-status";
var getAddresss = async (userId) => {
  const address = await prisma.address.findFirst({
    where: {
      userId,
      deletedAt: null
    }
  });
  if (!address) {
    throw new AppError_default(status7.NOT_FOUND, "Address not found");
  }
  return address;
};
var createAddresss = async (userId, payload) => {
  const { address2, ...addressFields2 } = payload;
  const existingAddress = await prisma.address.findUnique({
    where: { userId }
  });
  if (existingAddress && existingAddress.deletedAt === null) {
    throw new AppError_default(
      status7.CONFLICT,
      "Address already exists. Please update it instead."
    );
  }
  return prisma.address.upsert({
    where: { userId },
    update: {
      ...addressFields2,
      ...address2 === void 0 ? {} : { address2 },
      deletedAt: null
    },
    create: {
      ...addressFields2,
      ...address2 === void 0 ? {} : { address2 },
      userId
    }
  });
};
var updateAddresss = async (userId, payload) => {
  const existingAddress = await prisma.address.findFirst({
    where: {
      userId,
      deletedAt: null
    }
  });
  if (!existingAddress) {
    throw new AppError_default(status7.NOT_FOUND, "Address not found");
  }
  return prisma.address.update({
    where: { id: existingAddress.id },
    data: {
      ...payload.fullName !== void 0 ? { fullName: payload.fullName } : {},
      ...payload.phone !== void 0 ? { phone: payload.phone } : {},
      ...payload.address1 !== void 0 ? { address1: payload.address1 } : {},
      ...payload.address2 !== void 0 ? { address2: payload.address2 } : {},
      ...payload.city !== void 0 ? { city: payload.city } : {},
      ...payload.upozila !== void 0 ? { upozila: payload.upozila } : {},
      ...payload.district !== void 0 ? { district: payload.district } : {},
      ...payload.country !== void 0 ? { country: payload.country } : {}
    }
  });
};
var deleteAddresss = async (userId) => {
  const existingAddress = await prisma.address.findFirst({
    where: {
      userId,
      deletedAt: null
    }
  });
  if (!existingAddress) {
    throw new AppError_default(status7.NOT_FOUND, "Address not found");
  }
  return prisma.address.delete({
    where: { id: existingAddress.id }
  });
};
var AddressService = {
  getAddresss,
  createAddresss,
  updateAddresss,
  deleteAddresss
};

// src/app/modules/address/address.validation.ts
import { z as z2 } from "zod";
var addressFields = {
  fullName: z2.string().trim().min(1).max(100),
  phone: z2.string().trim().min(1).max(30),
  address1: z2.string().trim().min(1).max(255),
  address2: z2.string().trim().max(255).nullable().optional(),
  city: z2.string().trim().min(1).max(100),
  upozila: z2.string().trim().min(1).max(100),
  district: z2.string().trim().min(1).max(100),
  country: z2.string().trim().min(1).max(100)
};
var createAddressSchema = z2.object({
  ...addressFields,
  country: addressFields.country.default("Bangladesh")
});
var updateAddressSchema = z2.object(addressFields).partial().refine((data) => Object.keys(data).length > 0, {
  message: "At least one address field must be provided."
});

// src/app/modules/address/address.controller.ts
var getAddress = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status8.NOT_FOUND, "User not found");
  }
  const result = await AddressService.getAddresss(userId);
  sendResponse(res, {
    httpStatusCode: status8.OK,
    success: true,
    message: "Address retrieved successfully",
    data: result
  });
});
var createAddress = catchAsync(async (req, res) => {
  const payload = createAddressSchema.parse(req.body);
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status8.NOT_FOUND, "User not found");
  }
  const result = await AddressService.createAddresss(userId, payload);
  sendResponse(res, {
    httpStatusCode: status8.CREATED,
    success: true,
    message: "Address created successfully",
    data: result
  });
});
var updateAddress = catchAsync(async (req, res) => {
  const payload = updateAddressSchema.parse(req.body);
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status8.NOT_FOUND, "User not found");
  }
  const result = await AddressService.updateAddresss(userId, payload);
  sendResponse(res, {
    httpStatusCode: status8.OK,
    success: true,
    message: "Address updated successfully",
    data: result
  });
});
var deleteAddress = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status8.NOT_FOUND, "User not found");
  }
  const result = await AddressService.deleteAddresss(userId);
  sendResponse(res, {
    httpStatusCode: status8.OK,
    success: true,
    message: "Address deleted successfully",
    data: result
  });
});
var AddressController = {
  getAddress,
  createAddress,
  updateAddress,
  deleteAddress
};

// src/app/modules/address/address.routes.ts
var router = Router();
router.get(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  AddressController.getAddress
);
router.post(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  AddressController.createAddress
);
router.patch(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  AddressController.updateAddress
);
router.delete(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  AddressController.deleteAddress
);
var AddressRoutes = router;

// src/app/modules/admin/admin.routes.ts
import { Router as Router2 } from "express";

// src/app/modules/admin/admin.controller.ts
import status10 from "http-status";

// src/app/utils/QueryBuilder.ts
var QueryBuilder = class {
  constructor(model, queryParams, config2 = {}) {
    __publicField(this, "model", model);
    __publicField(this, "queryParams", queryParams);
    __publicField(this, "config", config2);
    __publicField(this, "query");
    __publicField(this, "countQuery");
    __publicField(this, "page", 1);
    __publicField(this, "limit", 10);
    __publicField(this, "skip", 0);
    __publicField(this, "sortBy", "createdAt");
    __publicField(this, "sortOrder", "desc");
    __publicField(this, "selectFields");
    this.query = {
      where: {},
      include: {},
      orderBy: {},
      skip: 0,
      take: 10
    };
    this.countQuery = {
      where: {}
    };
  }
  buildRelationFilter(parts, condition) {
    let result = {
      [parts[parts.length - 1]]: condition
    };
    const relationParts = parts.slice(0, -1);
    for (let i = relationParts.length - 1; i >= 0; i--) {
      const relation = relationParts[i];
      const relationPath = relationParts.slice(0, i + 1).join(".");
      const relationType = this.config.relationTypes?.[relationPath] ?? "one";
      result = {
        [relation]: relationType === "many" ? { some: result } : { is: result }
      };
    }
    return result;
  }
  search() {
    const { searchTerm } = this.queryParams;
    const { searchableFields } = this.config;
    if (searchTerm && searchableFields?.length) {
      const searchConditions = searchableFields.map((field) => {
        const parts = field.split(".");
        const stringFilter = parts.length === 2 && parts[0] === "user" && parts[1] === "email" ? {
          startsWith: searchTerm,
          mode: "insensitive"
        } : {
          contains: searchTerm,
          mode: "insensitive"
        };
        if (parts.length > 1) {
          return this.buildRelationFilter(parts, stringFilter);
        }
        return {
          [field]: stringFilter
        };
      });
      const whereConditions = this.query.where;
      whereConditions.OR = searchConditions;
      const countWhereConditions = this.countQuery.where;
      countWhereConditions.OR = searchConditions;
    }
    return this;
  }
  // search(): this {
  //     const { searchTerm } = this.queryParams;
  //     const { searchableFields } = this.config;
  //     // doctorSearchableFields = ['user.name', 'user.email', 'specialties.specialty.title' , 'specialties.specialty.description']
  //     if (searchTerm && searchableFields && searchableFields.length > 0) {
  //         const searchConditions: Record<string, unknown>[] =
  //             searchableFields.map((field) => {
  //                 if (field.includes(".")) {
  //                     const parts = field.split(".");
  //                     if (parts.length === 2) {
  //                         const [relation, nestedField] = parts;
  //                         const stringFilter: PrismaStringFilter =
  //                             relation === "user" && nestedField === "email"
  //                                 ? {
  //                                       startsWith: searchTerm,
  //                                       mode: "insensitive",
  //                                   }
  //                                 : {
  //                                       contains: searchTerm,
  //                                       mode: "insensitive",
  //                                   };
  //                         return {
  //                             [relation!]: {
  //                                 some: {
  //                                     [nestedField!]: stringFilter,
  //                                 },
  //                             },
  //                         };
  //                     } else if (parts.length === 3) {
  //                         const [relation, nestedRelation, nestedField] =
  //                             parts;
  //                         const stringFilter: PrismaStringFilter = {
  //                             contains: searchTerm,
  //                             mode: "insensitive" as const,
  //                         };
  //                         return {
  //                             [relation!]: {
  //                                 some: {
  //                                     [nestedRelation!]: {
  //                                         [nestedField!]: stringFilter,
  //                                     },
  //                                 },
  //                             },
  //                         };
  //                     }
  //                 }
  //                 // direct field
  //                 const stringFilter: PrismaStringFilter = {
  //                     contains: searchTerm,
  //                     mode: "insensitive" as const,
  //                 };
  //                 return {
  //                     [field]: stringFilter,
  //                 };
  //             });
  //         const whereConditions = this.query.where as PrismaWhereConditions;
  //         whereConditions.OR = searchConditions;
  //         const countWhereConditions = this.countQuery
  //             .where as PrismaWhereConditions;
  //         countWhereConditions.OR = searchConditions;
  //     }
  //     return this;
  // }
  // /doctors?searchTerm=john&page=1&sortBy=name&specialty=cardiology&appointmentFee[lt]=100 => {}
  // { specialty: 'cardiology', appointmentFee: { lt: '100' } }
  filter() {
    const { filterableFields } = this.config;
    const excludedField = [
      "searchTerm",
      "page",
      "limit",
      "sortBy",
      "sortOrder",
      "fields",
      "include"
    ];
    const filterParams = {};
    Object.keys(this.queryParams).forEach((key) => {
      if (!excludedField.includes(key)) {
        filterParams[key] = this.queryParams[key];
      }
    });
    const queryWhere = this.query.where;
    const countQueryWhere = this.countQuery.where;
    Object.keys(filterParams).forEach((key) => {
      const value = filterParams[key];
      if (value === void 0 || value === "") {
        return;
      }
      const isAllowedField = !filterableFields || filterableFields.length === 0 || filterableFields.includes(key);
      if (key.includes(".")) {
        if (filterableFields && !filterableFields.includes(key)) {
          return;
        }
        const parts = key.split(".");
        const parsedValue = this.parseFilterValue(value);
        const relationFilter = this.buildRelationFilter(
          parts,
          parsedValue
        );
        Object.assign(
          queryWhere,
          this.deepMerge(queryWhere, relationFilter)
        );
        Object.assign(
          countQueryWhere,
          this.deepMerge(countQueryWhere, relationFilter)
        );
        return;
      }
      if (!isAllowedField) {
        return;
      }
      if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        queryWhere[key] = this.parseRangeFilter(
          value
        );
        countQueryWhere[key] = this.parseRangeFilter(
          value
        );
        return;
      }
      queryWhere[key] = this.parseFilterValue(value);
      countQueryWhere[key] = this.parseFilterValue(value);
    });
    return this;
  }
  paginate() {
    const page = Number(this.queryParams.page) || 1;
    const limit = Number(this.queryParams.limit) || 10;
    this.page = page;
    this.limit = limit;
    this.skip = (page - 1) * limit;
    this.query.skip = this.skip;
    this.query.take = this.limit;
    return this;
  }
  sort() {
    const sortBy = this.queryParams.sortBy || "createdAt";
    const sortOrder = this.queryParams.sortOrder === "asc" ? "asc" : "desc";
    this.sortBy = sortBy;
    this.sortOrder = sortOrder;
    if (sortBy.includes(".")) {
      const parts = sortBy.split(".");
      if (parts.length === 2) {
        const [relation, nestedField] = parts;
        this.query.orderBy = {
          [relation]: {
            [nestedField]: sortOrder
          }
        };
      } else if (parts.length === 3) {
        const [relation, nestedRelation, nestedField] = parts;
        this.query.orderBy = {
          [relation]: {
            [nestedRelation]: {
              [nestedField]: sortOrder
            }
          }
        };
      } else {
        this.query.orderBy = {
          [sortBy]: sortOrder
        };
      }
    } else {
      this.query.orderBy = {
        [sortBy]: sortOrder
      };
    }
    return this;
  }
  fields() {
    const fieldsParam = this.queryParams.fields;
    if (fieldsParam && typeof fieldsParam === "string") {
      const fieldsArray = fieldsParam?.split(",").map((field) => field.trim());
      this.selectFields = {};
      fieldsArray?.forEach((field) => {
        if (this.selectFields) {
          this.selectFields[field] = true;
        }
      });
      this.query.select = this.selectFields;
      delete this.query.include;
    }
    return this;
  }
  include(relation) {
    if (this.selectFields) {
      return this;
    }
    this.query.include = {
      ...this.query.include,
      ...relation
    };
    return this;
  }
  dynamicInclude(includeConfig, defaultInclude) {
    if (this.selectFields) {
      return this;
    }
    const result = {};
    defaultInclude?.forEach((field) => {
      if (includeConfig[field]) {
        result[field] = includeConfig[field];
      }
    });
    const includeParam = this.queryParams.include;
    if (includeParam && typeof includeParam === "string") {
      const requestedRelations = includeParam.split(",").map((relation) => relation.trim());
      requestedRelations.forEach((relation) => {
        if (includeConfig[relation]) {
          result[relation] = includeConfig[relation];
        }
      });
    }
    this.query.include = {
      ...this.query.include,
      ...result
    };
    return this;
  }
  where(condition) {
    this.query.where = this.deepMerge(
      this.query.where,
      condition
    );
    this.countQuery.where = this.deepMerge(
      this.countQuery.where,
      condition
    );
    return this;
  }
  select(select) {
    this.query.select = select;
    delete this.query.include;
    return this;
  }
  async execute() {
    const [total, data] = await Promise.all([
      this.model.count(
        this.countQuery
      ),
      this.model.findMany(
        this.query
      )
    ]);
    const totalPages = Math.ceil(total / this.limit);
    return {
      data,
      meta: {
        page: this.page,
        limit: this.limit,
        total,
        totalPages
      }
    };
  }
  async count() {
    return await this.model.count(
      this.countQuery
    );
  }
  getQuery() {
    return this.query;
  }
  deepMerge(target, source) {
    const result = { ...target };
    for (const key in source) {
      if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) {
        if (result[key] && typeof result[key] === "object" && !Array.isArray(result[key])) {
          result[key] = this.deepMerge(
            result[key],
            source[key]
          );
        } else {
          result[key] = source[key];
        }
      } else {
        result[key] = source[key];
      }
    }
    return result;
  }
  parseFilterValue(value) {
    if (value === "true") {
      return true;
    }
    if (value === "false") {
      return false;
    }
    if (typeof value === "string" && !isNaN(Number(value)) && value != "") {
      return Number(value);
    }
    if (Array.isArray(value)) {
      return { in: value.map((item) => this.parseFilterValue(item)) };
    }
    return value;
  }
  parseRangeFilter(value) {
    const rangeQuery = {};
    Object.keys(value).forEach((operator) => {
      const operatorValue = value[operator];
      if (operatorValue === void 0) {
        return;
      }
      const parsedValue = typeof operatorValue === "string" && !isNaN(Number(operatorValue)) ? Number(operatorValue) : operatorValue;
      switch (operator) {
        case "lt":
        case "lte":
        case "gt":
        case "gte":
        case "equals":
        case "not":
        case "contains":
        case "startsWith":
        case "endsWith":
          rangeQuery[operator] = parsedValue;
          break;
        case "in":
        case "notIn":
          if (Array.isArray(operatorValue)) {
            rangeQuery[operator] = operatorValue;
          } else {
            rangeQuery[operator] = [parsedValue];
          }
          break;
        default:
          break;
      }
    });
    return Object.keys(rangeQuery).length > 0 ? rangeQuery : value;
  }
};

// src/app/modules/orders/order.helpers.ts
var resolveOrderItemImage = (item) => {
  const groupedImages = (item.variant?.optionValues ?? []).flatMap(({ optionValue }) => optionValue?.images ?? []).filter((image) => image.isDeleted !== true).sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  if (groupedImages[0]) {
    return groupedImages[0].url;
  }
  const productImage = (item.variant?.product?.images ?? []).filter((image) => image.isDeleted !== true).sort((a, b) => (a.position ?? 0) - (b.position ?? 0))[0];
  return productImage?.url ?? null;
};
var addOrderItemImages = (items) => (items ?? []).map(({ variant: _variant, ...item }) => ({
  ...item,
  image: resolveOrderItemImage({ variant: _variant ?? null })
}));

// src/app/modules/orders/orders.service.ts
import status9 from "http-status";
import { randomUUID } from "crypto";
var createOrder = async (userId, payload) => {
  return prisma.$transaction(async (transaction) => {
    const address = await transaction.address.findUnique({
      where: { userId }
    });
    if (!address || address.deletedAt !== null) {
      throw new AppError_default(
        status9.BAD_REQUEST,
        "Add a shipping address before placing an order."
      );
    }
    const cart = await transaction.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: true
              }
            }
          }
        }
      }
    });
    if (!cart || cart.items.length === 0) {
      throw new AppError_default(status9.BAD_REQUEST, "Your cart is empty.");
    }
    for (const item of cart.items) {
      if (item.variant.isDeleted || item.variant.product.isDeleted || item.variant.product.status !== "ACTIVE") {
        throw new AppError_default(
          status9.BAD_REQUEST,
          `${item.variant.product.name} is no longer available.`
        );
      }
    }
    const lineItems = cart.items.map((item) => {
      const unitPriceCents = Math.round(Number(item.variant.price) * 100);
      const totalPriceCents = unitPriceCents * item.quantity;
      return {
        totalPriceCents,
        data: {
          variantId: item.variantId,
          productName: item.variant.product.name,
          sku: item.variant.sku,
          unitPrice: unitPriceCents / 100,
          quantity: item.quantity,
          totalPrice: totalPriceCents / 100
        }
      };
    });
    const subtotalCents = lineItems.reduce(
      (total, item) => total + item.totalPriceCents,
      0
    );
    let couponId = null;
    let couponCode2 = null;
    let discountCents = 0;
    if (payload.couponCode) {
      const normalizedCode = payload.couponCode.trim().toUpperCase();
      const coupon = await transaction.coupon.findFirst({
        where: {
          code: normalizedCode,
          isActive: true,
          isDeleted: false
        }
      });
      if (!coupon) {
        throw new AppError_default(status9.BAD_REQUEST, "Invalid coupon code.");
      }
      const now = /* @__PURE__ */ new Date();
      if (now < coupon.startsAt || now > coupon.expiresAt) {
        throw new AppError_default(
          status9.BAD_REQUEST,
          "This coupon is expired or not yet available."
        );
      }
      if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
        throw new AppError_default(
          status9.BAD_REQUEST,
          "This coupon usage limit has been reached."
        );
      }
      if (coupon.minOrderAmount !== null && subtotalCents < Math.round(Number(coupon.minOrderAmount) * 100)) {
        throw new AppError_default(
          status9.BAD_REQUEST,
          "Your order does not meet the minimum order amount."
        );
      }
      if (coupon.usagePerUser !== null) {
        const usageCount = await transaction.couponUsage.count({
          where: {
            couponId: coupon.id,
            userId
          }
        });
        if (usageCount >= coupon.usagePerUser) {
          throw new AppError_default(
            status9.BAD_REQUEST,
            "You have already used this coupon the maximum number of times."
          );
        }
      }
      if (coupon.discountType === "PERCENTAGE") {
        discountCents = Math.round(
          subtotalCents * Number(coupon.discountValue) / 100
        );
        if (coupon.maxDiscountAmount !== null) {
          const maxDiscountCents = Math.round(
            Number(coupon.maxDiscountAmount) * 100
          );
          discountCents = Math.min(discountCents, maxDiscountCents);
        }
      } else {
        discountCents = Math.round(Number(coupon.discountValue) * 100);
      }
      discountCents = Math.min(discountCents, subtotalCents);
      couponId = coupon.id;
      couponCode2 = coupon.code;
      const couponUpdate = await transaction.coupon.updateMany({
        where: {
          id: coupon.id,
          usedCount: coupon.usedCount,
          isActive: true,
          isDeleted: false
        },
        data: {
          usedCount: {
            increment: 1
          }
        }
      });
      if (couponUpdate.count !== 1) {
        throw new AppError_default(
          status9.CONFLICT,
          "This coupon was just used or is no longer available. Please try again."
        );
      }
    }
    const shippingSettings = await transaction.shippingSettings.findFirst({
      where: { isActive: true }
    });
    if (!shippingSettings) {
      throw new AppError_default(
        status9.INTERNAL_SERVER_ERROR,
        "Shipping settings are not configured."
      );
    }
    const isInsideDhaka = address.district.trim().toLowerCase() === "dhaka";
    const shippingFeeCents = Math.round(
      Number(
        isInsideDhaka ? shippingSettings.insideDhakaFee : shippingSettings.outsideDhakaFee
      ) * 100
    );
    const grandTotalCents = subtotalCents - discountCents + shippingFeeCents;
    const subtotal = subtotalCents / 100;
    const shippingFee = shippingFeeCents / 100;
    const discountTotal = discountCents / 100;
    const grandTotal = grandTotalCents / 100;
    for (const item of cart.items) {
      const stockUpdate = await transaction.productVariant.updateMany({
        where: {
          id: item.variantId,
          isDeleted: false,
          stockQuantity: { gte: item.quantity }
        },
        data: {
          stockQuantity: { decrement: item.quantity }
        }
      });
      if (stockUpdate.count !== 1) {
        throw new AppError_default(
          status9.CONFLICT,
          `Insufficient stock for ${item.variant.product.name}.`
        );
      }
    }
    const order = await transaction.order.create({
      data: {
        orderNumber: `ORD-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`,
        userId,
        subtotal,
        shippingFee,
        discountTotal,
        tax: 0,
        grandTotal,
        shippingName: address.fullName,
        shippingPhone: address.phone,
        shippingAddress: [
          address.address1,
          address.address2,
          address.upozila,
          address.district
        ].filter(Boolean).join(", "),
        shippingCity: address.city,
        shippingCountry: address.country,
        items: {
          create: lineItems.map((item) => item.data)
        },
        payments: {
          create: {
            method: payload.paymentMethod,
            amount: grandTotal
          }
        }
      },
      include: {
        items: {
          include: {
            variant: {
              include: {
                optionValues: {
                  include: {
                    optionValue: {
                      include: {
                        images: {
                          where: { isDeleted: false },
                          orderBy: {
                            position: "asc"
                          }
                        }
                      }
                    }
                  }
                },
                product: {
                  include: {
                    images: {
                      where: { isDeleted: false },
                      orderBy: { position: "asc" }
                    }
                  }
                }
              }
            }
          }
        },
        payments: true
      }
    });
    if (couponId) {
      await transaction.couponUsage.create({
        data: {
          couponId,
          userId,
          orderId: order.id
        }
      });
    }
    await transaction.cartItem.deleteMany({
      where: { cartId: cart.id }
    });
    return {
      ...order,
      items: addOrderItemImages(order.items)
    };
  });
};
var getOrders = async (userId) => {
  const orders = await prisma.order.findMany({
    where: {
      userId,
      isDeleted: false
    },
    include: {
      items: {
        include: {
          variant: {
            include: {
              optionValues: {
                include: {
                  optionValue: {
                    include: {
                      images: {
                        where: { isDeleted: false },
                        orderBy: { position: "asc" }
                      }
                    }
                  }
                }
              },
              product: {
                include: {
                  images: {
                    where: { isDeleted: false },
                    orderBy: { position: "asc" }
                  }
                }
              }
            }
          }
        }
      },
      payments: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });
  return orders.map((order) => ({
    ...order,
    items: addOrderItemImages(order.items)
  }));
};
var getOrder = async (userId, orderId) => {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      userId,
      isDeleted: false
    },
    include: {
      items: {
        include: {
          variant: {
            include: {
              optionValues: {
                include: {
                  optionValue: {
                    include: {
                      images: {
                        where: { isDeleted: false },
                        orderBy: { position: "asc" }
                      }
                    }
                  }
                }
              },
              product: {
                include: {
                  images: {
                    where: { isDeleted: false },
                    orderBy: { position: "asc" }
                  }
                }
              }
            }
          }
        }
      },
      payments: true
    }
  });
  if (!order) {
    throw new AppError_default(status9.NOT_FOUND, "Order not found.");
  }
  return {
    ...order,
    items: addOrderItemImages(order.items)
  };
};
var cancelOrder = async (userId, orderId) => {
  return prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findFirst({
      where: {
        id: orderId,
        userId,
        isDeleted: false
      },
      include: {
        items: {
          where: { isDeleted: false }
        },
        payments: {
          where: { isDeleted: false }
        }
      }
    });
    if (!order) {
      throw new AppError_default(status9.NOT_FOUND, "Order not found.");
    }
    if (order.status !== "PENDING") {
      throw new AppError_default(
        status9.CONFLICT,
        "Only pending orders can be cancelled."
      );
    }
    const cancelledPayments = await transaction.payment.updateMany({
      where: {
        orderId,
        isDeleted: false,
        status: { in: ["PENDING", "FAILED", "CANCELLED"] }
      },
      data: {
        status: "CANCELLED"
      }
    });
    if (cancelledPayments.count !== order.payments.length) {
      throw new AppError_default(
        status9.CONFLICT,
        "Orders with paid or processing payments cannot be cancelled."
      );
    }
    const cancelledOrder = await transaction.order.updateMany({
      where: {
        id: orderId,
        userId,
        isDeleted: false,
        status: "PENDING"
      },
      data: {
        status: "CANCELLED"
      }
    });
    if (cancelledOrder.count !== 1) {
      throw new AppError_default(
        status9.CONFLICT,
        "This order can no longer be cancelled."
      );
    }
    for (const item of order.items) {
      const restoredVariant = await transaction.productVariant.updateMany(
        {
          where: { id: item.variantId },
          data: {
            stockQuantity: { increment: item.quantity }
          }
        }
      );
      if (restoredVariant.count !== 1) {
        throw new AppError_default(
          status9.CONFLICT,
          "Unable to restore inventory for this order."
        );
      }
    }
    const cancelled = await transaction.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                optionValues: {
                  include: {
                    optionValue: {
                      include: {
                        images: {
                          where: { isDeleted: false },
                          orderBy: {
                            position: "asc"
                          }
                        }
                      }
                    }
                  }
                },
                product: {
                  include: {
                    images: {
                      where: { isDeleted: false },
                      orderBy: { position: "asc" }
                    }
                  }
                }
              }
            }
          }
        },
        payments: true
      }
    });
    return {
      ...cancelled,
      items: addOrderItemImages(cancelled.items)
    };
  });
};
var OrdersService = {
  createOrder,
  getOrders,
  getOrder,
  cancelOrder
};

// src/app/modules/admin/admin.services.ts
var LOW_STOCK_THRESHOLD = 5;
var getAllUsers = async (query) => {
  const queryBuilder = new QueryBuilder(prisma.user, query, {
    searchableFields: ["name", "email"],
    filterableFields: ["role", "status"]
  });
  const result = await queryBuilder.search().filter().where({ isDeleted: false }).include({
    _count: {
      select: {
        orders: true
      }
    }
  }).paginate().sort().fields().execute();
  return result;
};
var updateUser = async (userId, actingAdminId, payload) => {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      isDeleted: false
    },
    select: {
      id: true
    }
  });
  if (!user) {
    throw new AppError_default(404, "User not found.");
  }
  if (userId === actingAdminId && (payload.role !== void 0 && payload.role !== UserRole.ADMIN || payload.status !== void 0 && payload.status !== UserStatus.ACTIVE)) {
    throw new AppError_default(
      400,
      "You cannot remove your own active administrator access."
    );
  }
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...payload.role !== void 0 ? { role: payload.role } : {},
      ...payload.status !== void 0 ? { status: payload.status } : {}
    }
  });
};
var getAllOrders = async (query) => {
  const queryBuilder = new QueryBuilder(prisma.order, query, {
    searchableFields: ["orderNumber", "shippingName", "user.email"],
    filterableFields: ["status", "userId"],
    relationTypes: {
      user: "one"
    }
  });
  const result = await queryBuilder.search().filter().where({ isDeleted: false }).include({
    user: {
      select: {
        id: true,
        name: true,
        email: true
      }
    },
    items: {
      where: { isDeleted: false },
      include: {
        variant: {
          include: {
            optionValues: {
              include: {
                optionValue: {
                  include: {
                    images: {
                      where: { isDeleted: false },
                      orderBy: { position: "asc" }
                    }
                  }
                }
              }
            },
            product: {
              include: {
                images: {
                  where: { isDeleted: false },
                  orderBy: { position: "asc" }
                }
              }
            }
          }
        }
      }
    },
    payments: {
      where: { isDeleted: false }
    }
  }).paginate().sort().fields().execute();
  return {
    ...result,
    data: result.data.map((order) => ({
      ...order,
      items: addOrderItemImages(
        order.items
      )
    }))
  };
};
var updateOrderStatus = async (orderId, payload) => {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      isDeleted: false
    },
    select: {
      id: true,
      userId: true,
      status: true
    }
  });
  if (!order) {
    throw new AppError_default(404, "Order not found.");
  }
  if (order.status === payload.status) {
    const unchanged = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        items: {
          include: {
            variant: {
              include: {
                optionValues: {
                  include: {
                    optionValue: {
                      include: {
                        images: {
                          where: { isDeleted: false },
                          orderBy: {
                            position: "asc"
                          }
                        }
                      }
                    }
                  }
                },
                product: {
                  include: {
                    images: {
                      where: { isDeleted: false },
                      orderBy: { position: "asc" }
                    }
                  }
                }
              }
            }
          }
        },
        payments: true
      }
    });
    return {
      ...unchanged,
      items: addOrderItemImages(unchanged.items)
    };
  }
  if (order.status === OrderStatus.CANCELLED || order.status === OrderStatus.REFUNDED) {
    throw new AppError_default(
      409,
      "Cancelled or refunded orders cannot change status."
    );
  }
  if (payload.status === OrderStatus.CANCELLED) {
    return OrdersService.cancelOrder(order.userId, orderId);
  }
  const result = await prisma.order.updateMany({
    where: {
      id: orderId,
      isDeleted: false,
      status: order.status
    },
    data: {
      status: payload.status
    }
  });
  if (result.count !== 1) {
    throw new AppError_default(409, "Order status changed; please try again.");
  }
  const updated = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      items: {
        include: {
          variant: {
            include: {
              optionValues: {
                include: {
                  optionValue: {
                    include: {
                      images: {
                        where: { isDeleted: false },
                        orderBy: { position: "asc" }
                      }
                    }
                  }
                }
              },
              product: {
                include: {
                  images: {
                    where: { isDeleted: false },
                    orderBy: { position: "asc" }
                  }
                }
              }
            }
          }
        }
      },
      payments: true
    }
  });
  return {
    ...updated,
    items: addOrderItemImages(updated.items)
  };
};
var getDashboardStats = async () => {
  const [
    totalUsers,
    activeUsers,
    inactiveUsers,
    bannedUsers,
    totalOrders,
    groupedOrders,
    totalProducts,
    activeProducts,
    lowStockVariants,
    paidPayments
  ] = await Promise.all([
    prisma.user.count({ where: { isDeleted: false } }),
    prisma.user.count({
      where: { isDeleted: false, status: UserStatus.ACTIVE }
    }),
    prisma.user.count({
      where: { isDeleted: false, status: UserStatus.INACTIVE }
    }),
    prisma.user.count({
      where: { isDeleted: false, status: UserStatus.BANNED }
    }),
    prisma.order.count({ where: { isDeleted: false } }),
    prisma.order.groupBy({
      by: ["status"],
      where: { isDeleted: false },
      _count: { _all: true }
    }),
    prisma.product.count({ where: { isDeleted: false } }),
    prisma.product.count({
      where: {
        isDeleted: false,
        status: "ACTIVE"
      }
    }),
    prisma.productVariant.count({
      where: {
        isDeleted: false,
        stockQuantity: { lte: LOW_STOCK_THRESHOLD },
        product: {
          isDeleted: false,
          status: "ACTIVE"
        }
      }
    }),
    prisma.payment.aggregate({
      where: {
        isDeleted: false,
        status: "PAID",
        order: {
          isDeleted: false,
          status: {
            notIn: [OrderStatus.CANCELLED, OrderStatus.REFUNDED]
          }
        }
      },
      _sum: {
        amount: true
      }
    })
  ]);
  const orderCountsByStatus = Object.fromEntries(
    Object.values(OrderStatus).map((status27) => [
      status27,
      groupedOrders.find((group) => group.status === status27)?._count._all ?? 0
    ])
  );
  return {
    users: {
      total: totalUsers,
      active: activeUsers,
      inactive: inactiveUsers,
      banned: bannedUsers
    },
    orders: {
      total: totalOrders,
      byStatus: orderCountsByStatus
    },
    products: {
      total: totalProducts,
      active: activeProducts,
      lowStockVariants,
      lowStockThreshold: LOW_STOCK_THRESHOLD
    },
    revenue: Number(paidPayments._sum.amount ?? 0)
  };
};
var AdminServices = {
  getAllUsers,
  updateUser,
  getAllOrders,
  updateOrderStatus,
  getDashboardStats
};

// src/app/modules/admin/admin.validation.ts
import { z as z3 } from "zod";
var updateUserSchema = z3.object({
  role: z3.enum(UserRole).optional(),
  status: z3.enum(UserStatus).optional()
}).refine((payload) => Object.keys(payload).length > 0, {
  message: "At least one of role or status must be provided."
});
var updateOrderStatusSchema = z3.object({
  status: z3.enum(OrderStatus)
});

// src/app/modules/admin/admin.controller.ts
var getAllUsers2 = catchAsync(async (req, res) => {
  const result = await AdminServices.getAllUsers(
    req.query
  );
  sendResponse(res, {
    httpStatusCode: status10.OK,
    success: true,
    message: "Users retrieved successfully.",
    data: result.data,
    meta: result.meta
  });
});
var updateUser2 = catchAsync(async (req, res) => {
  const payload = updateUserSchema.parse(req.body);
  const result = await AdminServices.updateUser(
    req.params.userId,
    req.user.userId,
    payload
  );
  sendResponse(res, {
    httpStatusCode: status10.OK,
    success: true,
    message: "User updated successfully.",
    data: result
  });
});
var getAllOrders2 = catchAsync(async (req, res) => {
  const result = await AdminServices.getAllOrders(
    req.query
  );
  sendResponse(res, {
    httpStatusCode: status10.OK,
    success: true,
    message: "Orders retrieved successfully.",
    data: result.data,
    meta: result.meta
  });
});
var updateOrderStatus2 = catchAsync(async (req, res) => {
  const payload = updateOrderStatusSchema.parse(req.body);
  const result = await AdminServices.updateOrderStatus(
    req.params.orderId,
    payload
  );
  sendResponse(res, {
    httpStatusCode: status10.OK,
    success: true,
    message: "Order status updated successfully.",
    data: result
  });
});
var getDashboardStats2 = catchAsync(async (_req, res) => {
  const result = await AdminServices.getDashboardStats();
  sendResponse(res, {
    httpStatusCode: status10.OK,
    success: true,
    message: "Dashboard statistics retrieved successfully.",
    data: result
  });
});
var AdminController = {
  getAllUsers: getAllUsers2,
  updateUser: updateUser2,
  getAllOrders: getAllOrders2,
  updateOrderStatus: updateOrderStatus2,
  getDashboardStats: getDashboardStats2
};

// src/app/modules/admin/admin.routes.ts
var router2 = Router2();
router2.use(checkAuth(UserRole.ADMIN));
router2.get("/users", AdminController.getAllUsers);
router2.patch("/users/:userId", AdminController.updateUser);
router2.get("/orders", AdminController.getAllOrders);
router2.patch("/orders/:orderId/status", AdminController.updateOrderStatus);
router2.get("/dashboard", AdminController.getDashboardStats);
var AdminRoutes = router2;

// src/app/modules/auth/auth.routes.ts
import { Router as Router3 } from "express";

// src/app/modules/auth/auth.controller.ts
import status13 from "http-status";

// src/lib/auth.ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { bearer } from "better-auth/plugins";
import { emailOTP } from "better-auth/plugins/email-otp";

// src/app/utils/email.ts
import ejs from "ejs";
import status11 from "http-status";
import nodemailer from "nodemailer";
import path2 from "path";
var port = Number(envVars.EMAIL_SENDER.SMTP_PORT);
var transporter = nodemailer.createTransport({
  host: envVars.EMAIL_SENDER.SMTP_HOST,
  secure: port === 465,
  auth: {
    user: envVars.EMAIL_SENDER.SMTP_USER,
    pass: envVars.EMAIL_SENDER.SMTP_PASS
  },
  port: Number(envVars.EMAIL_SENDER.SMTP_PORT)
});
var sendEmail = async ({
  subject,
  templateData,
  templateName,
  to,
  attachments
}) => {
  try {
    const templatePath = path2.resolve(
      process.cwd(),
      `src/app/templates/${templateName}.ejs`
    );
    const html = await ejs.renderFile(templatePath, {
      ...templateData,
      subject
    });
    const info = await transporter.sendMail({
      from: envVars.EMAIL_SENDER.SMTP_FROM,
      to,
      subject,
      html,
      attachments: attachments?.map((attachment) => ({
        filename: attachment.filename,
        content: attachment.content,
        contentType: attachment.contentType
      }))
    });
    console.log(`Email sent to ${to} : ${info.messageId}`);
  } catch (error) {
    console.log("Email Sending Error", error.message);
    throw new AppError_default(
      status11.INTERNAL_SERVER_ERROR,
      "Failed to send email"
    );
  }
};

// src/lib/auth.ts
var auth = betterAuth({
  baseURL: envVars.BETTER_AUTH_URL,
  secret: envVars.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: "postgresql"
    // or "mysql", "postgresql", ...etc
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true
  },
  socialProviders: {
    google: {
      clientId: envVars.GOOGLE_CLIENT_ID,
      clientSecret: envVars.GOOGLE_CLIENT_SECRET
    }
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: UserRole.USER
      },
      status: {
        type: "string",
        required: true,
        defaultValue: UserStatus.ACTIVE
      },
      needPasswordChange: {
        type: "boolean",
        required: true,
        defaultValue: false
      },
      isDeleted: {
        type: "boolean",
        required: true,
        defaultValue: false
      },
      deletedAt: {
        type: "date",
        required: false,
        defaultValue: null
      }
    }
  },
  plugins: [
    bearer(),
    emailOTP({
      overrideDefaultEmailVerification: true,
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "email-verification") {
          const user = await prisma.user.findUnique({
            where: {
              email
            }
          });
          if (!user) {
            console.error(
              `User with email ${email} not found. Cannot send verification OTP.`
            );
            return;
          }
          if (user && user.role === UserRole.ADMIN) {
            console.log(
              `User with email ${email} is Admin. Skipping sending verification OTP.`
            );
            return;
          }
          if (user && !user.emailVerified) {
            await sendEmail({
              to: email,
              subject: "Verify Email OTP",
              templateName: "otp",
              templateData: {
                name: user.name,
                otp
              }
            });
          }
        } else if (type === "forget-password") {
          const user = await prisma.user.findUnique({
            where: {
              email
            }
          });
          if (user) {
            await sendEmail({
              to: email,
              subject: "Password Reset OTP",
              templateName: "otp",
              templateData: {
                name: user.name,
                otp
              }
            });
          }
        }
      },
      expiresIn: 2 * 60,
      // 2 minutes in seconds
      otpLength: 6
    })
  ],
  session: {
    expiresIn: 60 * 60 * 60 * 24,
    // 1 day in seconds
    updateAge: 60 * 60 * 60 * 24,
    // 1 day in seconds
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60 * 60 * 24
      // 1 day in seconds
    }
  },
  redirectURLs: {
    signIn: `${envVars.BETTER_AUTH_URL}/api/v1/auth/google/success`
  },
  trustedOrigins: [
    process.env.BETTER_AUTH_URL || "http://localhost:5000",
    envVars.FRONTEND_URL
  ],
  advanced: {
    // disableCSRFCheck: true,
    useSecureCookies: false,
    cookies: {
      state: {
        attributes: {
          sameSite: "none",
          secure: true,
          httpOnly: true,
          path: "/"
        }
      },
      sessionToken: {
        attributes: {
          sameSite: "none",
          secure: true,
          httpOnly: true,
          path: "/"
        }
      }
    }
  }
});

// src/app/utils/cookie.ts
var setCookie = (res, key, value, options) => {
  res.cookie(key, value, options);
};
var getCookie = (req, key) => {
  return req.cookies[key];
};
var clearCookie = (res, key, options) => {
  res.clearCookie(key, options);
};
var CookieUtils = {
  setCookie,
  getCookie,
  clearCookie
};

// src/app/utils/token.ts
var getAccessToken = (payload) => {
  const accessToken = jwtUtils.createToken(
    payload,
    envVars.ACCESS_TOKEN_SECRET,
    { expiresIn: envVars.ACCESS_TOKEN_EXPIRES_IN }
  );
  return accessToken;
};
var getRefreshToken = (payload) => {
  const refreshToken = jwtUtils.createToken(
    payload,
    envVars.REFRESH_TOKEN_SECRET,
    { expiresIn: envVars.REFRESH_TOKEN_EXPIRES_IN }
  );
  return refreshToken;
};
var setAccessTokenCookie = (res, token) => {
  CookieUtils.setCookie(res, "accessToken", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    //1 day
    maxAge: 60 * 60 * 24 * 1e3
  });
};
var setRefreshTokenCookie = (res, token) => {
  CookieUtils.setCookie(res, "refreshToken", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    //7d
    maxAge: 60 * 60 * 24 * 1e3 * 7
  });
};
var setBetterAuthSessionCookie = (res, token) => {
  CookieUtils.setCookie(res, "better-auth.session_token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    //1 day
    maxAge: 60 * 60 * 24 * 1e3
  });
};
var tokenUtils = {
  getAccessToken,
  getRefreshToken,
  setAccessTokenCookie,
  setRefreshTokenCookie,
  setBetterAuthSessionCookie
};

// src/app/modules/auth/auth.service.ts
import status12 from "http-status";
var registerUser = async (payload) => {
  const { name, email, password } = payload;
  const isUserExist = await prisma.user.findUnique({
    where: {
      email
    }
  });
  if (isUserExist) {
    throw new AppError_default(status12.BAD_REQUEST, "User already exists");
  }
  const data = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password
    }
  });
  return data;
};
var verifyEmail = async (email, otp) => {
  const result = await auth.api.verifyEmailOTP({
    body: {
      email,
      otp
    }
  });
  if (result.status && !result.user.emailVerified) {
    await prisma.user.update({
      where: {
        email
      },
      data: {
        emailVerified: true
      }
    });
  }
};
var loginUser = async (payload) => {
  const { email, password } = payload;
  const data = await auth.api.signInEmail({
    body: {
      email,
      password
    }
  });
  if (data.user.status === UserStatus.BANNED) {
    throw new AppError_default(status12.FORBIDDEN, "User is banned");
  }
  if (data.user.isDeleted || data.user.status === UserStatus.INACTIVE) {
    throw new AppError_default(status12.NOT_FOUND, "User is deleted");
  }
  const accessToken = tokenUtils.getAccessToken({
    userId: data.user.id,
    role: data.user.role,
    name: data.user.name,
    email: data.user.email,
    status: data.user.status,
    isDeleted: data.user.isDeleted,
    emailVerified: data.user.emailVerified
  });
  const refreshToken = tokenUtils.getRefreshToken({
    userId: data.user.id,
    role: data.user.role,
    name: data.user.name,
    email: data.user.email,
    status: data.user.status,
    isDeleted: data.user.isDeleted,
    emailVerified: data.user.emailVerified
  });
  return {
    ...data,
    accessToken,
    refreshToken
  };
};
var getMe = async (user) => {
  const isUserExists = await prisma.user.findUnique({
    where: {
      id: user.userId
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true
    }
  });
  if (!isUserExists) {
    throw new AppError_default(status12.NOT_FOUND, "User not found");
  }
  const { id, ...rest } = isUserExists;
  const formattedData = { userId: id, ...rest };
  return formattedData;
};
var getNewToken = async (refreshToken, sessionToken) => {
  const isSessionTokenExists = await prisma.session.findUnique({
    where: {
      token: sessionToken
    },
    include: {
      user: true
    }
  });
  if (!isSessionTokenExists) {
    throw new AppError_default(status12.UNAUTHORIZED, "Invalid session token");
  }
  const verifiedRefreshToken = jwtUtils.verifyToken(
    refreshToken,
    envVars.REFRESH_TOKEN_SECRET
  );
  if (!verifiedRefreshToken.success && verifiedRefreshToken.error) {
    throw new AppError_default(status12.UNAUTHORIZED, "Invalid refresh token");
  }
  const data = verifiedRefreshToken.data;
  const newAccessToken = tokenUtils.getAccessToken({
    userId: data.userId,
    role: data.role,
    name: data.name,
    email: data.email,
    status: data.status,
    isDeleted: data.isDeleted,
    emailVerified: data.emailVerified
  });
  const newRefreshToken = tokenUtils.getRefreshToken({
    userId: data.userId,
    role: data.role,
    name: data.name,
    email: data.email,
    status: data.status,
    isDeleted: data.isDeleted,
    emailVerified: data.emailVerified
  });
  const { token } = await prisma.session.update({
    where: {
      token: sessionToken
    },
    data: {
      token: sessionToken,
      expiresAt: new Date(Date.now() + 60 * 60 * 60 * 24 * 1e3),
      updatedAt: /* @__PURE__ */ new Date()
    }
  });
  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    sessionToken: token
  };
};
var changePassword = async (payload, sessionToken) => {
  const session = await auth.api.getSession({
    headers: new Headers({
      Authorization: `Bearer ${sessionToken}`
    })
  });
  if (!session) {
    throw new AppError_default(status12.UNAUTHORIZED, "Invalid Session Token");
  }
  const { currentPassword, newPassword } = payload;
  const result = await auth.api.changePassword({
    body: {
      currentPassword,
      newPassword,
      revokeOtherSessions: true
    },
    headers: new Headers({
      Authorization: `Bearer ${sessionToken}`
    })
  });
  if (session.user.needPasswordChange) {
    await prisma.user.update({
      where: {
        id: session.user.id
      },
      data: {
        needPasswordChange: false
      }
    });
  }
  const accessToken = tokenUtils.getAccessToken({
    userId: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    status: session.user.status,
    isDeleted: session.user.isDeleted,
    emailVerified: session.user.emailVerified
  });
  const refreshToken = tokenUtils.getRefreshToken({
    userId: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    status: session.user.status,
    isDeleted: session.user.isDeleted,
    emailVerified: session.user.emailVerified
  });
  return {
    ...result,
    accessToken,
    refreshToken
  };
};
var logoutUser = async (sessionToken) => {
  const result = await auth.api.signOut({
    headers: new Headers({
      Authorization: `Bearer ${sessionToken}`
    })
  });
  return result;
};
var forgetPassword = async (email) => {
  const isUserExist = await prisma.user.findUnique({
    where: {
      email
    }
  });
  if (!isUserExist) {
    throw new AppError_default(status12.NOT_FOUND, "User not found");
  }
  if (!isUserExist.emailVerified) {
    throw new AppError_default(status12.BAD_REQUEST, "Email not verified!");
  }
  if (isUserExist.isDeleted || isUserExist.status === UserStatus.INACTIVE) {
    throw new AppError_default(status12.NOT_FOUND, "User not found");
  }
  await auth.api.requestPasswordResetEmailOTP({
    body: { email }
  });
};
var resetPassword = async (email, otp, newPassword) => {
  const isUserExist = await prisma.user.findUnique({
    where: {
      email
    }
  });
  if (!isUserExist) {
    throw new AppError_default(status12.NOT_FOUND, "User not found");
  }
  if (!isUserExist.emailVerified) {
    throw new AppError_default(status12.BAD_REQUEST, "Email not verified");
  }
  if (isUserExist.isDeleted || isUserExist.status === UserStatus.INACTIVE) {
    throw new AppError_default(status12.NOT_FOUND, "User not found");
  }
  await auth.api.resetPasswordEmailOTP({
    body: {
      email,
      otp,
      password: newPassword
    }
  });
  if (isUserExist.needPasswordChange) {
    await prisma.user.update({
      where: {
        id: isUserExist.id
      },
      data: {
        needPasswordChange: false
      }
    });
  }
  await prisma.session.deleteMany({
    where: {
      userId: isUserExist.id
    }
  });
};
var googleLoginSuccess = async (session) => {
  const accessToken = tokenUtils.getAccessToken({
    userId: session.user.id,
    role: session.user.role,
    name: session.user.name
  });
  const refreshToken = tokenUtils.getRefreshToken({
    userId: session.user.id,
    role: session.user.role,
    name: session.user.name
  });
  return {
    accessToken,
    refreshToken
  };
};
var AuthService = {
  registerUser,
  loginUser,
  getMe,
  getNewToken,
  changePassword,
  logoutUser,
  forgetPassword,
  resetPassword,
  verifyEmail,
  googleLoginSuccess
};

// src/app/modules/auth/auth.controller.ts
var registerUser2 = catchAsync(async (req, res) => {
  const payload = req.body;
  const result = await AuthService.registerUser(payload);
  sendResponse(res, {
    httpStatusCode: status13.CREATED,
    success: true,
    message: "User registered successfully",
    data: result
  });
});
var loginUser2 = catchAsync(async (req, res) => {
  const payload = req.body;
  const result = await AuthService.loginUser(payload);
  const { accessToken, refreshToken, token, ...rest } = result;
  tokenUtils.setAccessTokenCookie(res, accessToken);
  tokenUtils.setRefreshTokenCookie(res, refreshToken);
  tokenUtils.setBetterAuthSessionCookie(res, token);
  sendResponse(res, {
    httpStatusCode: status13.OK,
    success: true,
    message: "User Logged in successfully",
    data: {
      token,
      accessToken,
      refreshToken,
      ...rest
    }
  });
});
var verifyEmail2 = catchAsync(async (req, res) => {
  const { email, otp } = req.body;
  await AuthService.verifyEmail(email, otp);
  sendResponse(res, {
    httpStatusCode: status13.OK,
    success: true,
    message: "Email verified successfully"
  });
});
var changePassword2 = catchAsync(async (req, res) => {
  const payload = req.body;
  const betterAuthSessionToken = req.cookies["__Secure-better-auth.session_token"] || req.cookies["better-auth.session_token"] || req.headers["x-session-token"] || // ✅ mobile sends this
  payload.sessionToken || // ✅ or in body
  null;
  if (!betterAuthSessionToken) {
    throw new AppError_default(status13.UNAUTHORIZED, "No session token found");
  }
  const { sessionToken: _, ...cleanPayload } = payload;
  const result = await AuthService.changePassword(
    cleanPayload,
    betterAuthSessionToken
  );
  const { accessToken, refreshToken, token } = result;
  tokenUtils.setAccessTokenCookie(res, accessToken);
  tokenUtils.setRefreshTokenCookie(res, refreshToken);
  tokenUtils.setBetterAuthSessionCookie(res, token);
  sendResponse(res, {
    httpStatusCode: status13.OK,
    success: true,
    message: "Password changed successfully",
    data: result
  });
});
var logoutUser2 = catchAsync(async (req, res) => {
  const betterAuthSessionToken = req.cookies["better-auth.session_token"];
  const result = await AuthService.logoutUser(betterAuthSessionToken);
  CookieUtils.clearCookie(res, "accessToken", {
    httpOnly: true,
    secure: true,
    sameSite: "none"
  });
  CookieUtils.clearCookie(res, "refreshToken", {
    httpOnly: true,
    secure: true,
    sameSite: "none"
  });
  CookieUtils.clearCookie(res, "better-auth.session_token", {
    httpOnly: true,
    secure: true,
    sameSite: "none"
  });
  sendResponse(res, {
    httpStatusCode: status13.OK,
    success: true,
    message: "User logged out successfully",
    data: result
  });
});
var forgetPassword2 = catchAsync(async (req, res) => {
  const { email } = req.body;
  await AuthService.forgetPassword(email);
  sendResponse(res, {
    httpStatusCode: status13.OK,
    success: true,
    message: "Passwrd reset OTP sent to email successfully"
  });
});
var resetPassword2 = catchAsync(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  await AuthService.resetPassword(email, otp, newPassword);
  sendResponse(res, {
    httpStatusCode: status13.OK,
    success: true,
    message: "Password reset successfully"
  });
});
var getMe2 = catchAsync(async (req, res) => {
  const user = req.user;
  console.log({ user });
  const result = await AuthService.getMe(user);
  sendResponse(res, {
    httpStatusCode: status13.OK,
    success: true,
    message: "User profile fetched successfully",
    data: result
  });
});
var getNewToken2 = catchAsync(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  const betterAuthSessionToken = req.cookies["better-auth.session_token"];
  if (!refreshToken) {
    throw new AppError_default(status13.UNAUTHORIZED, "Refresh token is missing");
  }
  const result = await AuthService.getNewToken(
    refreshToken,
    betterAuthSessionToken
  );
  const { accessToken, refreshToken: newRefreshToken, sessionToken } = result;
  tokenUtils.setAccessTokenCookie(res, accessToken);
  tokenUtils.setRefreshTokenCookie(res, newRefreshToken);
  tokenUtils.setBetterAuthSessionCookie(res, sessionToken);
  sendResponse(res, {
    httpStatusCode: status13.OK,
    success: true,
    message: "New tokens generated successfully",
    data: {
      accessToken,
      refreshToken: newRefreshToken,
      sessionToken
    }
  });
});
var googleLogin = catchAsync((req, res) => {
  const redirectPath = req.query.redirect || "/dashboard";
  const encodedRedirectPath = encodeURIComponent(redirectPath);
  const callbackURL = `${envVars.BETTER_AUTH_URL}/api/v1/auth/google/success?redirect=${encodedRedirectPath}`;
  res.render("googleRedirect", {
    callbackURL,
    betterAuthUrl: envVars.BETTER_AUTH_URL
  });
});
var googleLoginSuccess2 = catchAsync(async (req, res) => {
  const redirectPath = req.query.redirect || "/dashboard";
  const sessionToken = req.cookies["better-auth.session_token"];
  if (!sessionToken) {
    return res.redirect(`${envVars.FRONTEND_URL}/login?error=oauth_failed`);
  }
  const session = await auth.api.getSession({
    headers: {
      Cookie: `better-auth.session_token=${sessionToken}`
    }
  });
  if (!session) {
    return res.redirect(
      `${envVars.FRONTEND_URL}/login?error=no_session_found`
    );
  }
  if (session && !session.user) {
    return res.redirect(
      `${envVars.FRONTEND_URL}/login?error=no_user_found`
    );
  }
  const result = await AuthService.googleLoginSuccess(session);
  const { accessToken, refreshToken } = result;
  tokenUtils.setAccessTokenCookie(res, accessToken);
  tokenUtils.setRefreshTokenCookie(res, refreshToken);
  const isValidRedirectPath = redirectPath.startsWith("/") && !redirectPath.startsWith("//");
  const finalRedirectPath = isValidRedirectPath ? redirectPath : "/dashboard";
  res.redirect(`${envVars.FRONTEND_URL}${finalRedirectPath}`);
});
var handleOAuthError = catchAsync((req, res) => {
  const error = req.query.error || "oauth_failed";
  res.redirect(`${envVars.FRONTEND_URL}/login?error=${error}`);
});
var AuthController = {
  registerUser: registerUser2,
  loginUser: loginUser2,
  verifyEmail: verifyEmail2,
  changePassword: changePassword2,
  forgetPassword: forgetPassword2,
  resetPassword: resetPassword2,
  getMe: getMe2,
  getNewToken: getNewToken2,
  logoutUser: logoutUser2,
  handleOAuthError,
  googleLogin,
  googleLoginSuccess: googleLoginSuccess2
};

// src/app/modules/auth/auth.routes.ts
var router3 = Router3();
router3.post("/register", AuthController.registerUser);
router3.post("/login", AuthController.loginUser);
router3.get(
  "/me",
  checkAuth(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR),
  AuthController.getMe
);
router3.post("/refresh-token", AuthController.getNewToken);
router3.post(
  "/change-password",
  checkAuth(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR),
  AuthController.changePassword
);
router3.post(
  "/logout",
  checkAuth(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR),
  AuthController.logoutUser
);
router3.post("/verify-email", AuthController.verifyEmail);
router3.post("/forget-password", AuthController.forgetPassword);
router3.post("/reset-password", AuthController.resetPassword);
router3.get("/login/google", AuthController.googleLogin);
router3.get("/google/success", AuthController.googleLoginSuccess);
router3.get("/oauth/error", AuthController.handleOAuthError);
var AuthRoutes = router3;

// src/app/modules/banner/banner.routes.ts
import { Router as Router4 } from "express";

// src/app/middleware/upload.ts
import multer from "multer";
var upload = multer({
  storage: multer.memoryStorage()
});

// src/app/modules/banner/banner.controller.ts
import status14 from "http-status";

// src/services/cloudinary/cloudinary.service.ts
import streamifier from "streamifier";

// src/app/config/cloudinary.ts
import { v2 as cloudinary } from "cloudinary";
cloudinary.config({
  cloud_name: envVars.CLOUDINARY.CLOUDINARY_CLOUD_NAME,
  api_key: envVars.CLOUDINARY.CLOUDINARY_API_KEY,
  api_secret: envVars.CLOUDINARY.CLOUDINARY_API_SECRET
});
var cloudinary_default = cloudinary;

// src/services/cloudinary/cloudinary.service.ts
var CloudinaryService = class {
  async upload(file, options = {}) {
    const uploadOptions = {
      resource_type: options.resourceType ?? "image"
    };
    if (options.folder) {
      uploadOptions.folder = options.folder;
    }
    if (options.publicId) {
      uploadOptions.public_id = options.publicId;
    }
    if (options.overwrite !== void 0) {
      uploadOptions.overwrite = options.overwrite;
    }
    return new Promise((resolve, reject) => {
      const stream = cloudinary_default.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) {
            return reject(error);
          }
          if (!result) {
            return reject(new Error("Cloudinary upload failed."));
          }
          resolve(result);
        }
      );
      streamifier.createReadStream(file.buffer).pipe(stream);
    });
  }
  async delete(publicId) {
    return cloudinary_default.uploader.destroy(publicId);
  }
};
var cloudinary_service_default = new CloudinaryService();

// src/app/config/cloudinary.folders.ts
var ROOT = "spark-ecommerce";
var CloudinaryFolders = {
  brand: {
    brandLogo: `${ROOT}/brand/brandLogo`
    // authoritySign: `${ROOT}/employees/AuthoritySign`,
    // employeeSign: `${ROOT}/employees/EmoloyeeSign`,
    // experience: `${ROOT}/employees/Experience`,
  },
  category: {
    categoryImg: `${ROOT}/categories/categoryImg`
  },
  banner: {
    bannerImage: `${ROOT}/banners/bannerImages`
  },
  student: {
    profile: `${ROOT}/students/profile`,
    studentSign: `${ROOT}/students/studentSign`,
    guardianSign: `${ROOT}/students/guardianSign`,
    authoritySign: `${ROOT}/students/AuthoritySign`
  },
  product: {
    productImage: `${ROOT}/products/productImages`,
    variantImage: `${ROOT}/products/variantImages`
  }
  // add more as your project grows
};

// src/app/modules/banner/banner.services.ts
var getBannerImages = async () => {
  return await prisma.bannerImage.findMany({
    where: { isDeleted: false },
    orderBy: { position: "asc" },
    select: {
      id: true,
      url: true,
      position: true
    }
  });
};
var createBanner = async (files) => {
  const bannerFiles = files?.bannerImages ?? [];
  if (bannerFiles.length === 0) {
    throw new AppError_default(400, "At least one banner image is required.");
  }
  const lastBannerImage = await prisma.bannerImage.findFirst({
    where: { isDeleted: false },
    orderBy: { position: "desc" },
    select: { position: true }
  });
  const firstPosition = (lastBannerImage?.position ?? -1) + 1;
  const uploadedImages = [];
  try {
    for (const [index, file] of bannerFiles.entries()) {
      const uploaded = await cloudinary_service_default.upload(file, {
        folder: CloudinaryFolders.banner.bannerImage
      });
      uploadedImages.push({
        file,
        position: firstPosition + index,
        secureUrl: uploaded.secure_url,
        publicId: uploaded.public_id
      });
    }
    return await prisma.$transaction(
      uploadedImages.map(
        ({ file, position, secureUrl, publicId }) => prisma.bannerImage.create({
          data: {
            url: secureUrl,
            urlName: file.originalname,
            publicId,
            type: file.mimetype,
            position
          }
        })
      )
    );
  } catch (error) {
    await Promise.all(
      uploadedImages.map(
        ({ publicId }) => cloudinary_service_default.delete(publicId)
      )
    );
    throw error;
  }
};
var updateBannerPositions = async (positions) => {
  const bannerImages = await prisma.bannerImage.findMany({
    orderBy: { position: "asc" }
  });
  if (positions.length !== bannerImages.length) {
    throw new AppError_default(
      400,
      "Provide one position for each existing banner image."
    );
  }
  const updates = bannerImages.map((bannerImage, index) => {
    const position = positions[index];
    if (position === void 0) {
      throw new AppError_default(
        400,
        "Provide one position for each existing banner image."
      );
    }
    return prisma.bannerImage.update({
      where: { id: bannerImage.id },
      data: { position }
    });
  });
  await prisma.$transaction(updates);
};
var deleteBannerImage = async (bannerImageId) => {
  const bannerImage = await prisma.bannerImage.findUnique({
    where: { id: bannerImageId }
  });
  if (!bannerImage) {
    throw new AppError_default(404, "Banner image not found.");
  }
  await cloudinary_service_default.delete(bannerImage.publicId);
  await prisma.bannerImage.delete({
    where: { id: bannerImageId }
  });
  const remainingBannerImages = await prisma.bannerImage.findMany({
    orderBy: { position: "asc" }
  });
  await prisma.$transaction(
    remainingBannerImages.map(
      (image, position) => prisma.bannerImage.update({
        where: { id: image.id },
        data: { position }
      })
    )
  );
};
var bannerService = {
  getBannerImages,
  createBanner,
  updateBannerPositions,
  deleteBannerImage
};

// src/app/modules/banner/banner.validation.ts
import z4 from "zod";
var updateBannerPositionsSchema = z4.object({
  positions: z4.array(z4.coerce.number().int().min(0))
});

// src/app/modules/banner/banner.controller.ts
var getBannerImages2 = catchAsync(async (req, res) => {
  const result = await bannerService.getBannerImages();
  sendResponse(res, {
    httpStatusCode: status14.OK,
    success: true,
    message: "Banner images fetched successfully",
    data: result
  });
});
var createBanner2 = catchAsync(async (req, res) => {
  const files = req.files;
  const result = await bannerService.createBanner(files);
  sendResponse(res, {
    httpStatusCode: status14.CREATED,
    success: true,
    message: "Banner images created successfully",
    data: result
  });
});
var updateBannerPositions2 = catchAsync(
  async (req, res) => {
    const { positions } = updateBannerPositionsSchema.parse(req.body);
    await bannerService.updateBannerPositions(positions);
    sendResponse(res, {
      httpStatusCode: status14.OK,
      success: true,
      message: "Banner image positions updated successfully"
    });
  }
);
var deleteBannerImage2 = catchAsync(async (req, res) => {
  const { bannerImageId } = req.params;
  await bannerService.deleteBannerImage(bannerImageId);
  sendResponse(res, {
    httpStatusCode: status14.OK,
    success: true,
    message: "Banner image deleted successfully"
  });
});
var BannerController = {
  getBannerImages: getBannerImages2,
  createBanner: createBanner2,
  updateBannerPositions: updateBannerPositions2,
  deleteBannerImage: deleteBannerImage2
};

// src/app/modules/banner/banner.routes.ts
var router4 = Router4();
router4.get("/", BannerController.getBannerImages);
router4.patch(
  "/positions",
  checkAuth(UserRole.ADMIN),
  BannerController.updateBannerPositions
);
router4.post(
  "/",
  checkAuth(UserRole.ADMIN),
  upload.fields([{ name: "bannerImages" }]),
  BannerController.createBanner
);
router4.delete(
  "/:bannerImageId",
  checkAuth(UserRole.ADMIN),
  BannerController.deleteBannerImage
);
var BannerRoutes = router4;

// src/app/modules/brand/brand.routes.ts
import { Router as Router5 } from "express";

// src/app/modules/brand/brand.controller.ts
import status15 from "http-status";

// src/app/modules/brand/brand.constant.ts
var brandSearchableFields = ["name", "slug"];
var brandFilterableFields = [];

// src/app/modules/brand/brand.service.ts
var getAllBrand = async (query) => {
  const queryBuilder = new QueryBuilder(prisma.brand, query, {
    searchableFields: brandSearchableFields,
    filterableFields: brandFilterableFields
  });
  const result = await queryBuilder.search().filter().where({
    isDeleted: false
  }).include({
    _count: {
      select: {
        products: true
      }
    }
  }).paginate().sort().fields().execute();
  const brands = result.data;
  return {
    data: brands.map(({ _count, ...brand }) => ({
      ...brand,
      products: _count.products
    })),
    meta: result.meta
  };
};
var getDeletedBrands = async (query) => {
  const queryBuilder = new QueryBuilder(prisma.brand, query, {
    searchableFields: brandSearchableFields,
    filterableFields: brandFilterableFields
  });
  const result = await queryBuilder.search().filter().where({
    isDeleted: true
  }).include({
    _count: {
      select: {
        products: true
      }
    }
  }).paginate().sort().fields().execute();
  const brands = result.data;
  return {
    data: brands.map(({ _count, ...brand }) => ({
      ...brand,
      products: _count.products
    })),
    meta: result.meta
  };
};
var getBrandbyId = async (id) => {
  const result = await prisma.brand.findFirst({
    where: {
      id,
      isDeleted: false
    },
    include: {
      _count: {
        select: {
          products: true
        }
      }
    }
  });
  if (!result) {
    throw new AppError_default(404, "Brand not found");
  }
  const { _count, ...brand } = result;
  return {
    ...brand,
    products: _count.products
  };
};
var createBrand = async (payload, files) => {
  const { name, slug, description } = payload;
  const brandLogoFile = files?.brandLogo?.[0];
  const brandLogo = brandLogoFile ? await cloudinary_service_default.upload(brandLogoFile, {
    folder: CloudinaryFolders.brand.brandLogo
  }) : null;
  const uploadedPublicIds = brandLogo?.public_id ? [brandLogo.public_id] : [];
  try {
    const formattedSlug = slug.trim().toLowerCase().replace(/\s+/g, "-");
    const existingBrand = await prisma.brand.findFirst({
      where: {
        slug: formattedSlug
      }
    });
    if (existingBrand) {
      if (existingBrand.isDeleted) {
        throw new AppError_default(
          409,
          "A deleted brand with this slug already exists. Please restore it instead."
        );
      }
      throw new AppError_default(409, "A brand with this slug already exists.");
    }
    const result = await prisma.brand.create({
      data: {
        name: name.trim(),
        slug: formattedSlug,
        ...description && { description },
        ...brandLogo && {
          logoUrl: brandLogo.secure_url,
          logoUrlName: brandLogoFile?.originalname,
          logoUrlPublicId: brandLogo.public_id,
          logoUrlType: brandLogoFile?.mimetype
        }
      }
    });
    return result;
  } catch (error) {
    await Promise.all(
      uploadedPublicIds.map(
        (publicId) => cloudinary_service_default.delete(publicId)
      )
    );
    throw error;
  }
};
var updateBrand = async (id, payload, files) => {
  const { name, slug, description } = payload;
  const existingBrand = await prisma.brand.findFirst({
    where: {
      id,
      isDeleted: false
    }
  });
  if (!existingBrand) {
    throw new AppError_default(404, "Brand not found");
  }
  const formattedSlug = slug ? slug.trim().toLowerCase().replace(/\s+/g, "-") : void 0;
  if (formattedSlug && formattedSlug !== existingBrand.slug) {
    const existingSlug = await prisma.brand.findFirst({
      where: {
        slug: formattedSlug,
        id: {
          not: id
        }
      }
    });
    if (existingSlug) {
      if (existingSlug.isDeleted) {
        throw new AppError_default(
          409,
          "A deleted brand with this slug already exists. Please restore it instead."
        );
      }
      throw new AppError_default(409, "A brand with this slug already exists.");
    }
  }
  const brandLogoFile = files?.brandLogo?.[0];
  const brandLogo = brandLogoFile ? await cloudinary_service_default.upload(brandLogoFile, {
    folder: CloudinaryFolders.brand.brandLogo
  }) : null;
  const uploadedPublicIds = brandLogo?.public_id ? [brandLogo.public_id] : [];
  try {
    const result = await prisma.brand.update({
      where: {
        id
      },
      data: {
        ...name !== void 0 && {
          name: name.trim()
        },
        ...formattedSlug !== void 0 && {
          slug: formattedSlug
        },
        ...description !== void 0 && {
          description: description.trim()
        },
        ...brandLogo && {
          logoUrl: brandLogo.secure_url,
          logoUrlName: brandLogoFile?.originalname,
          logoUrlPublicId: brandLogo.public_id,
          logoUrlType: brandLogoFile?.mimetype
        }
      }
    });
    if (brandLogo && existingBrand.logoUrlPublicId) {
      await cloudinary_service_default.delete(existingBrand.logoUrlPublicId);
    }
    return result;
  } catch (error) {
    await Promise.all(
      uploadedPublicIds.map(
        (publicId) => cloudinary_service_default.delete(publicId)
      )
    );
    throw error;
  }
};
var deleteBrand = async (id) => {
  const existingBrand = await prisma.brand.findFirst({
    where: {
      id
    }
  });
  if (!existingBrand || existingBrand.isDeleted) {
    throw new AppError_default(404, "Brand not found!");
  }
  const result = await prisma.brand.update({
    where: { id },
    data: {
      isDeleted: true,
      deletedAt: /* @__PURE__ */ new Date()
    }
  });
  return result;
};
var restoreBrand = async (id) => {
  const existingBrand = await prisma.brand.findFirst({
    where: {
      id
    }
  });
  if (!existingBrand) {
    throw new AppError_default(404, "Brand not found");
  }
  if (!existingBrand.isDeleted) {
    throw new AppError_default(400, "Brand is already active");
  }
  const result = await prisma.brand.update({
    where: { id },
    data: {
      isDeleted: false,
      deletedAt: null
    }
  });
  return result;
};
var BrandServices = {
  getAllBrand,
  getDeletedBrands,
  getBrandbyId,
  createBrand,
  updateBrand,
  deleteBrand,
  restoreBrand
};

// src/app/modules/brand/brand.validation.ts
import { z as z5 } from "zod";
var createBrandSchema = z5.object({
  name: z5.string().trim().min(1, "Brand name is required"),
  slug: z5.string().trim().min(1, "Brand slug is required"),
  description: z5.string().optional()
});
var updateBrandSchema = z5.object({
  name: z5.string().trim().optional(),
  slug: z5.string().trim().optional(),
  description: z5.string().optional()
});

// src/app/modules/brand/brand.controller.ts
var getAllBrand2 = catchAsync(async (req, res) => {
  const query = req.query;
  const result = await BrandServices.getAllBrand(query);
  sendResponse(res, {
    httpStatusCode: status15.OK,
    success: true,
    message: "Brands fetched successfully",
    data: result.data,
    meta: result.meta
  });
});
var getDeletedBrands2 = catchAsync(async (req, res) => {
  const query = req.query;
  const result = await BrandServices.getDeletedBrands(query);
  sendResponse(res, {
    httpStatusCode: status15.OK,
    success: true,
    message: "Deleted Brands fetched successfully",
    data: result.data,
    meta: result.meta
  });
});
var getBrandById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await BrandServices.getBrandbyId(id);
  sendResponse(res, {
    httpStatusCode: status15.OK,
    success: true,
    message: "Brand by Id fetched successfully",
    data: result
  });
});
var createBrand2 = catchAsync(async (req, res) => {
  const payload = createBrandSchema.parse(JSON.parse(req.body.data));
  const files = req.files;
  const result = await BrandServices.createBrand(payload, files);
  sendResponse(res, {
    httpStatusCode: status15.OK,
    success: true,
    message: "Brand created successfully",
    data: result
  });
});
var updateBrand2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const payload = updateBrandSchema.parse(JSON.parse(req.body.data));
  const files = req.files;
  const result = await BrandServices.updateBrand(
    id,
    payload,
    files
  );
  sendResponse(res, {
    httpStatusCode: status15.OK,
    success: true,
    message: "Brand updated successfully",
    data: result
  });
});
var deleteBrand2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await BrandServices.deleteBrand(id);
  sendResponse(res, {
    httpStatusCode: status15.OK,
    success: true,
    message: "Brand deleted successfully",
    data: result
  });
});
var restoreBrand2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await BrandServices.restoreBrand(id);
  sendResponse(res, {
    httpStatusCode: status15.OK,
    success: true,
    message: "Brand restored successfully",
    data: result
  });
});
var BrandController = {
  getAllBrand: getAllBrand2,
  getDeletedBrands: getDeletedBrands2,
  getBrandById,
  createBrand: createBrand2,
  updateBrand: updateBrand2,
  deleteBrand: deleteBrand2,
  restoreBrand: restoreBrand2
};

// src/app/modules/brand/brand.routes.ts
var router5 = Router5();
router5.get("/", BrandController.getAllBrand);
router5.get("/deleted", BrandController.getDeletedBrands);
router5.get("/:id", BrandController.getBrandById);
router5.post(
  "/",
  checkAuth(UserRole.ADMIN),
  upload.fields([
    {
      name: "brandLogo",
      maxCount: 1
    }
  ]),
  BrandController.createBrand
);
router5.patch(
  "/:id",
  checkAuth(UserRole.ADMIN),
  upload.fields([
    {
      name: "brandLogo",
      maxCount: 1
    }
  ]),
  BrandController.updateBrand
);
router5.delete("/:id", checkAuth(UserRole.ADMIN), BrandController.deleteBrand);
router5.patch(
  "/restore/:id",
  checkAuth(UserRole.ADMIN),
  BrandController.restoreBrand
);
var BrandRoutes = router5;

// src/app/modules/cart/cart.routes.ts
import { Router as Router6 } from "express";

// src/app/modules/cart/cart.controller.ts
import status17 from "http-status";

// src/app/modules/cart/cart.services.ts
import status16 from "http-status";
var getCart = async (userId) => {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              optionValues: {
                include: {
                  optionValue: {
                    include: {
                      images: {
                        where: { isDeleted: false },
                        orderBy: { position: "asc" }
                      },
                      option: {
                        select: { name: true }
                      }
                    }
                  }
                }
              },
              product: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  images: {
                    where: { isDeleted: false },
                    orderBy: { position: "asc" },
                    take: 1
                  }
                }
              }
            }
          }
        }
      }
    }
  });
  if (!cart) {
    return { items: [], subtotal: 0 };
  }
  const subtotal = cart.items.reduce(
    (sum, item) => sum + Number(item.variant.price) * item.quantity,
    0
  );
  const items = cart.items.map(({ variant, ...item }) => ({
    ...item,
    image: resolveOrderItemImage({ variant }),
    variant: {
      id: variant.id,
      sku: variant.sku,
      price: Number(variant.price),
      compareAtPrice: variant.compareAtPrice === null ? null : Number(variant.compareAtPrice),
      stockQuantity: variant.stockQuantity,
      product: {
        id: variant.product.id,
        name: variant.product.name,
        slug: variant.product.slug
      },
      options: variant.optionValues.map(({ optionValue }) => ({
        name: optionValue.option.name,
        value: optionValue.value
      }))
    }
  }));
  return { ...cart, items, subtotal };
};
var addItem = async (userId, payload) => {
  const { variantId } = payload;
  const quantity = payload.quantity ?? 1;
  const variant = await prisma.productVariant.findFirst({
    where: {
      id: variantId,
      isDeleted: false,
      product: { isDeleted: false, status: "ACTIVE" }
    }
  });
  if (!variant) {
    throw new AppError_default(status16.NOT_FOUND, "Product not available.");
  }
  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId }
  });
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } }
  });
  const newQuantity = (existing?.quantity ?? 0) + quantity;
  if (newQuantity > variant.stockQuantity) {
    throw new AppError_default(
      status16.BAD_REQUEST,
      `Only ${variant.stockQuantity} left in stock.`
    );
  }
  await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    update: { quantity: newQuantity },
    create: { cartId: cart.id, variantId, quantity }
  });
  return getCart(userId);
};
var updateItemQuantity = async (userId, itemId, quantity) => {
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cart: { userId } },
    include: { variant: true }
  });
  if (!item) {
    throw new AppError_default(status16.NOT_FOUND, "Cart item not found.");
  }
  if (quantity > item.variant.stockQuantity) {
    throw new AppError_default(
      status16.BAD_REQUEST,
      `Only ${item.variant.stockQuantity} left in stock.`
    );
  }
  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity }
  });
  return getCart(userId);
};
var removeItem = async (userId, itemId) => {
  const { count } = await prisma.cartItem.deleteMany({
    where: { id: itemId, cart: { userId } }
  });
  if (count === 0) {
    throw new AppError_default(status16.NOT_FOUND, "Cart item not found.");
  }
  return getCart(userId);
};
var clearCart = async (userId) => {
  await prisma.cartItem.deleteMany({
    where: { cart: { userId } }
  });
  return getCart(userId);
};
var CartServices = {
  getCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart
};

// src/app/modules/cart/cart.validation.ts
import { z as z6 } from "zod";
var addItemSchema = z6.object({
  variantId: z6.string().min(1, "variantId is required"),
  quantity: z6.number().int().min(1)
});
var updateQuantitySchema = z6.object({
  quantity: z6.number().int().min(1)
});

// src/app/modules/cart/cart.controller.ts
var getCart2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status17.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.getCart(userId);
  sendResponse(res, {
    httpStatusCode: status17.OK,
    success: true,
    message: "Cart retrieved successfully",
    data: result
  });
});
var addItem2 = catchAsync(async (req, res) => {
  const payload = addItemSchema.parse(req.body);
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status17.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.addItem(userId, payload);
  sendResponse(res, {
    httpStatusCode: status17.CREATED,
    success: true,
    message: "Item added to cart",
    data: result
  });
});
var updateItemQuantity2 = catchAsync(async (req, res) => {
  const { itemId } = req.params;
  const { quantity } = updateQuantitySchema.parse(req.body);
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status17.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.updateItemQuantity(
    userId,
    itemId,
    quantity
  );
  sendResponse(res, {
    httpStatusCode: status17.OK,
    success: true,
    message: "Cart item updated",
    data: result
  });
});
var removeItem2 = catchAsync(async (req, res) => {
  const { itemId } = req.params;
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status17.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.removeItem(userId, itemId);
  sendResponse(res, {
    httpStatusCode: status17.OK,
    success: true,
    message: "Item removed from cart",
    data: result
  });
});
var clearCart2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status17.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.clearCart(userId);
  sendResponse(res, {
    httpStatusCode: status17.OK,
    success: true,
    message: "Cart cleared",
    data: result
  });
});
var CartControllers = {
  getCart: getCart2,
  addItem: addItem2,
  updateItemQuantity: updateItemQuantity2,
  removeItem: removeItem2,
  clearCart: clearCart2
};

// src/app/modules/cart/cart.routes.ts
var router6 = Router6();
router6.get(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CartControllers.getCart
);
router6.post(
  "/items",
  checkAuth(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR),
  CartControllers.addItem
);
router6.patch(
  "/items/:itemId",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CartControllers.updateItemQuantity
);
router6.delete(
  "/items/:itemId",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CartControllers.removeItem
);
router6.delete(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CartControllers.clearCart
);
var CartRoutes = router6;

// src/app/modules/categories/categories.routes.ts
import { Router as Router7 } from "express";

// src/app/modules/categories/categories.controller.ts
import status18 from "http-status";

// src/app/modules/categories/categories.constant.ts
var categorySearchableFields = [
  "name",
  "slug",
  "children.name",
  "children.slug"
];
var categoryFilterableFields = [];

// src/app/modules/categories/categories.services.ts
var getAllCategory = async (query) => {
  const queryBuilder = new QueryBuilder(prisma.category, query, {
    searchableFields: categorySearchableFields,
    filterableFields: categoryFilterableFields
  });
  const result = await queryBuilder.search().filter().where({
    isDeleted: false,
    parentId: null
  }).paginate().sort().select({
    id: true,
    name: true,
    slug: true,
    imageUrl: true,
    createdAt: true,
    parent: {
      select: {
        id: true,
        name: true,
        slug: true,
        imageUrl: true
      }
    },
    children: {
      where: {
        isDeleted: false
      },
      select: {
        id: true,
        name: true,
        slug: true,
        imageUrl: true
      }
    }
  }).execute();
  return result;
};
var getCategoryById = async (id) => {
  const category = await prisma.category.findFirst({
    where: {
      id,
      isDeleted: false
    },
    select: {
      id: true,
      name: true,
      slug: true,
      createdAt: true,
      imageUrl: true,
      imageUrlPublicId: true,
      imageUrlName: true,
      imageUrlType: true,
      parent: {
        select: {
          id: true,
          name: true,
          slug: true
        }
      },
      children: {
        where: {
          isDeleted: false
        },
        select: {
          id: true,
          name: true,
          slug: true
        }
      }
    }
  });
  if (!category) {
    throw new AppError_default(404, "Category not found");
  }
  const {
    imageUrl,
    imageUrlPublicId,
    imageUrlName,
    imageUrlType,
    ...categoryData
  } = category;
  return {
    ...categoryData,
    img: {
      uri: imageUrl,
      publicId: imageUrlPublicId,
      name: imageUrlName,
      type: imageUrlType
    }
  };
};
var getDeletedCategories = async (query) => {
  const queryBuilder = new QueryBuilder(prisma.category, query, {
    searchableFields: categorySearchableFields,
    filterableFields: categoryFilterableFields
  });
  const result = await queryBuilder.search().filter().where({
    isDeleted: true
    // parentId: null,
  }).paginate().sort().select({
    id: true,
    name: true,
    slug: true,
    imageUrl: true,
    createdAt: true,
    parent: {
      select: {
        id: true,
        name: true,
        slug: true,
        imageUrl: true
      }
    },
    children: {
      where: {
        isDeleted: false
      },
      select: {
        id: true,
        name: true,
        slug: true,
        imageUrl: true
      }
    }
  }).execute();
  return result;
};
var getDeletedFeaturedCategories = async () => {
  const deletedFeaturedCategories = await prisma.featuredCategory.findMany({
    where: {
      isDeleted: true,
      category: {
        is: {
          isDeleted: false
        }
      }
    },
    orderBy: {
      position: "asc"
    },
    select: {
      id: true,
      categoryId: true,
      position: true,
      category: {
        select: {
          name: true,
          slug: true,
          imageUrl: true
        }
      }
    }
  });
  return deletedFeaturedCategories.map((featuredCategory) => ({
    id: featuredCategory.id,
    categoryId: featuredCategory.categoryId,
    position: featuredCategory.position,
    name: featuredCategory.category.name,
    slug: featuredCategory.category.slug,
    imageUrl: featuredCategory.category.imageUrl
  }));
};
var getFeaturedCategories = async () => {
  const featuredCategories = await prisma.featuredCategory.findMany({
    where: {
      isDeleted: false,
      category: {
        is: {
          isDeleted: false
        }
      }
    },
    orderBy: {
      position: "asc"
    },
    select: {
      id: true,
      position: true,
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
          imageUrl: true
        }
      }
    }
  });
  return featuredCategories.map((featuredCategory) => ({
    id: featuredCategory.id,
    categoryId: featuredCategory.category.id,
    position: featuredCategory.position,
    name: featuredCategory.category.name,
    slug: featuredCategory.category.slug,
    imageUrl: featuredCategory.category.imageUrl
  }));
};
var createCategory = async (payload, files) => {
  const { parentId, slug, name } = payload;
  const categoryImgFile = files?.categoryImg?.[0];
  const categoryImg = categoryImgFile ? await cloudinary_service_default.upload(categoryImgFile, {
    folder: CloudinaryFolders.category.categoryImg
  }) : null;
  const uploadedPublicIds = categoryImg?.public_id ? [categoryImg.public_id] : [];
  try {
    const formattedSlug = slug.trim().toLowerCase().replace(/\s+/g, "-");
    const existingCategory = await prisma.category.findUnique({
      where: {
        slug
      }
    });
    if (existingCategory) {
      if (existingCategory.isDeleted) {
        throw new AppError_default(
          409,
          "A deleted category already exists with this name/slug. Please restore it instead."
        );
      }
      throw new AppError_default(409, "Category with this name already exists");
    }
    if (parentId) {
      const parentCategory = await prisma.category.findFirst({
        where: {
          id: parentId,
          isDeleted: false
        }
      });
      if (!parentCategory) {
        throw new AppError_default(404, "Parent category not found");
      }
    }
    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        slug: formattedSlug,
        parentId: parentId || null,
        ...categoryImg && categoryImgFile && {
          imageUrl: categoryImg.secure_url,
          imageUrlPublicId: categoryImg.public_id,
          imageUrlName: categoryImgFile.originalname,
          imageUrlType: categoryImgFile.mimetype
        }
      }
    });
    return category;
  } catch (error) {
    await Promise.all(
      uploadedPublicIds.map(
        (publicId) => cloudinary_service_default.delete(publicId)
      )
    );
    throw error;
  }
};
var createFeaturedCategory = async (categoryId) => {
  const existingFeaturedCategories = await prisma.featuredCategory.findMany({
    where: {
      categoryId: {
        in: categoryId
      },
      isDeleted: false
    }
  });
  if (existingFeaturedCategories.length > 0) {
    const existingCategoryIds = existingFeaturedCategories.map(
      (fc) => fc.categoryId
    );
    throw new AppError_default(
      409,
      `Featured categories already exist for category IDs: ${existingCategoryIds.join(
        ", "
      )}`
    );
  }
  const lastPosition = await prisma.featuredCategory.findFirst({
    where: { isDeleted: false },
    orderBy: { position: "desc" },
    select: { position: true }
  });
  const firstPosition = (lastPosition?.position ?? -1) + 1;
  const featuredCategoriesData = categoryId.map((id, index) => ({
    categoryId: id,
    position: firstPosition + index
  }));
  return await prisma.$transaction(
    featuredCategoriesData.map(
      (data) => prisma.featuredCategory.create({
        data
      })
    )
  );
};
var updateCategory = async (id, payload, files) => {
  const { name, slug, parentId } = payload;
  const existingCategory = await prisma.category.findFirst({
    where: {
      id,
      isDeleted: false
    }
  });
  if (!existingCategory) {
    throw new AppError_default(404, "Category not found");
  }
  const formattedSlug = slug ? slug.trim().toLowerCase().replace(/\s+/g, "-") : void 0;
  if (formattedSlug && formattedSlug !== existingCategory.slug) {
    const existingSlug = await prisma.category.findUnique({
      where: {
        slug: formattedSlug
      }
    });
    if (existingSlug) {
      throw new AppError_default(409, "Category with this slug already exists");
    }
  }
  if (parentId) {
    if (parentId === id) {
      throw new AppError_default(400, "A category cannot be its own parent");
    }
    const parentCategory = await prisma.category.findFirst({
      where: {
        id: parentId,
        isDeleted: false
      }
    });
    if (!parentCategory) {
      throw new AppError_default(404, "Parent category not found");
    }
  }
  const categoryImgFile = files?.categoryImg?.[0];
  const categoryImg = categoryImgFile ? await cloudinary_service_default.upload(categoryImgFile, {
    folder: CloudinaryFolders.category.categoryImg
  }) : null;
  const uploadedPublicIds = categoryImg?.public_id ? [categoryImg.public_id] : [];
  let updatedCategory;
  try {
    updatedCategory = await prisma.category.update({
      where: {
        id
      },
      data: {
        ...name !== void 0 && {
          name: name.trim()
        },
        ...formattedSlug !== void 0 && {
          slug: formattedSlug
        },
        ...parentId !== void 0 && {
          parentId: parentId || null
        },
        ...categoryImg && categoryImgFile && {
          imageUrl: categoryImg.secure_url,
          imageUrlPublicId: categoryImg.public_id,
          imageUrlName: categoryImgFile.originalname,
          imageUrlType: categoryImgFile.mimetype
        }
      }
    });
  } catch (error) {
    await Promise.all(
      uploadedPublicIds.map(
        (publicId) => cloudinary_service_default.delete(publicId)
      )
    );
    throw error;
  }
  if (categoryImg && existingCategory.imageUrlPublicId) {
    await cloudinary_service_default.delete(existingCategory.imageUrlPublicId);
  }
  return updatedCategory;
};
var updateFeaturedCategoryPositions = async (positions) => {
  const featuredCategories = await prisma.featuredCategory.findMany({
    where: { isDeleted: false },
    orderBy: { position: "asc" }
  });
  if (positions.length !== featuredCategories.length) {
    throw new AppError_default(
      400,
      "Provide one position for each existing featured category."
    );
  }
  const updates = featuredCategories.map((featuredCategory, index) => {
    const position = positions[index];
    if (position === void 0) {
      throw new AppError_default(
        400,
        "Provide one position for each existing featured category."
      );
    }
    return prisma.featuredCategory.update({
      where: { id: featuredCategory.id },
      data: { position }
    });
  });
  await prisma.$transaction(updates);
};
var deleteCategory = async (id) => {
  const existingCategory = await prisma.category.findFirst({
    where: { id }
  });
  if (!existingCategory || existingCategory.isDeleted) {
    throw new AppError_default(404, "Category not found");
  }
  const result = await prisma.category.update({
    where: { id },
    data: {
      isDeleted: true,
      deletedAt: /* @__PURE__ */ new Date()
    }
  });
  return result;
};
var deleteFeaturedCategory = async (categoryId) => {
  const existingFeaturedCategory = await prisma.featuredCategory.findFirst({
    where: {
      categoryId,
      isDeleted: false
    }
  });
  if (!existingFeaturedCategory) {
    throw new AppError_default(404, "Featured category not found");
  }
  const result = await prisma.featuredCategory.update({
    where: { id: existingFeaturedCategory.id },
    data: {
      isDeleted: true,
      deletedAt: /* @__PURE__ */ new Date()
    }
  });
  return result;
};
var restoreCategory = async (id) => {
  const existingCategory = await prisma.category.findFirst({
    where: { id }
  });
  if (!existingCategory) {
    throw new AppError_default(404, "Category not found");
  }
  if (!existingCategory.isDeleted) {
    throw new AppError_default(400, "Category is already Active");
  }
  const result = await prisma.category.update({
    where: { id },
    data: {
      isDeleted: false,
      deletedAt: null
    }
  });
  return result;
};
var restoreFeaturedCategory = async (categoryId) => {
  const existingFeaturedCategory = await prisma.featuredCategory.findFirst({
    where: {
      categoryId
    }
  });
  if (!existingFeaturedCategory) {
    throw new AppError_default(404, "Featured category not found");
  }
  if (!existingFeaturedCategory.isDeleted) {
    throw new AppError_default(400, "Featured category is already Active");
  }
  const result = await prisma.featuredCategory.update({
    where: { id: existingFeaturedCategory.id },
    data: {
      isDeleted: false,
      deletedAt: null
    }
  });
  return result;
};
var CategoryService = {
  getAllCategory,
  getCategoryById,
  getDeletedCategories,
  getDeletedFeaturedCategories,
  getFeaturedCategories,
  createCategory,
  createFeaturedCategory,
  updateCategory,
  updateFeaturedCategoryPositions,
  deleteCategory,
  deleteFeaturedCategory,
  restoreCategory,
  restoreFeaturedCategory
};

// src/app/modules/categories/categories.validation.ts
import { z as z7 } from "zod";
var createCategorySchema = z7.object({
  name: z7.string().trim().min(1, "Category name is required"),
  slug: z7.string().trim().min(1, "Category slug is required"),
  parentId: z7.string().optional()
});
var updateCategorySchema = z7.object({
  name: z7.string().trim().optional(),
  slug: z7.string().trim().optional(),
  parentId: z7.string().optional()
});

// src/app/modules/categories/categories.controller.ts
var getAllCategory2 = catchAsync(async (req, res) => {
  const query = req.query;
  const result = await CategoryService.getAllCategory(query);
  sendResponse(res, {
    httpStatusCode: status18.OK,
    success: true,
    message: "Categories fetched successfully",
    data: result.data,
    meta: result.meta
  });
});
var getFeaturedCategories2 = catchAsync(
  async (req, res) => {
    const result = await CategoryService.getFeaturedCategories();
    sendResponse(res, {
      httpStatusCode: status18.OK,
      success: true,
      message: "Featured Categories fetched successfully",
      data: result
    });
  }
);
var getCategoryById2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await CategoryService.getCategoryById(id);
  sendResponse(res, {
    httpStatusCode: status18.OK,
    success: true,
    message: "Category by Id fetched successfully",
    data: result
  });
});
var getDeletedCategories2 = catchAsync(async (req, res) => {
  const query = req.query;
  const result = await CategoryService.getDeletedCategories(
    query
  );
  sendResponse(res, {
    httpStatusCode: status18.OK,
    success: true,
    message: "Deleted Categories fetched successfully",
    data: result.data,
    meta: result.meta
  });
});
var getDeletedFeaturedCategories2 = catchAsync(
  async (req, res) => {
    const result = await CategoryService.getDeletedFeaturedCategories();
    sendResponse(res, {
      httpStatusCode: status18.OK,
      success: true,
      message: "Deleted Featured Categories fetched successfully",
      data: result
    });
  }
);
var createCategory2 = catchAsync(async (req, res) => {
  const payload = createCategorySchema.parse(JSON.parse(req.body.data));
  const files = req.files;
  const result = await CategoryService.createCategory(payload, files);
  sendResponse(res, {
    httpStatusCode: status18.CREATED,
    success: true,
    message: "Category Created successfully",
    data: result
  });
});
var createFeaturedCategory2 = catchAsync(
  async (req, res) => {
    const payload = req.body.categoryId;
    if (!payload || !Array.isArray(payload) || payload.length === 0) {
      return sendResponse(res, {
        httpStatusCode: status18.BAD_REQUEST,
        success: false,
        message: "Invalid payload. Please provide an array of category IDs."
      });
    }
    const result = await CategoryService.createFeaturedCategory(payload);
    sendResponse(res, {
      httpStatusCode: status18.CREATED,
      success: true,
      message: "Featured Category Created successfully",
      data: result
    });
  }
);
var updateCategory2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const payload = updateCategorySchema.parse(JSON.parse(req.body.data));
  const files = req.files;
  const result = await CategoryService.updateCategory(
    id,
    payload,
    files
  );
  sendResponse(res, {
    httpStatusCode: status18.OK,
    success: true,
    message: "Category Updated Successfully",
    data: result
  });
});
var updateBannerPositions3 = catchAsync(
  async (req, res) => {
    const { positions } = req.body;
    if (!Array.isArray(positions)) {
      return sendResponse(res, {
        httpStatusCode: status18.BAD_REQUEST,
        success: false,
        message: "Invalid payload. Please provide an array of positions."
      });
    }
    await CategoryService.updateFeaturedCategoryPositions(positions);
    sendResponse(res, {
      httpStatusCode: status18.OK,
      success: true,
      message: "Featured category positions updated successfully"
    });
  }
);
var deleteCategory2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await CategoryService.deleteCategory(id);
  sendResponse(res, {
    httpStatusCode: status18.OK,
    success: true,
    message: "Category Deleted Successfully",
    data: result
  });
});
var deleteFeaturedCategory2 = catchAsync(
  async (req, res) => {
    const { id } = req.params;
    const result = await CategoryService.deleteFeaturedCategory(
      id
    );
    sendResponse(res, {
      httpStatusCode: status18.OK,
      success: true,
      message: "Featured Category Deleted Successfully",
      data: result
    });
  }
);
var restoreCategory2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await CategoryService.restoreCategory(id);
  sendResponse(res, {
    httpStatusCode: status18.OK,
    success: true,
    message: "Category Restored Successfully",
    data: result
  });
});
var restoreFeaturedCategory2 = catchAsync(
  async (req, res) => {
    const { id } = req.params;
    const result = await CategoryService.restoreFeaturedCategory(
      id
    );
    sendResponse(res, {
      httpStatusCode: status18.OK,
      success: true,
      message: "Featured Category Restored Successfully",
      data: result
    });
  }
);
var CategoryController = {
  getAllCategory: getAllCategory2,
  getCategoryById: getCategoryById2,
  getDeletedCategories: getDeletedCategories2,
  getDeletedFeaturedCategories: getDeletedFeaturedCategories2,
  getFeaturedCategories: getFeaturedCategories2,
  createCategory: createCategory2,
  createFeaturedCategory: createFeaturedCategory2,
  updateCategory: updateCategory2,
  updateBannerPositions: updateBannerPositions3,
  deleteCategory: deleteCategory2,
  deleteFeaturedCategory: deleteFeaturedCategory2,
  restoreCategory: restoreCategory2,
  restoreFeaturedCategory: restoreFeaturedCategory2
};

// src/app/modules/categories/categories.routes.ts
var router7 = Router7();
router7.get("/", CategoryController.getAllCategory);
router7.get("/featured", CategoryController.getFeaturedCategories);
router7.get(
  "/deleted",
  checkAuth(UserRole.ADMIN),
  CategoryController.getDeletedCategories
);
router7.get(
  "/featured/deleted",
  checkAuth(UserRole.ADMIN),
  CategoryController.getDeletedFeaturedCategories
);
router7.get(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.getCategoryById
);
router7.post(
  "/",
  checkAuth(UserRole.ADMIN),
  upload.fields([{ name: "categoryImg", maxCount: 1 }]),
  CategoryController.createCategory
);
router7.post(
  "/featured",
  checkAuth(UserRole.ADMIN),
  CategoryController.createFeaturedCategory
);
router7.patch(
  "/featured/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.updateBannerPositions
);
router7.patch(
  "/restore/featured/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.restoreFeaturedCategory
);
router7.patch(
  "/restore/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.restoreCategory
);
router7.patch(
  "/:id",
  checkAuth(UserRole.ADMIN),
  upload.fields([{ name: "categoryImg", maxCount: 1 }]),
  CategoryController.updateCategory
);
router7.delete(
  "/featured/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.deleteFeaturedCategory
);
router7.delete(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.deleteCategory
);
var CategoryRoutes = router7;

// src/app/modules/collection/collection.routes.ts
import { Router as Router8 } from "express";

// src/app/modules/collection/collection.controller.ts
import status19 from "http-status";

// src/app/modules/collection/collection.service.ts
var collectionInclude = {
  _count: {
    select: {
      products: true
    }
  },
  products: {
    where: {
      product: {
        isDeleted: false,
        status: "ACTIVE"
      }
    },
    include: {
      product: {
        include: {
          images: {
            where: { isDeleted: false },
            orderBy: { position: "asc" },
            select: {
              id: true,
              url: true
            },
            take: 1
          },
          variants: {
            where: { isDeleted: false },
            select: {
              id: true,
              price: true,
              sku: true,
              stockQuantity: true
              // optionValues: {
              //     select: {
              //         optionValue: {
              //             select: {
              //                 images: {
              //                     where: { isDeleted: false },
              //                     orderBy: { position: "asc" },
              //                     take: 1,
              //                     select: {
              //                         url: true,
              //                     },
              //                 },
              //             },
              //         },
              //     },
              // },
            },
            take: 1
          }
        }
      }
    }
  }
};
var formatCollection = (collection) => ({
  ...collection,
  products: collection.products.map((item) => ({
    ...item,
    product: {
      ...item.product
    }
  }))
});
var getCollectionList = async (query, includeInactive) => {
  const queryBuilder = new QueryBuilder(prisma.collection, query, {
    searchableFields: ["name", "slug"],
    filterableFields: ["isActive"]
  });
  const result = await queryBuilder.search().filter().where(includeInactive ? {} : { isActive: true }).include({
    _count: {
      select: {
        products: true
      }
    }
  }).paginate().sort().fields().execute();
  return result;
};
var getAllCollections = async (query) => {
  return getCollectionList(query, false);
};
var getAllCollectionsForAdmin = async (query) => {
  return getCollectionList(query, true);
};
var getCollectionById = async (id, includeInactive = false) => {
  const collection = await prisma.collection.findFirst({
    where: {
      id,
      ...includeInactive ? {} : { isActive: true }
    },
    include: collectionInclude
  });
  if (!collection) {
    throw new AppError_default(404, "Collection not found.");
  }
  return formatCollection(collection);
};
var getCollectionBySlug = async (slug, includeInactive = false) => {
  const collection = await prisma.collection.findFirst({
    where: {
      slug,
      ...includeInactive ? {} : { isActive: true }
    },
    include: collectionInclude
  });
  if (!collection) {
    throw new AppError_default(404, "Collection not found.");
  }
  return formatCollection(collection);
};
var getCollectionProducts = async (id) => {
  const collection = await getCollectionById(id);
  return collection.products.map(({ product }) => product);
};
var createCollection = async (payload) => {
  const slug = payload.slug.trim().toLowerCase().replace(/\s+/g, "-");
  const existingCollection = await prisma.collection.findUnique({
    where: { slug }
  });
  if (existingCollection) {
    throw new AppError_default(409, "A collection with this slug already exists.");
  }
  return prisma.collection.create({
    data: {
      name: payload.name.trim(),
      slug,
      ...payload.description !== void 0 ? { description: payload.description } : {},
      ...payload.imageUrl !== void 0 ? { imageUrl: payload.imageUrl } : {},
      ...payload.isActive !== void 0 ? { isActive: payload.isActive } : {}
    }
  });
};
var updateCollection = async (id, payload) => {
  const existingCollection = await prisma.collection.findUnique({
    where: { id }
  });
  if (!existingCollection) {
    throw new AppError_default(404, "Collection not found.");
  }
  const slug = payload.slug === void 0 ? void 0 : payload.slug.trim().toLowerCase().replace(/\s+/g, "-");
  if (slug && slug !== existingCollection.slug) {
    const collectionWithSlug = await prisma.collection.findUnique({
      where: { slug }
    });
    if (collectionWithSlug) {
      throw new AppError_default(
        409,
        "A collection with this slug already exists."
      );
    }
  }
  return prisma.collection.update({
    where: { id },
    data: {
      ...payload.name !== void 0 ? { name: payload.name.trim() } : {},
      ...slug !== void 0 ? { slug } : {},
      ...payload.description !== void 0 ? { description: payload.description } : {},
      ...payload.imageUrl !== void 0 ? { imageUrl: payload.imageUrl } : {},
      ...payload.isActive !== void 0 ? { isActive: payload.isActive } : {}
    }
  });
};
var deleteCollection = async (id) => {
  const existingCollection = await prisma.collection.findUnique({
    where: { id }
  });
  if (!existingCollection) {
    throw new AppError_default(404, "Collection not found.");
  }
  return prisma.collection.delete({
    where: { id }
  });
};
var addProductsToCollection = async (id, payload) => {
  const collection = await prisma.collection.findUnique({
    where: { id },
    select: { id: true }
  });
  if (!collection) {
    throw new AppError_default(404, "Collection not found.");
  }
  const products = await prisma.product.findMany({
    where: {
      id: { in: payload.productIds },
      isDeleted: false
    },
    select: { id: true }
  });
  if (products.length !== payload.productIds.length) {
    throw new AppError_default(
      404,
      "One or more products were not found or are deleted."
    );
  }
  await prisma.productCollection.createMany({
    data: payload.productIds.map((productId) => ({
      collectionId: id,
      productId
    })),
    skipDuplicates: true
  });
  return getCollectionById(id, true);
};
var removeProductFromCollection = async (id, productId) => {
  const result = await prisma.productCollection.deleteMany({
    where: {
      collectionId: id,
      productId
    }
  });
  if (result.count === 0) {
    throw new AppError_default(404, "Product is not in this collection.");
  }
  return { collectionId: id, productId };
};
var CollectionService = {
  getAllCollections,
  getAllCollectionsForAdmin,
  getCollectionById,
  getCollectionProducts,
  getCollectionBySlug,
  createCollection,
  updateCollection,
  deleteCollection,
  addProductsToCollection,
  removeProductFromCollection
};

// src/app/modules/collection/collection.validation.ts
import { z as z8 } from "zod";
var createCollectionSchema = z8.object({
  name: z8.string().trim().min(1, "Collection name is required").max(100),
  slug: z8.string().trim().min(1, "Collection slug is required").max(120),
  description: z8.string().trim().nullable().optional(),
  imageUrl: z8.string().url().nullable().optional(),
  isActive: z8.boolean().optional()
});
var updateCollectionSchema = z8.object({
  name: z8.string().trim().min(1).max(100).optional(),
  slug: z8.string().trim().min(1).max(120).optional(),
  description: z8.string().trim().nullable().optional(),
  imageUrl: z8.string().url().nullable().optional(),
  isActive: z8.boolean().optional()
}).refine((payload) => Object.keys(payload).length > 0, {
  message: "At least one collection field must be provided."
});
var addCollectionProductsSchema = z8.object({
  productIds: z8.array(z8.string().uuid()).min(1)
}).refine(
  ({ productIds }) => new Set(productIds).size === productIds.length,
  { message: "Duplicate product IDs are not allowed." }
);

// src/app/modules/collection/collection.controller.ts
var getAllCollections2 = catchAsync(async (req, res) => {
  const result = await CollectionService.getAllCollections(
    req.query
  );
  sendResponse(res, {
    httpStatusCode: status19.OK,
    success: true,
    message: "Collections retrieved successfully.",
    data: result.data,
    meta: result.meta
  });
});
var getAllCollectionsForAdmin2 = catchAsync(
  async (req, res) => {
    const result = await CollectionService.getAllCollectionsForAdmin(
      req.query
    );
    sendResponse(res, {
      httpStatusCode: status19.OK,
      success: true,
      message: "Collections retrieved successfully.",
      data: result.data,
      meta: result.meta
    });
  }
);
var getCollectionById2 = catchAsync(async (req, res) => {
  const result = await CollectionService.getCollectionById(
    req.params.id
  );
  sendResponse(res, {
    httpStatusCode: status19.OK,
    success: true,
    message: "Collection retrieved successfully.",
    data: result
  });
});
var getCollectionByIdForAdmin = catchAsync(
  async (req, res) => {
    const result = await CollectionService.getCollectionById(
      req.params.id,
      true
    );
    sendResponse(res, {
      httpStatusCode: status19.OK,
      success: true,
      message: "Collection retrieved successfully.",
      data: result
    });
  }
);
var getCollectionBySlug2 = catchAsync(async (req, res) => {
  const result = await CollectionService.getCollectionBySlug(
    req.params.slug
  );
  sendResponse(res, {
    httpStatusCode: status19.OK,
    success: true,
    message: "Collection retrieved successfully.",
    data: result
  });
});
var getCollectionProducts2 = catchAsync(
  async (req, res) => {
    const result = await CollectionService.getCollectionProducts(
      req.params.id
    );
    sendResponse(res, {
      httpStatusCode: status19.OK,
      success: true,
      message: "Collection products retrieved successfully.",
      data: result
    });
  }
);
var createCollection2 = catchAsync(async (req, res) => {
  const payload = createCollectionSchema.parse(req.body);
  const result = await CollectionService.createCollection(payload);
  sendResponse(res, {
    httpStatusCode: status19.CREATED,
    success: true,
    message: "Collection created successfully.",
    data: result
  });
});
var updateCollection2 = catchAsync(async (req, res) => {
  const payload = updateCollectionSchema.parse(req.body);
  const result = await CollectionService.updateCollection(
    req.params.id,
    payload
  );
  sendResponse(res, {
    httpStatusCode: status19.OK,
    success: true,
    message: "Collection updated successfully.",
    data: result
  });
});
var deleteCollection2 = catchAsync(async (req, res) => {
  const result = await CollectionService.deleteCollection(
    req.params.id
  );
  sendResponse(res, {
    httpStatusCode: status19.OK,
    success: true,
    message: "Collection deleted successfully.",
    data: result
  });
});
var addProductsToCollection2 = catchAsync(
  async (req, res) => {
    const payload = addCollectionProductsSchema.parse(req.body);
    const result = await CollectionService.addProductsToCollection(
      req.params.id,
      payload
    );
    sendResponse(res, {
      httpStatusCode: status19.OK,
      success: true,
      message: "Products added to collection successfully.",
      data: result
    });
  }
);
var removeProductFromCollection2 = catchAsync(
  async (req, res) => {
    const result = await CollectionService.removeProductFromCollection(
      req.params.id,
      req.params.productId
    );
    sendResponse(res, {
      httpStatusCode: status19.OK,
      success: true,
      message: "Product removed from collection successfully.",
      data: result
    });
  }
);
var CollectionController = {
  getAllCollections: getAllCollections2,
  getAllCollectionsForAdmin: getAllCollectionsForAdmin2,
  getCollectionById: getCollectionById2,
  getCollectionByIdForAdmin,
  getCollectionProducts: getCollectionProducts2,
  getCollectionBySlug: getCollectionBySlug2,
  createCollection: createCollection2,
  updateCollection: updateCollection2,
  deleteCollection: deleteCollection2,
  addProductsToCollection: addProductsToCollection2,
  removeProductFromCollection: removeProductFromCollection2
};

// src/app/modules/collection/collection.routes.ts
var router8 = Router8();
router8.get("/", CollectionController.getAllCollections);
router8.get(
  "/admin/all",
  checkAuth(UserRole.ADMIN),
  CollectionController.getAllCollectionsForAdmin
);
router8.get(
  "/admin/:id",
  checkAuth(UserRole.ADMIN),
  CollectionController.getCollectionByIdForAdmin
);
router8.get("/slug/:slug", CollectionController.getCollectionBySlug);
router8.get("/:id/products", CollectionController.getCollectionProducts);
router8.get("/:id", CollectionController.getCollectionById);
router8.post(
  "/",
  checkAuth(UserRole.ADMIN),
  CollectionController.createCollection
);
router8.post(
  "/:id/products",
  checkAuth(UserRole.ADMIN),
  CollectionController.addProductsToCollection
);
router8.patch(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CollectionController.updateCollection
);
router8.delete(
  "/:id/products/:productId",
  checkAuth(UserRole.ADMIN),
  CollectionController.removeProductFromCollection
);
router8.delete(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CollectionController.deleteCollection
);
var CollectionRoutes = router8;

// src/app/modules/coupons/coupons.routes.ts
import { Router as Router9 } from "express";

// src/generated/internal/prismaNamespaceBrowser.ts
import * as runtime3 from "@prisma/client/runtime/index-browser";
var NullTypes4 = {
  DbNull: runtime3.NullTypes.DbNull,
  JsonNull: runtime3.NullTypes.JsonNull,
  AnyNull: runtime3.NullTypes.AnyNull
};
var TransactionIsolationLevel2 = runtime3.makeStrictEnum({
  ReadUncommitted: "ReadUncommitted",
  ReadCommitted: "ReadCommitted",
  RepeatableRead: "RepeatableRead",
  Serializable: "Serializable"
});

// src/app/modules/coupons/coupons.controller.ts
import status22 from "http-status";

// src/app/modules/coupons/coupons.service.ts
import { status as status21 } from "http-status";

// src/app/modules/coupons/coupons.helper.ts
import status20 from "http-status";
var validateCouponPayload = (payload) => {
  if (payload.discountValue !== void 0 && (!Number.isFinite(payload.discountValue) || payload.discountValue <= 0)) {
    throw new AppError_default(
      status20.BAD_REQUEST,
      "Discount value must be greater than zero."
    );
  }
  if (payload.discountType === "PERCENTAGE" && payload.discountValue !== void 0 && payload.discountValue > 100) {
    throw new AppError_default(
      status20.BAD_REQUEST,
      "Percentage discount cannot exceed 100%."
    );
  }
  if (payload.minOrderAmount !== void 0 && payload.minOrderAmount !== null && payload.minOrderAmount < 0) {
    throw new AppError_default(
      status20.BAD_REQUEST,
      "Minimum order amount cannot be negative."
    );
  }
  if (payload.maxDiscountAmount !== void 0 && payload.maxDiscountAmount !== null && payload.maxDiscountAmount < 0) {
    throw new AppError_default(
      status20.BAD_REQUEST,
      "Maximum discount amount cannot be negative."
    );
  }
  if (payload.usageLimit !== void 0 && payload.usageLimit !== null && (!Number.isInteger(payload.usageLimit) || payload.usageLimit < 1)) {
    throw new AppError_default(
      status20.BAD_REQUEST,
      "Usage limit must be a positive integer."
    );
  }
  if (payload.usagePerUser !== void 0 && payload.usagePerUser !== null && (!Number.isInteger(payload.usagePerUser) || payload.usagePerUser < 1)) {
    throw new AppError_default(
      status20.BAD_REQUEST,
      "Per-user usage limit must be a positive integer."
    );
  }
  if (payload.startsAt && payload.expiresAt) {
    if (new Date(payload.expiresAt).getTime() <= new Date(payload.startsAt).getTime()) {
      throw new AppError_default(
        status20.BAD_REQUEST,
        "Expiry date must be later than the start date."
      );
    }
  }
};

// src/app/modules/coupons/coupons.service.ts
var normalizeCouponCode = (code) => code.trim().toUpperCase();
var toCents = (amount) => Math.round(amount * 100);
var createCoupon = async (payload) => {
  validateCouponPayload(payload);
  const code = normalizeCouponCode(payload.code);
  const existingCoupon = await prisma.coupon.findUnique({
    where: { code }
  });
  if (existingCoupon) {
    throw new AppError_default(
      status21.CONFLICT,
      "A coupon with this code already exists."
    );
  }
  return prisma.coupon.create({
    data: {
      code,
      ...payload.description !== void 0 && {
        description: payload.description
      },
      discountType: payload.discountType,
      discountValue: payload.discountValue,
      minOrderAmount: payload.minOrderAmount ?? null,
      maxDiscountAmount: payload.maxDiscountAmount ?? null,
      usageLimit: payload.usageLimit ?? null,
      usagePerUser: payload.usagePerUser ?? null,
      startsAt: new Date(payload.startsAt),
      expiresAt: new Date(payload.expiresAt),
      isActive: payload.isActive ?? true
    }
  });
};
var getAllCoupons = async () => {
  return await prisma.coupon.findMany({
    where: {
      isDeleted: false
    },
    orderBy: {
      createdAt: "desc"
    }
  });
};
var getDeletedCoupons = async () => {
  return await prisma.coupon.findMany({
    where: { isDeleted: true },
    orderBy: { createdAt: "desc" }
  });
};
var getCouponById = async (id) => {
  const coupon = await prisma.coupon.findFirst({
    where: {
      id,
      isDeleted: false
    }
  });
  if (!coupon) {
    throw new AppError_default(status21.NOT_FOUND, "Coupon not found.");
  }
  return coupon;
};
var updateCoupon = async (id, payload) => {
  const existingCoupon = await prisma.coupon.findFirst({
    where: {
      id,
      isDeleted: false
    }
  });
  if (!existingCoupon) {
    throw new AppError_default(status21.NOT_FOUND, "Coupon not found.");
  }
  validateCouponPayload(payload);
  const code = payload.code ? normalizeCouponCode(payload.code) : void 0;
  if (code && code !== existingCoupon.code) {
    const duplicateCoupon = await prisma.coupon.findUnique({
      where: { code }
    });
    if (duplicateCoupon) {
      throw new AppError_default(
        status21.CONFLICT,
        "A coupon with this code already exists."
      );
    }
  }
  const startsAt = payload.startsAt ? new Date(payload.startsAt) : existingCoupon.startsAt;
  const expiresAt = payload.expiresAt ? new Date(payload.expiresAt) : existingCoupon.expiresAt;
  if (expiresAt <= startsAt) {
    throw new AppError_default(
      status21.BAD_REQUEST,
      "Expiry date must be later than the start date."
    );
  }
  return prisma.coupon.update({
    where: { id },
    data: {
      ...code !== void 0 && { code },
      ...payload.description !== void 0 && {
        description: payload.description
      },
      ...payload.discountType !== void 0 && {
        discountType: payload.discountType
      },
      ...payload.discountValue !== void 0 && {
        discountValue: payload.discountValue
      },
      ...payload.minOrderAmount !== void 0 && {
        minOrderAmount: payload.minOrderAmount
      },
      ...payload.maxDiscountAmount !== void 0 && {
        maxDiscountAmount: payload.maxDiscountAmount
      },
      ...payload.usageLimit !== void 0 && {
        usageLimit: payload.usageLimit
      },
      ...payload.usagePerUser !== void 0 && {
        usagePerUser: payload.usagePerUser
      },
      ...payload.startsAt !== void 0 && {
        startsAt: new Date(payload.startsAt)
      },
      ...payload.expiresAt !== void 0 && {
        expiresAt: new Date(payload.expiresAt)
      },
      ...payload.isActive !== void 0 && {
        isActive: payload.isActive
      }
    }
  });
};
var deleteCoupon = async (id) => {
  const coupon = await prisma.coupon.findFirst({
    where: {
      id,
      isDeleted: false
    }
  });
  if (!coupon) {
    throw new AppError_default(status21.NOT_FOUND, "Coupon not found.");
  }
  return await prisma.coupon.update({
    where: { id },
    data: {
      isDeleted: true,
      deletedAt: /* @__PURE__ */ new Date(),
      isActive: false
    }
  });
};
var restoreCoupon = async (id) => {
  const coupon = await prisma.coupon.findFirst({
    where: { id }
  });
  if (!coupon) {
    throw new AppError_default(status21.NOT_FOUND, "Coupon Not found");
  }
  if (!coupon.isDeleted) {
    throw new AppError_default(status21.NOT_FOUND, "Coupon Already Active!");
  }
  return await prisma.coupon.update({
    where: { id },
    data: {
      isDeleted: false,
      deletedAt: null,
      isActive: true
    }
  });
};
var validateCoupon = async (userId, code) => {
  const cart = await prisma.cart.findUnique({
    where: {
      userId
    },
    include: {
      items: {
        where: {
          isDeleted: false
        },
        include: {
          variant: true
        }
      }
    }
  });
  if (!cart || cart.isDeleted || cart.items.length === 0) {
    throw new AppError_default(status21.BAD_REQUEST, "Your cart is empty.");
  }
  const subtotalCents = cart.items.reduce((total, item) => {
    return total + toCents(Number(item.variant.price)) * item.quantity;
  }, 0);
  if (!Number.isSafeInteger(subtotalCents) || subtotalCents < 0) {
    throw new AppError_default(status21.BAD_REQUEST, "Invalid order subtotal.");
  }
  const couponCode2 = normalizeCouponCode(code);
  const coupon = await prisma.coupon.findFirst({
    where: {
      code: couponCode2,
      isActive: true,
      isDeleted: false
    }
  });
  if (!coupon) {
    throw new AppError_default(status21.BAD_REQUEST, "Invalid coupon code.");
  }
  const now = /* @__PURE__ */ new Date();
  console.log({
    now: (/* @__PURE__ */ new Date()).toISOString(),
    startsAt: coupon.startsAt.toISOString(),
    expiresAt: coupon.expiresAt.toISOString()
  });
  if (now < coupon.startsAt || now > coupon.expiresAt) {
    throw new AppError_default(
      status21.BAD_REQUEST,
      "This coupon is expired or not yet available."
    );
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError_default(
      status21.BAD_REQUEST,
      "This coupon usage limit has been reached."
    );
  }
  if (coupon.minOrderAmount !== null && subtotalCents < toCents(Number(coupon.minOrderAmount))) {
    throw new AppError_default(
      status21.BAD_REQUEST,
      "Your order does not meet the minimum order amount."
    );
  }
  if (coupon.usagePerUser !== null) {
    const usageCount = await prisma.couponUsage.count({
      where: {
        couponId: coupon.id,
        userId
      }
    });
    if (usageCount >= coupon.usagePerUser) {
      throw new AppError_default(
        status21.BAD_REQUEST,
        "You have already used this coupon the maximum number of times."
      );
    }
  }
  let discountCents = 0;
  if (coupon.discountType === "PERCENTAGE") {
    discountCents = Math.round(
      subtotalCents * Number(coupon.discountValue) / 100
    );
    if (coupon.maxDiscountAmount !== null) {
      discountCents = Math.min(
        discountCents,
        toCents(Number(coupon.maxDiscountAmount))
      );
    }
  } else {
    discountCents = toCents(Number(coupon.discountValue));
  }
  discountCents = Math.min(discountCents, subtotalCents);
  return {
    couponId: coupon.id,
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: Number(coupon.discountValue),
    subtotal: subtotalCents / 100,
    discountAmount: discountCents / 100,
    discountCents
  };
};
var CouponService = {
  createCoupon,
  getAllCoupons,
  getDeletedCoupons,
  getCouponById,
  updateCoupon,
  validateCoupon,
  deleteCoupon,
  restoreCoupon
};

// src/app/modules/coupons/coupons.validation.ts
import { z as z9 } from "zod";
var discountTypeEnum = z9.enum(["PERCENTAGE", "FIXED"], {
  error: "Discount type must be either PERCENTAGE or FIXED."
});
var couponCode = z9.string().trim().min(3, "Coupon code must be at least 3 characters.").max(30, "Coupon code cannot exceed 30 characters.").transform((value) => value.toUpperCase());
var createCouponSchema = z9.object({
  code: couponCode,
  description: z9.string().trim().max(500, "Description cannot exceed 500 characters.").optional(),
  discountType: discountTypeEnum,
  discountValue: z9.coerce.number().finite().positive("Discount value must be greater than zero."),
  minOrderAmount: z9.coerce.number().finite().min(0, "Minimum order amount cannot be negative.").nullable().optional(),
  maxDiscountAmount: z9.coerce.number().finite().min(0, "Maximum discount amount cannot be negative.").nullable().optional(),
  usageLimit: z9.coerce.number().int().positive("Usage limit must be a positive integer.").nullable().optional(),
  usagePerUser: z9.coerce.number().int().positive("Per-user usage limit must be a positive integer.").nullable().optional(),
  startsAt: z9.coerce.date(),
  expiresAt: z9.coerce.date(),
  isActive: z9.boolean().optional().default(true)
}).superRefine((data, ctx) => {
  if (data.discountType === "PERCENTAGE" && data.discountValue > 100) {
    ctx.addIssue({
      code: "custom",
      path: ["discountValue"],
      message: "Percentage discount cannot exceed 100%."
    });
  }
  if (data.expiresAt <= data.startsAt) {
    ctx.addIssue({
      code: "custom",
      path: ["expiresAt"],
      message: "Expiry date must be later than the start date."
    });
  }
  if (data.discountType === "FIXED" && data.maxDiscountAmount != null) {
    ctx.addIssue({
      code: "custom",
      path: ["maxDiscountAmount"],
      message: "Maximum discount amount is only applicable to percentage coupons."
    });
  }
});
var updateCouponSchema = z9.object({
  code: couponCode.optional(),
  description: z9.string().trim().max(500, "Description cannot exceed 500 characters.").optional(),
  discountType: discountTypeEnum.optional(),
  discountValue: z9.coerce.number().finite().positive("Discount value must be greater than zero.").optional(),
  minOrderAmount: z9.coerce.number().finite().min(0, "Minimum order amount cannot be negative.").nullable().optional(),
  maxDiscountAmount: z9.coerce.number().finite().min(0, "Maximum discount amount cannot be negative.").nullable().optional(),
  usageLimit: z9.coerce.number().int().positive("Usage limit must be a positive integer.").nullable().optional(),
  usagePerUser: z9.coerce.number().int().positive("Per-user usage limit must be a positive integer.").nullable().optional(),
  startsAt: z9.coerce.date().optional(),
  expiresAt: z9.coerce.date().optional(),
  isActive: z9.boolean().optional()
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  "Provide at least one field to update."
).superRefine((data, ctx) => {
  if (data.discountType === "PERCENTAGE" && data.discountValue !== void 0 && data.discountValue > 100) {
    ctx.addIssue({
      code: "custom",
      path: ["discountValue"],
      message: "Percentage discount cannot exceed 100%."
    });
  }
  if (data.discountType === "FIXED" && data.maxDiscountAmount != null) {
    ctx.addIssue({
      code: "custom",
      path: ["maxDiscountAmount"],
      message: "Maximum discount amount is only applicable to percentage coupons."
    });
  }
  if (data.startsAt && data.expiresAt && data.expiresAt <= data.startsAt) {
    ctx.addIssue({
      code: "custom",
      path: ["expiresAt"],
      message: "Expiry date must be later than the start date."
    });
  }
});
var validateCouponSchema = z9.object({
  code: couponCode
});

// src/app/modules/coupons/coupons.controller.ts
var getAllCoupons2 = catchAsync(async (req, res) => {
  const coupons = await CouponService.getAllCoupons();
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Coupons retrieved successfully.",
    data: coupons
  });
});
var getDeletedCoupons2 = catchAsync(async (req, res) => {
  const coupons = await CouponService.getDeletedCoupons();
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Deleted Coupons retrived successfully.",
    data: coupons
  });
});
var getCouponById2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const coupon = await CouponService.getCouponById(id);
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Coupon retrieved successfully.",
    data: coupon
  });
});
var updateCoupon2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const payload = updateCouponSchema.parse(req.body);
  const updatedCoupon = await CouponService.updateCoupon(
    id,
    payload
  );
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Coupon updated successfully.",
    data: updatedCoupon
  });
});
var createCoupon2 = catchAsync(async (req, res) => {
  const payload = createCouponSchema.parse(req.body);
  const coupon = await CouponService.createCoupon(payload);
  sendResponse(res, {
    httpStatusCode: status22.CREATED,
    success: true,
    message: "Coupon created successfully.",
    data: coupon
  });
});
var validateCoupon2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  const payload = validateCouponSchema.parse(req.body);
  const validateCoupon3 = await CouponService.validateCoupon(
    userId,
    payload.code
  );
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Coupon Validate successfully.",
    data: validateCoupon3
  });
});
var deleteCoupon2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  await CouponService.deleteCoupon(id);
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Coupon deleted successfully."
  });
});
var restoreCoupon2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  await CouponService.restoreCoupon(id);
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Coupon restored successfully"
  });
});
var CouponsController = {
  getAllCoupons: getAllCoupons2,
  getDeletedCoupons: getDeletedCoupons2,
  getCouponById: getCouponById2,
  updateCoupon: updateCoupon2,
  createCoupon: createCoupon2,
  validateCoupon: validateCoupon2,
  deleteCoupon: deleteCoupon2,
  restoreCoupon: restoreCoupon2
};

// src/app/modules/coupons/coupons.routes.ts
var router9 = Router9();
router9.get(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CouponsController.getAllCoupons
);
router9.get(
  "/deleted",
  checkAuth(UserRole.ADMIN, UserRole.MODERATOR),
  CouponsController.getDeletedCoupons
);
router9.get(
  "/:id",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CouponsController.getCouponById
);
router9.post("/", checkAuth(UserRole.ADMIN), CouponsController.createCoupon);
router9.patch(
  "/restore/:id",
  checkAuth(UserRole.ADMIN),
  CouponsController.restoreCoupon
);
router9.patch("/:id", checkAuth(UserRole.ADMIN), CouponsController.updateCoupon);
router9.delete(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CouponsController.deleteCoupon
);
router9.post(
  "/validate",
  checkAuth(UserRole.ADMIN, UserRole.MODERATOR, UserRole.USER),
  CouponsController.validateCoupon
);
var CouponsRoutes = router9;

// src/app/modules/orders/orders.routes.ts
import { Router as Router10 } from "express";

// src/app/modules/orders/orders.controller.ts
import status23 from "http-status";

// src/app/modules/orders/orders.validation.ts
import { z as z10 } from "zod";
var createOrderSchema = z10.object({
  paymentMethod: z10.enum(PaymentMethod),
  couponCode: z10.string().trim().min(3).max(30).optional()
});

// src/app/modules/orders/orders.controller.ts
var createOrder2 = catchAsync(async (req, res) => {
  const payload = createOrderSchema.parse(req.body);
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status23.NOT_FOUND, "User not found.");
  }
  const result = await OrdersService.createOrder(userId, payload);
  sendResponse(res, {
    httpStatusCode: status23.CREATED,
    success: true,
    message: "Order created successfully.",
    data: result
  });
});
var getOrders2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status23.NOT_FOUND, "User not found.");
  }
  const result = await OrdersService.getOrders(userId);
  sendResponse(res, {
    httpStatusCode: status23.OK,
    success: true,
    message: "Orders retrieved successfully.",
    data: result
  });
});
var getOrder2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status23.NOT_FOUND, "User not found.");
  }
  const result = await OrdersService.getOrder(
    userId,
    req.params.orderId
  );
  sendResponse(res, {
    httpStatusCode: status23.OK,
    success: true,
    message: "Order retrieved successfully.",
    data: result
  });
});
var cancelOrder2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status23.NOT_FOUND, "User not found.");
  }
  const result = await OrdersService.cancelOrder(
    userId,
    req.params.orderId
  );
  sendResponse(res, {
    httpStatusCode: status23.OK,
    success: true,
    message: "Order cancelled successfully.",
    data: result
  });
});
var OrdersController = {
  createOrder: createOrder2,
  getOrders: getOrders2,
  getOrder: getOrder2,
  cancelOrder: cancelOrder2
};

// src/app/modules/orders/orders.routes.ts
var router10 = Router10();
var authenticateUser = checkAuth(
  UserRole.USER,
  UserRole.ADMIN,
  UserRole.MODERATOR
);
router10.post("/", authenticateUser, OrdersController.createOrder);
router10.get("/", authenticateUser, OrdersController.getOrders);
router10.patch(
  "/:orderId/cancel",
  authenticateUser,
  OrdersController.cancelOrder
);
router10.get("/:orderId", authenticateUser, OrdersController.getOrder);
var OrdersRoutes = router10;

// src/app/modules/product/product.routes.ts
import { Router as Router11 } from "express";

// src/app/modules/product/product.controller.ts
import status24 from "http-status";

// src/app/modules/product/product.helpers.ts
var UPLOAD_CONCURRENCY = 5;
var OPTION_IMAGE_PREFIX = "optionImages:";
var prepareOptions = (options) => {
  if (!Array.isArray(options)) {
    throw new AppError_default(400, "Product options must be an array.");
  }
  const seenNames = /* @__PURE__ */ new Set();
  return options.map((option) => {
    const name = option.name?.trim();
    if (!name) {
      throw new AppError_default(400, "Option name cannot be empty.");
    }
    const normalizedName = name.toLowerCase();
    if (seenNames.has(normalizedName)) {
      throw new AppError_default(409, `Duplicate option name: ${name}.`);
    }
    seenNames.add(normalizedName);
    if (!Array.isArray(option.values) || option.values.length === 0) {
      throw new AppError_default(
        400,
        `Option "${name}" must have at least one value.`
      );
    }
    const seenValues = /* @__PURE__ */ new Set();
    const values = option.values.map((value) => {
      const cleanedValue = value?.trim();
      if (!cleanedValue) {
        throw new AppError_default(
          400,
          `Option "${name}" contains an empty value.`
        );
      }
      const normalizedValue = cleanedValue.toLowerCase();
      if (seenValues.has(normalizedValue)) {
        throw new AppError_default(
          409,
          `Duplicate value "${cleanedValue}" in option "${name}".`
        );
      }
      seenValues.add(normalizedValue);
      return cleanedValue;
    });
    return { name, values };
  });
};
var prepareVariants = (variants, options) => {
  if (!Array.isArray(variants) || variants.length === 0) {
    throw new AppError_default(400, "At least one variant is required.");
  }
  const optionNames = options.map((option) => option.name);
  const expectedOptionNames = new Set(
    optionNames.map((name) => name.toLowerCase())
  );
  const seenSkus = /* @__PURE__ */ new Set();
  const seenCombinations = /* @__PURE__ */ new Set();
  return variants.map((variant) => {
    const sku = variant.sku?.trim();
    if (!sku) {
      throw new AppError_default(400, "Variant SKU cannot be empty.");
    }
    const normalizedSku = sku.toLowerCase();
    if (seenSkus.has(normalizedSku)) {
      throw new AppError_default(409, `Duplicate SKU: ${sku}.`);
    }
    seenSkus.add(normalizedSku);
    if (!Number.isFinite(variant.price) || variant.price < 0) {
      throw new AppError_default(
        400,
        `Invalid price for variant "${sku}".`
      );
    }
    if (variant.compareAtPrice != null && (!Number.isFinite(variant.compareAtPrice) || variant.compareAtPrice < variant.price)) {
      throw new AppError_default(
        400,
        `Compare-at price must be greater than or equal to price for "${sku}".`
      );
    }
    if (!Number.isInteger(variant.stockQuantity) || variant.stockQuantity < 0) {
      throw new AppError_default(
        400,
        `Invalid stock quantity for variant "${sku}".`
      );
    }
    const submittedValues = variant.optionValues ?? {};
    const submittedNames = Object.keys(submittedValues);
    if (submittedNames.length !== expectedOptionNames.size || submittedNames.some(
      (name) => !expectedOptionNames.has(name.toLowerCase())
    )) {
      throw new AppError_default(
        400,
        `Variant "${sku}" must contain exactly the product's options.`
      );
    }
    const normalizedOptionValues = {};
    for (const option of options) {
      const submittedKey = submittedNames.find(
        (name) => name.toLowerCase() === option.name.toLowerCase()
      );
      if (!submittedKey) {
        throw new AppError_default(
          400,
          `Variant "${sku}" is missing option "${option.name}".`
        );
      }
      const selectedValue = submittedValues[submittedKey]?.trim();
      if (!selectedValue) {
        throw new AppError_default(
          400,
          `Variant "${sku}" has an empty value for "${option.name}".`
        );
      }
      const validValue = option.values.find(
        (value) => value.toLowerCase() === selectedValue.toLowerCase()
      );
      if (!validValue) {
        throw new AppError_default(
          400,
          `"${selectedValue}" is not a valid value for "${option.name}".`
        );
      }
      normalizedOptionValues[option.name] = validValue;
    }
    const combinationKey = options.map((option) => {
      const value = normalizedOptionValues[option.name];
      return `${option.name.toLowerCase()}=${value?.toLowerCase()}`;
    }).sort().join("|");
    if (seenCombinations.has(combinationKey)) {
      throw new AppError_default(
        409,
        `Duplicate variant combination for SKU "${sku}".`
      );
    }
    seenCombinations.add(combinationKey);
    return {
      ...variant,
      sku,
      optionValues: normalizedOptionValues,
      attributes: variant.attributes ?? {}
    };
  });
};
var splitImageFiles = (files) => {
  const generalFiles = files.productImages ?? [];
  const groupedFiles = [];
  for (const [field, fileList] of Object.entries(files)) {
    if (!field.startsWith(OPTION_IMAGE_PREFIX)) continue;
    if (!fileList.length) continue;
    const encodedGroup = field.slice(OPTION_IMAGE_PREFIX.length);
    const separatorIndex = encodedGroup.indexOf(":");
    if (separatorIndex === -1) {
      throw new AppError_default(400, `Invalid image field: ${field}.`);
    }
    let optionName;
    let optionValue;
    try {
      optionName = decodeURIComponent(
        encodedGroup.slice(0, separatorIndex)
      );
      optionValue = decodeURIComponent(
        encodedGroup.slice(separatorIndex + 1)
      );
    } catch {
      throw new AppError_default(400, `Invalid image field encoding: ${field}.`);
    }
    if (!optionName.trim() || !optionValue.trim()) {
      throw new AppError_default(400, `Invalid image field: ${field}.`);
    }
    groupedFiles.push({
      optionName: optionName.trim(),
      optionValue: optionValue.trim(),
      files: fileList
    });
  }
  return {
    generalFiles,
    groupedFiles
  };
};
var validateImageGroups = (groupedFiles, options) => {
  if (groupedFiles.length === 0) {
    return null;
  }
  const firstOptionName = groupedFiles[0]?.optionName;
  const matchingOption = options.find(
    (option) => option.name.toLowerCase() === firstOptionName?.toLowerCase()
  );
  if (!matchingOption) {
    throw new AppError_default(
      400,
      `Unknown image option "${firstOptionName}".`
    );
  }
  const seenGroups = /* @__PURE__ */ new Set();
  for (const group of groupedFiles) {
    if (group.optionName.toLowerCase() !== firstOptionName?.toLowerCase()) {
      throw new AppError_default(
        400,
        "All grouped images must use the same product option."
      );
    }
    const validValue = matchingOption.values.find(
      (value) => value.toLowerCase() === group.optionValue.toLowerCase()
    );
    if (!validValue) {
      throw new AppError_default(
        400,
        `"${group.optionValue}" is not a valid value for "${matchingOption.name}".`
      );
    }
    const groupKey = validValue.toLowerCase();
    if (seenGroups.has(groupKey)) {
      throw new AppError_default(
        409,
        `Duplicate image group for "${validValue}".`
      );
    }
    seenGroups.add(groupKey);
    group.optionName = matchingOption.name;
    group.optionValue = validValue;
  }
  return matchingOption.name;
};
var uploadImageJobs = async (jobs, startPosition, uploadedPublicIds) => {
  const rows = [];
  for (let start = 0; start < jobs.length; start += UPLOAD_CONCURRENCY) {
    const batch = jobs.slice(start, start + UPLOAD_CONCURRENCY);
    const results = await Promise.allSettled(
      batch.map(async (job, index) => {
        if (!job.file.mimetype) {
          throw new AppError_default(400, "Image MIME type is missing.");
        }
        const uploaded = await cloudinary_service_default.upload(job.file, {
          folder: job.folder
        });
        if (!uploaded.public_id) {
          throw new AppError_default(
            500,
            "Uploaded image public ID is missing."
          );
        }
        uploadedPublicIds.push(uploaded.public_id);
        return {
          url: uploaded.secure_url,
          urlName: job.file.originalname,
          publicId: uploaded.public_id,
          type: job.file.mimetype,
          position: startPosition + start + index,
          groupValue: job.optionValue,
          // Resolved after OptionValue records are created.
          optionValueId: null
        };
      })
    );
    const failed = results.find(
      (result) => result.status === "rejected"
    );
    if (failed?.status === "rejected") {
      throw failed.reason;
    }
    for (const result of results) {
      if (result.status === "fulfilled") {
        rows.push(result.value);
      }
    }
  }
  return rows;
};

// src/app/modules/product/product.service.ts
import { randomUUID as randomUUID2 } from "crypto";

// src/app/modules/product/product.constant.ts
var productSearchableFields = [
  "name",
  "slug",
  "variants.sku",
  "category.name",
  "category.slug"
];
var productFilterableFields = [
  "categoryId",
  "brandId",
  "status",
  "category.slug",
  "brand.slug"
];
var productSortableFields = ["createdAt", "updatedAt", "name"];

// src/app/modules/product/product.service.ts
var toNumber = (value) => {
  const n = Number(value);
  return value !== void 0 && value !== "" && Number.isFinite(n) ? n : void 0;
};
var getAllProducts = async (query, options = {}) => {
  const sortBy = typeof query.sortBy === "string" && productSortableFields.includes(query.sortBy) ? query.sortBy : "createdAt";
  const minPrice = toNumber(query.minPrice);
  const maxPrice = toNumber(query.maxPrice);
  const rawAttributes = query.attributes;
  const attributeFilters = typeof rawAttributes === "object" && rawAttributes !== null && !Array.isArray(rawAttributes) ? Object.entries(rawAttributes).filter(
    (entry) => typeof entry[1] === "string" && entry[1] !== ""
  ) : [];
  const needsVariantFilter = minPrice !== void 0 || maxPrice !== void 0 || attributeFilters.length > 0;
  const variantFilter = {
    isDeleted: false,
    ...minPrice !== void 0 || maxPrice !== void 0 ? {
      price: {
        ...minPrice !== void 0 ? { gte: minPrice } : {},
        ...maxPrice !== void 0 ? { lte: maxPrice } : {}
      }
    } : {},
    ...attributeFilters.length > 0 ? {
      AND: attributeFilters.map(([key, value]) => ({
        attributes: { path: [key], equals: value }
      }))
    } : {}
  };
  const queryBuilder = new QueryBuilder(
    prisma.product,
    { ...query, sortBy },
    {
      searchableFields: productSearchableFields,
      filterableFields: productFilterableFields,
      relationTypes: {
        variants: "many",
        category: "one"
      }
    }
  );
  const result = await queryBuilder.search().filter().where({
    isDeleted: false,
    ...options.publicOnly && { status: "ACTIVE" },
    ...needsVariantFilter && { variants: { some: variantFilter } }
  }).include({
    images: {
      where: { isDeleted: false },
      orderBy: { position: "asc" },
      // take: 1, // cover image
      select: { url: true }
    },
    variants: {
      where: { isDeleted: false },
      orderBy: { position: "asc" }
      // select: {
      //     id: true,
      //     price: true,
      //     compareAtPrice: true,
      //     stockQuantity: true,
      // },
    },
    brand: { select: { id: true, name: true, slug: true } },
    category: { select: { id: true, name: true, slug: true } }
  }).paginate().sort().execute();
  const products = result.data;
  return {
    data: products.map((product) => {
      const prices = product.variants.map((v) => Number(v.price));
      const compareAtPrices = product.variants.map((v) => v.compareAtPrice).filter((p) => p !== null).map((p) => Number(p));
      const defaultVariant = product.variants.find((v) => v.stockQuantity > 0) ?? product.variants[0];
      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        status: product.status,
        createdAt: product.createdAt,
        brand: product.brand,
        category: product.category,
        image: product.images[0]?.url ?? null,
        minPrice: prices.length ? Math.min(...prices) : null,
        maxPrice: prices.length ? Math.max(...prices) : null,
        minCompareAtPrice: compareAtPrices.length ? Math.min(...compareAtPrices) : null,
        maxCompareAtPrice: compareAtPrices.length ? Math.max(...compareAtPrices) : null,
        inStock: product.variants.some((v) => v.stockQuantity > 0),
        isSingleVariant: product.variants.length === 1,
        variantCount: product.variants.length,
        defaultVariantId: defaultVariant?.id ?? null
      };
    }),
    meta: result.meta
  };
};
var getDeletedProducts = async (query) => {
  const queryBuilder = new QueryBuilder(prisma.product, query, {
    searchableFields: productSearchableFields,
    filterableFields: productFilterableFields,
    relationTypes: {
      variants: "many",
      category: "one"
    }
  });
  const result = await queryBuilder.search().filter().where({ isDeleted: true }).include({
    images: {
      orderBy: { position: "asc" },
      select: { url: true, isDeleted: true, deletedAt: true }
    },
    variants: {
      orderBy: { position: "asc" }
    },
    brand: { select: { id: true, name: true, slug: true } },
    category: { select: { id: true, name: true, slug: true } }
  }).paginate().sort().execute();
  const products = result.data;
  return {
    data: products.map((product) => {
      const wasDeletedWithProduct = (item) => !item.isDeleted || !!product.deletedAt && item.deletedAt?.getTime() === product.deletedAt.getTime();
      const images = product.images.filter(wasDeletedWithProduct);
      const variants = product.variants.filter(wasDeletedWithProduct);
      const prices = variants.map((v) => Number(v.price));
      const defaultVariant = variants.find((v) => v.stockQuantity > 0) ?? variants[0];
      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        status: product.status,
        createdAt: product.createdAt,
        brand: product.brand,
        category: product.category,
        image: images[0]?.url ?? null,
        minPrice: prices.length ? Math.min(...prices) : null,
        maxPrice: prices.length ? Math.max(...prices) : null,
        inStock: variants.some((v) => v.stockQuantity > 0),
        isSingleVariant: variants.length === 1,
        variantCount: variants.length,
        defaultVariantId: defaultVariant?.id ?? null
      };
    }),
    meta: result.meta
  };
};
var getProductsById = async (id) => {
  const result = await prisma.product.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      categoryId: true,
      brandId: true,
      status: true,
      noVariants: true,
      hasVariants: true,
      imageAttribute: true,
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true } },
      images: {
        where: { isDeleted: false },
        orderBy: { position: "asc" },
        select: {
          id: true,
          url: true,
          urlName: true,
          publicId: true,
          type: true,
          optionValueId: true,
          groupValue: true,
          position: true
        }
      },
      variants: {
        where: { isDeleted: false },
        orderBy: { position: "asc" },
        select: {
          id: true,
          sku: true,
          price: true,
          compareAtPrice: true,
          stockQuantity: true,
          position: true,
          attributes: true
        }
      },
      productOptions: {
        select: {
          id: true,
          name: true,
          productId: true,
          values: { select: { id: true, value: true } }
        }
      },
      createdAt: true,
      updatedAt: true
    }
  });
  if (!result) {
    return null;
  }
  return {
    ...result,
    images: result.images.map(({ urlName, ...image }) => ({
      ...image,
      name: urlName
    })),
    variants: result.variants.map((variant) => ({
      ...variant,
      price: Number(variant.price),
      compareAtPrice: variant.compareAtPrice === null ? null : Number(variant.compareAtPrice)
    }))
  };
};
var getProductsBySlug = async (slug) => {
  const result = await prisma.product.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      categoryId: true,
      brandId: true,
      status: true,
      noVariants: true,
      hasVariants: true,
      imageAttribute: true,
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true } },
      images: {
        where: { isDeleted: false },
        orderBy: { position: "asc" },
        select: {
          id: true,
          url: true,
          urlName: true,
          publicId: true,
          type: true,
          optionValueId: true,
          groupValue: true,
          position: true
        }
      },
      variants: {
        where: { isDeleted: false },
        orderBy: { position: "asc" },
        select: {
          id: true,
          sku: true,
          price: true,
          compareAtPrice: true,
          stockQuantity: true,
          position: true,
          attributes: true
        }
      },
      productOptions: {
        select: {
          id: true,
          name: true,
          productId: true,
          values: { select: { id: true, value: true } }
        }
      },
      createdAt: true,
      updatedAt: true
    }
  });
  if (!result) {
    return null;
  }
  return {
    ...result,
    images: result.images.map(({ urlName, ...image }) => ({
      ...image,
      name: urlName
    })),
    variants: result.variants.map((variant) => ({
      ...variant,
      price: Number(variant.price),
      compareAtPrice: variant.compareAtPrice === null ? null : Number(variant.compareAtPrice)
    }))
  };
};
var createProduct = async (payload, files = {}) => {
  const totalStart = performance.now();
  const logTime = (label, start) => {
    console.log(
      `[CREATE PRODUCT] ${label}: ${(performance.now() - start).toFixed(2)} ms`
    );
  };
  let stepStart = performance.now();
  const uploadedPublicIds = [];
  try {
    const { name, slug, description, categoryId, brandId, status: status27 } = payload;
    const formattedSlug = slug.trim().toLowerCase().replace(/\s+/g, "-");
    const existingProduct = await prisma.product.findFirst({
      where: {
        slug: formattedSlug
      }
    });
    if (existingProduct) {
      if (existingProduct.isDeleted) {
        throw new AppError_default(
          409,
          "A deleted product with this slug already exists. Please restore it instead."
        );
      }
      throw new AppError_default(409, "A product with this slug already exists.");
    }
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        isDeleted: false
      }
    });
    if (!category) {
      throw new AppError_default(404, "Category not found.");
    }
    if (brandId) {
      const brand = await prisma.brand.findFirst({
        where: {
          id: brandId,
          isDeleted: false
        }
      });
      if (!brand) {
        throw new AppError_default(404, "Brand not found.");
      }
    }
    logTime("Basic database checks", stepStart);
    stepStart = performance.now();
    const options = prepareOptions(payload.options);
    const hasVariants = (payload.variants?.length ?? 0) > 0;
    console.log("Prepare options", payload?.variants);
    const variants = hasVariants ? prepareVariants(payload.variants, options) : [
      {
        sku: payload?.sku,
        price: payload?.price,
        compareAtPrice: payload?.compareAtPrice ?? null,
        stockQuantity: payload.stockQuantity ?? 0,
        position: 0,
        attributes: {},
        optionValues: {}
      }
    ];
    logTime("Prepare options and variants", stepStart);
    stepStart = performance.now();
    const skus = variants.map((variant) => variant.sku);
    if (new Set(skus).size !== skus.length) {
      throw new AppError_default(400, "Duplicate SKUs found in variants.");
    }
    logTime("SKU validation", stepStart);
    stepStart = performance.now();
    const { generalFiles, groupedFiles } = splitImageFiles(files);
    const totalFiles = generalFiles.length + groupedFiles.reduce((sum, group) => sum + group.files.length, 0);
    if (totalFiles === 0) {
      throw new AppError_default(400, "At least one product image is required.");
    }
    const imageAttribute = validateImageGroups(groupedFiles, options);
    const jobs = [
      ...generalFiles.map((file) => ({
        file,
        folder: CloudinaryFolders.product.productImage,
        optionName: null,
        optionValue: null
      })),
      ...groupedFiles.flatMap(
        (group) => group.files.map((file) => ({
          file,
          folder: CloudinaryFolders.product.variantImage,
          optionName: group.optionName,
          optionValue: group.optionValue
        }))
      )
    ];
    const imageRows = await uploadImageJobs(jobs, 0, uploadedPublicIds);
    logTime("Cloudinary uploads", stepStart);
    stepStart = performance.now();
    const createdProduct = await prisma.$transaction(
      async (tx) => {
        const product = await tx.product.create({
          data: {
            name: name.trim(),
            slug: formattedSlug,
            ...description !== void 0 && {
              description: description?.trim() ?? null
            },
            categoryId,
            ...brandId && {
              brandId
            },
            status: status27,
            imageAttribute: imageAttribute ?? null,
            noVariants: hasVariants ? false : true,
            productOptions: {
              create: options.map((option) => ({
                name: option.name,
                values: {
                  create: option.values.map((value) => ({
                    value
                  }))
                }
              }))
            }
          },
          include: {
            productOptions: {
              include: {
                values: true
              }
            }
          }
        });
        const optionValueMap = /* @__PURE__ */ new Map();
        for (const option of product.productOptions) {
          for (const value of option.values) {
            const key = `${option.name.toLowerCase()}=${value.value.toLowerCase()}`;
            optionValueMap.set(key, value.id);
          }
        }
        const variantRows = [];
        const variantOptionRows = [];
        for (const variant of variants) {
          const variantId = randomUUID2();
          const selectedValueIds = Object.entries(
            variant.optionValues
          ).map(([optionName, optionValue]) => {
            const key = `${optionName.toLowerCase()}=${optionValue.toLowerCase()}`;
            const optionValueId = optionValueMap.get(key);
            if (!optionValueId) {
              throw new AppError_default(
                400,
                `Invalid option value: ${optionName} - ${optionValue}.`
              );
            }
            return optionValueId;
          });
          variantRows.push({
            id: variantId,
            productId: product.id,
            sku: variant.sku,
            price: new prismaNamespace_exports.Decimal(variant.price),
            compareAtPrice: variant.compareAtPrice == null ? null : new prismaNamespace_exports.Decimal(variant.compareAtPrice),
            stockQuantity: variant.stockQuantity,
            position: variant.position ?? 0,
            attributes: variant.attributes ?? {}
          });
          for (const optionValueId of selectedValueIds) {
            variantOptionRows.push({
              variantId,
              optionValueId
            });
          }
        }
        if (variantRows.length > 0) {
          await tx.productVariant.createMany({
            data: variantRows
          });
        }
        if (variantOptionRows.length > 0) {
          await tx.variantOptionValue.createMany({
            data: variantOptionRows
          });
        }
        const productImages = imageRows.map((image, index) => {
          const job = jobs[index];
          let optionValueId = null;
          if (job?.optionName && job?.optionValue) {
            const key = `${job.optionName.toLowerCase()}=${job.optionValue.toLowerCase()}`;
            optionValueId = optionValueMap.get(key) ?? null;
            if (!optionValueId) {
              throw new AppError_default(
                400,
                `Could not resolve image option value: ${key}.`
              );
            }
          }
          return {
            productId: product.id,
            url: image.url,
            urlName: image.urlName,
            publicId: image.publicId,
            type: image.type,
            position: image.position,
            groupValue: image.groupValue,
            optionValueId
          };
        });
        if (productImages.length > 0) {
          await tx.productImage.createMany({
            data: productImages
          });
        }
        return tx.product.findUniqueOrThrow({
          where: {
            id: product.id
          },
          include: {
            images: {
              where: {
                isDeleted: false
              },
              orderBy: {
                position: "asc"
              }
            },
            productOptions: {
              include: {
                values: true
              }
            },
            variants: {
              where: {
                isDeleted: false
              },
              orderBy: {
                position: "asc"
              },
              include: {
                optionValues: {
                  include: {
                    optionValue: {
                      include: {
                        option: true
                      }
                    }
                  }
                }
              }
            },
            brand: true,
            category: true
          }
        });
      },
      {
        maxWait: 5e3,
        timeout: 1e4
      }
    );
    logTime("Database transaction", stepStart);
    console.log(
      `[CREATE PRODUCT] Total: ${(performance.now() - totalStart).toFixed(
        2
      )} ms`
    );
    return createdProduct;
  } catch (error) {
    await Promise.all(
      uploadedPublicIds.map(
        (publicId) => cloudinary_service_default.delete(publicId)
      )
    );
    throw error;
  }
};
var updateProduct = async (productId, payload, files = {}) => {
  const uploadedPublicIds = [];
  const publicIdsToDelete = /* @__PURE__ */ new Set();
  let transactionCommitted = false;
  try {
    const product = await prisma.product.findFirst({
      where: { id: productId, isDeleted: false },
      include: {
        images: { where: { isDeleted: false } },
        variants: { where: { isDeleted: false } },
        productOptions: { include: { values: true } }
      }
    });
    if (!product) {
      throw new AppError_default(404, "Product not found.");
    }
    const scalarKeys = [
      "name",
      "slug",
      "description",
      "categoryId",
      "brandId",
      "status"
    ];
    const hasUpdate = scalarKeys.some((key) => payload[key] !== void 0) || (payload.options?.length ?? 0) > 0 || (payload.variants?.length ?? 0) > 0 || (payload.images?.length ?? 0) > 0 || Object.values(files).some((fileList) => fileList.length > 0);
    if (!hasUpdate) {
      throw new AppError_default(400, "Nothing to update.");
    }
    let formattedSlug;
    if (payload.slug !== void 0) {
      formattedSlug = payload.slug.trim().toLowerCase().replace(/\s+/g, "-");
      if (formattedSlug !== product.slug) {
        const taken = await prisma.product.findFirst({
          where: { slug: formattedSlug, id: { not: productId } }
        });
        if (taken) {
          throw new AppError_default(
            409,
            taken.isDeleted ? "A deleted product with this slug already exists. Please restore it instead." : "A product with this slug already exists."
          );
        }
      }
    }
    if (payload.categoryId !== void 0) {
      const category = await prisma.category.findFirst({
        where: { id: payload.categoryId, isDeleted: false }
      });
      if (!category) throw new AppError_default(404, "Category not found.");
    }
    if (payload.brandId) {
      const brand = await prisma.brand.findFirst({
        where: { id: payload.brandId, isDeleted: false }
      });
      if (!brand) throw new AppError_default(404, "Brand not found.");
    }
    const variantBySku = new Map(
      product.variants.map((variant) => [variant.sku, variant])
    );
    const seenUpdateSkus = /* @__PURE__ */ new Set();
    for (const update of payload.variants ?? []) {
      const normalizedSku = update.sku.toLowerCase();
      if (seenUpdateSkus.has(normalizedSku)) {
        throw new AppError_default(
          409,
          `SKU "${update.sku}" appears twice in the request.`
        );
      }
      seenUpdateSkus.add(normalizedSku);
      const current = variantBySku.get(update.sku);
      if (!current) {
        throw new AppError_default(
          404,
          `Variant with SKU "${update.sku}" not found on this product.`
        );
      }
      const nextPrice = update.price ?? Number(current.price);
      const nextCompare = update.compareAtPrice !== void 0 ? update.compareAtPrice : current.compareAtPrice === null ? null : Number(current.compareAtPrice);
      if (nextCompare !== null && nextCompare < nextPrice) {
        throw new AppError_default(
          400,
          `Variant "${update.sku}": compare at price must not be lower than the price.`
        );
      }
    }
    const finalOptions = product.productOptions.map((option) => ({
      id: option.id,
      name: option.name,
      values: option.values.map((value) => ({
        id: value.id,
        value: value.value
      }))
    }));
    for (const update of payload.options ?? []) {
      const current = update.id ? finalOptions.find((option) => option.id === update.id) : void 0;
      if (update.id && !current) {
        throw new AppError_default(
          404,
          `Product option "${update.id}" not found.`
        );
      }
      if (finalOptions.some(
        (option) => option.id !== update.id && option.name.toLowerCase() === update.name.trim().toLowerCase()
      )) {
        throw new AppError_default(
          409,
          `Duplicate product option: ${update.name.trim()}.`
        );
      }
      const target = current ?? { id: "", name: "", values: [] };
      if (!current) {
        finalOptions.push(target);
      }
      target.name = update.name.trim();
      for (const valueUpdate of update.values ?? []) {
        const currentValue = valueUpdate.id ? target.values.find((value) => value.id === valueUpdate.id) : void 0;
        if (valueUpdate.id && !currentValue) {
          throw new AppError_default(
            404,
            `Option value "${valueUpdate.id}" not found.`
          );
        }
        if (target.values.some(
          (value) => value.id !== valueUpdate.id && value.value.toLowerCase() === valueUpdate.value.toLowerCase()
        )) {
          throw new AppError_default(
            409,
            `Duplicate value "${valueUpdate.value}" in option "${update.name.trim()}".`
          );
        }
        if (currentValue) {
          currentValue.value = valueUpdate.value.trim();
        } else {
          target.values.push({
            id: "",
            value: valueUpdate.value.trim()
          });
        }
      }
    }
    const { generalFiles, groupedFiles } = splitImageFiles(files);
    if (groupedFiles.length > 0) {
      validateImageGroups(
        groupedFiles,
        finalOptions.map((option) => ({
          name: option.name,
          values: option.values.map((value) => value.value)
        }))
      );
    }
    for (const imageUpdate of payload.images ?? []) {
      if (!imageUpdate.id) {
        throw new AppError_default(
          400,
          "Existing image updates must include an image id."
        );
      }
      if (!product.images.some((image) => image.id === imageUpdate.id)) {
        throw new AppError_default(
          404,
          `Product image "${imageUpdate.id}" not found.`
        );
      }
      if (imageUpdate.optionValueId) {
        const valid = finalOptions.some(
          (option) => option.values.some(
            (value) => value.id === imageUpdate.optionValueId
          )
        );
        if (!valid) {
          throw new AppError_default(
            400,
            "optionValueId does not belong to this product."
          );
        }
      }
    }
    for (const imageUpdate of payload.images ?? []) {
      const currentImage = product.images.find(
        (image) => image.id === imageUpdate.id
      );
      if (currentImage && (imageUpdate.isDeleted === true || imageUpdate.publicId !== void 0 && imageUpdate.publicId !== currentImage.publicId)) {
        publicIdsToDelete.add(currentImage.publicId);
      }
    }
    let allJobs = [
      ...generalFiles.map((file) => ({
        file,
        folder: CloudinaryFolders.product.productImage,
        optionName: null,
        optionValue: null
      })),
      ...groupedFiles.flatMap(
        (group) => group.files.map((file) => ({
          file,
          folder: CloudinaryFolders.product.variantImage,
          optionName: group.optionName,
          optionValue: group.optionValue
        }))
      )
    ];
    let imageRows = [];
    if (allJobs.length > 0) {
      imageRows = await uploadImageJobs(allJobs, 0, uploadedPublicIds);
    }
    const result = await prisma.$transaction(
      async (tx) => {
        await tx.product.update({
          where: { id: productId },
          data: {
            ...payload.name !== void 0 && {
              name: payload.name.trim()
            },
            ...formattedSlug !== void 0 && {
              slug: formattedSlug
            },
            ...payload.description !== void 0 && {
              description: payload.description?.trim() ?? null
            },
            ...payload.categoryId !== void 0 && {
              categoryId: payload.categoryId
            },
            ...payload.brandId !== void 0 && {
              brandId: payload.brandId
            },
            ...payload.status !== void 0 && {
              status: payload.status
            }
          }
        });
        for (const update of payload.variants ?? []) {
          const current = variantBySku.get(update.sku);
          await tx.productVariant.update({
            where: { id: current.id },
            data: {
              ...update.price !== void 0 && {
                price: new prismaNamespace_exports.Decimal(update.price)
              },
              ...update.compareAtPrice !== void 0 && {
                compareAtPrice: update.compareAtPrice === null ? null : new prismaNamespace_exports.Decimal(
                  update.compareAtPrice
                )
              },
              ...update.stockQuantity !== void 0 && {
                stockQuantity: update.stockQuantity
              },
              ...update.attributes !== void 0 && {
                attributes: update.attributes
              },
              ...update.position !== void 0 && {
                position: update.position
              }
            }
          });
        }
        let imageAttribute = product.imageAttribute;
        for (const update of payload.options ?? []) {
          let optionId = update.id;
          if (optionId) {
            await tx.productOption.update({
              where: { id: optionId },
              data: { name: update.name.trim() }
            });
          } else {
            const created = await tx.productOption.create({
              data: { productId, name: update.name.trim() }
            });
            optionId = created.id;
            const target = finalOptions.find(
              (option) => option.id === "" && option.name === update.name.trim()
            );
            if (target) target.id = created.id;
          }
          if (product.imageAttribute && update.id && product.productOptions.find(
            (option) => option.id === update.id
          )?.name === product.imageAttribute) {
            imageAttribute = update.name.trim();
          }
          for (const valueUpdate of update.values ?? []) {
            if (valueUpdate.id) {
              await tx.optionValue.update({
                where: { id: valueUpdate.id },
                data: { value: valueUpdate.value.trim() }
              });
            } else {
              const created = await tx.optionValue.create({
                data: {
                  optionId,
                  value: valueUpdate.value.trim()
                }
              });
              const targetOption = finalOptions.find(
                (option) => option.name.toLowerCase() === update.name.trim().toLowerCase()
              );
              const targetValue = targetOption?.values.find(
                (value) => value.id === "" && value.value === valueUpdate.value.trim()
              );
              if (targetValue) targetValue.id = created.id;
            }
          }
        }
        if (imageAttribute !== product.imageAttribute) {
          await tx.product.update({
            where: { id: productId },
            data: { imageAttribute }
          });
        }
        for (const update of payload.images ?? []) {
          await tx.productImage.update({
            where: { id: update.id },
            data: {
              ...update.url !== void 0 && {
                url: update.url
              },
              ...update.urlName !== void 0 && {
                urlName: update.urlName
              },
              ...update.publicId !== void 0 && {
                publicId: update.publicId
              },
              ...update.type !== void 0 && {
                type: update.type
              },
              ...update.position !== void 0 && {
                position: update.position
              },
              ...update.optionValueId !== void 0 && {
                optionValueId: update.optionValueId
              },
              ...update.groupValue !== void 0 && {
                groupValue: update.groupValue
              },
              ...update.isDeleted !== void 0 && {
                isDeleted: update.isDeleted,
                deletedAt: update.isDeleted ? /* @__PURE__ */ new Date() : null
              }
            }
          });
        }
        if (payload.images?.some(
          (imageUpdate) => imageUpdate.isDeleted === true
        )) {
          const remainingImages = await tx.productImage.findMany({
            where: { productId, isDeleted: false },
            orderBy: [
              { position: "asc" },
              { createdAt: "asc" },
              { id: "asc" }
            ],
            select: { id: true }
          });
          for (const [position, image] of remainingImages.entries()) {
            await tx.productImage.update({
              where: { id: image.id },
              data: { position }
            });
          }
        }
        if (imageRows.length > 0) {
          const last = await tx.productImage.aggregate({
            where: { productId, isDeleted: false },
            _max: { position: true }
          });
          const nextPosition = (last._max.position ?? -1) + 1;
          const optionValueMap = /* @__PURE__ */ new Map();
          const options = await tx.productOption.findMany({
            where: { productId },
            include: { values: true }
          });
          for (const option of options) {
            for (const value of option.values) {
              optionValueMap.set(
                `${option.name.toLowerCase()}=${value.value.toLowerCase()}`,
                value.id
              );
            }
          }
          await tx.productImage.createMany({
            data: imageRows.map((row, index) => {
              const job = allJobs[index];
              let optionValueId = null;
              if (job?.optionName && job?.optionValue) {
                optionValueId = optionValueMap.get(
                  `${job.optionName.toLowerCase()}=${job.optionValue.toLowerCase()}`
                ) ?? null;
                if (!optionValueId) {
                  throw new AppError_default(
                    400,
                    "Could not resolve uploaded image option value."
                  );
                }
              }
              return {
                productId,
                url: row.url,
                urlName: row.urlName,
                publicId: row.publicId,
                type: row.type,
                position: nextPosition + index,
                groupValue: row.groupValue,
                optionValueId
              };
            })
          });
        }
        return tx.product.findUniqueOrThrow({
          where: { id: productId },
          include: {
            images: {
              where: { isDeleted: false },
              orderBy: { position: "asc" }
            },
            productOptions: { include: { values: true } },
            variants: {
              where: { isDeleted: false },
              orderBy: { position: "asc" }
            },
            brand: true,
            category: true
          }
        });
      },
      { maxWait: 5e3, timeout: 1e4 }
    );
    transactionCommitted = true;
    await Promise.all(
      [...publicIdsToDelete].map(
        (publicId) => cloudinary_service_default.delete(publicId)
      )
    );
    return result;
  } catch (error) {
    if (!transactionCommitted) {
      await Promise.allSettled(
        uploadedPublicIds.map(
          (publicId) => cloudinary_service_default.delete(publicId)
        )
      );
    }
    throw error;
  }
};
var deleteProduct = async (productId) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, isDeleted: true }
  });
  if (!product) {
    throw new AppError_default(404, "Product not found.");
  }
  if (product.isDeleted) {
    throw new AppError_default(409, "Product is already deleted.");
  }
  const now = /* @__PURE__ */ new Date();
  await prisma.$transaction(
    async (tx) => {
      await tx.product.update({
        where: { id: productId },
        data: {
          isDeleted: true,
          deletedAt: now,
          status: "ARCHIVED"
        }
      });
      await tx.productVariant.updateMany({
        where: { productId, isDeleted: false },
        data: { isDeleted: true, deletedAt: now }
      });
      await tx.productImage.updateMany({
        where: { productId, isDeleted: false },
        data: { isDeleted: true, deletedAt: now }
      });
      await tx.cartItem.deleteMany({
        where: { variant: { productId } }
      });
      await tx.productCollection.deleteMany({
        where: { productId }
      });
    },
    {
      maxWait: 5e3,
      timeout: 1e4
    }
  );
  return { id: productId, deletedAt: now };
};
var restoreProduct = async (productId) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      isDeleted: true,
      deletedAt: true,
      categoryId: true,
      brandId: true
    }
  });
  if (!product) {
    throw new AppError_default(404, "Product not found.");
  }
  if (!product.isDeleted) {
    throw new AppError_default(409, "Product is not deleted.");
  }
  const category = await prisma.category.findFirst({
    where: { id: product.categoryId, isDeleted: false },
    select: { id: true }
  });
  if (!category) {
    throw new AppError_default(
      409,
      "The product's category is deleted. Restore the category or move the product to another one first."
    );
  }
  if (product.brandId) {
    const brand = await prisma.brand.findFirst({
      where: { id: product.brandId, isDeleted: false },
      select: { id: true }
    });
    if (!brand) {
      throw new AppError_default(
        409,
        "The product's brand is deleted. Restore the brand first."
      );
    }
  }
  const deletedAt = product.deletedAt;
  await prisma.$transaction(
    async (tx) => {
      await tx.product.update({
        where: { id: productId },
        data: {
          isDeleted: false,
          deletedAt: null,
          status: "DRAFT"
        }
      });
      await tx.productVariant.updateMany({
        where: { productId, isDeleted: true, deletedAt },
        data: { isDeleted: false, deletedAt: null }
      });
      await tx.productImage.updateMany({
        where: { productId, isDeleted: true, deletedAt },
        data: { isDeleted: false, deletedAt: null }
      });
    },
    {
      maxWait: 5e3,
      timeout: 1e4
    }
  );
  return prisma.product.findUniqueOrThrow({
    where: { id: productId },
    include: {
      images: {
        where: { isDeleted: false },
        orderBy: { position: "asc" }
      },
      productOptions: {
        include: { values: true }
      },
      variants: {
        where: { isDeleted: false },
        orderBy: { position: "asc" },
        include: {
          optionValues: {
            include: {
              optionValue: {
                include: { option: true }
              }
            }
          }
        }
      },
      brand: true,
      category: true
    }
  });
};
var ProductServices = {
  getAllProducts,
  getProductsById,
  getProductsBySlug,
  getDeletedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct
};

// src/app/modules/product/product.validation.ts
import { z as z11 } from "zod";
var productOptionSchema = z11.object({
  name: z11.string().trim().min(1, "Option name is required"),
  values: z11.array(
    z11.string().trim().min(1, "Option value is required")
  ).min(1, "At least one option value is required")
}).superRefine((option, ctx) => {
  const normalized = option.values.map((v) => v.toLowerCase());
  if (new Set(normalized).size !== normalized.length) {
    ctx.addIssue({
      code: "custom",
      message: "Duplicate option values are not allowed",
      path: ["values"]
    });
  }
});
var productVariantSchema = z11.object({
  sku: z11.string().trim().min(1, "SKU is required"),
  price: z11.coerce.number().positive("Price must be greater than 0"),
  compareAtPrice: z11.coerce.number().positive("Compare at price must be greater than 0").nullable().optional(),
  stockQuantity: z11.coerce.number().int("Stock quantity must be an integer").min(0, "Stock quantity cannot be negative").default(0),
  attributes: z11.record(z11.string(), z11.string()).default({}),
  position: z11.coerce.number().int().min(0).default(0),
  // Selected values for this variant.
  // Example: { Color: "Black", Size: "M" }
  optionValues: z11.record(z11.string(), z11.string()).default({})
});
var productImageSchema = z11.object({
  url: z11.string().url("Invalid image URL"),
  urlName: z11.string().trim().min(1, "Image name is required"),
  publicId: z11.string().trim().min(1, "Image public ID is required"),
  type: z11.string().trim().min(1, "Image type is required"),
  position: z11.coerce.number().int().min(0).default(0),
  // Optional assignment to an option value.
  // Used during creation before OptionValue IDs exist.
  optionName: z11.string().trim().min(1).optional(),
  optionValue: z11.string().trim().min(1).optional(),
  // Optional grouping label.
  groupValue: z11.string().trim().nullable().optional()
}).superRefine((image, ctx) => {
  if (Boolean(image.optionName) !== Boolean(image.optionValue)) {
    ctx.addIssue({
      code: "custom",
      message: "Option name and option value must be provided together",
      path: ["optionValue"]
    });
  }
});
var createProductSchema = z11.object({
  name: z11.string().trim().min(1, "Product name is required"),
  slug: z11.string().trim().min(1, "Product slug is required"),
  description: z11.string().trim().nullable().optional(),
  categoryId: z11.string().uuid("Invalid category ID"),
  brandId: z11.string().uuid("Invalid brand ID").nullable().optional(),
  status: z11.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("DRAFT"),
  options: z11.array(productOptionSchema).default([]),
  variants: z11.array(productVariantSchema).default([]),
  images: z11.array(productImageSchema).default([]),
  // for non-variant products
  sku: z11.string().trim().min(1, "SKU is required").optional(),
  price: z11.coerce.number().positive("Price must be greater than 0").optional(),
  compareAtPrice: z11.coerce.number().positive("Compare at price must be greater than 0").nullable().optional(),
  stockQuantity: z11.coerce.number().int("Stock quantity must be an integer").min(0, "Stock quantity cannot be negative").optional(),
  attributes: z11.record(z11.string(), z11.string()).optional()
}).superRefine((product, ctx) => {
  const optionNames = product.options.map(
    (o) => o.name.toLowerCase()
  );
  if (new Set(optionNames).size !== optionNames.length) {
    ctx.addIssue({
      code: "custom",
      message: "Duplicate product option names are not allowed",
      path: ["options"]
    });
  }
  const skus = product.variants.map((v) => v.sku.toLowerCase());
  if (new Set(skus).size !== skus.length) {
    ctx.addIssue({
      code: "custom",
      message: "Duplicate variant SKUs are not allowed",
      path: ["variants"]
    });
  }
  const optionMap = new Map(
    product.options.map((option) => [
      option.name,
      new Set(option.values)
    ])
  );
  for (const [index, variant] of product.variants.entries()) {
    const selectedOptions = Object.entries(variant.optionValues);
    if (selectedOptions.length !== product.options.length) {
      ctx.addIssue({
        code: "custom",
        message: "Each variant must select one value from every product option",
        path: ["variants", index, "optionValues"]
      });
    }
    for (const [optionName, value] of selectedOptions) {
      const allowedValues = optionMap.get(optionName);
      if (!allowedValues || !allowedValues.has(value)) {
        ctx.addIssue({
          code: "custom",
          message: `Invalid option value: ${optionName} - ${value}`,
          path: ["variants", index, "optionValues", optionName]
        });
      }
    }
  }
  for (const [index, image] of product.images.entries()) {
    if (image.optionName && image.optionValue) {
      const allowedValues = optionMap.get(image.optionName);
      if (!allowedValues || !allowedValues.has(image.optionValue)) {
        ctx.addIssue({
          code: "custom",
          message: "Image references an invalid product option value",
          path: ["images", index, "optionValue"]
        });
      }
    }
  }
});
var updateProductSchema = z11.object({
  name: z11.string().trim().min(1).optional(),
  slug: z11.string().trim().min(1).optional(),
  description: z11.string().trim().nullable().optional(),
  categoryId: z11.string().uuid().optional(),
  brandId: z11.string().uuid().nullable().optional(),
  status: z11.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  // Existing options and values should be updated
  // through an explicit nested update strategy.
  options: z11.array(
    z11.object({
      id: z11.string().uuid().optional(),
      name: z11.string().trim().min(1),
      values: z11.array(
        z11.object({
          id: z11.string().optional(),
          value: z11.string().trim().min(1)
        })
      ).optional()
    })
  ).optional(),
  // Variants are matched by SKU.
  variants: z11.array(
    z11.object({
      sku: z11.string().trim().min(1),
      price: z11.coerce.number().positive().optional(),
      compareAtPrice: z11.coerce.number().positive().nullable().optional(),
      stockQuantity: z11.coerce.number().int().min(0).optional(),
      attributes: z11.record(z11.string(), z11.string()).optional(),
      position: z11.coerce.number().int().min(0).optional()
    })
  ).optional(),
  images: z11.array(
    z11.object({
      id: z11.string().uuid().optional(),
      url: z11.string().url().optional(),
      urlName: z11.string().trim().min(1).optional(),
      publicId: z11.string().trim().min(1).optional(),
      type: z11.string().trim().min(1).optional(),
      position: z11.coerce.number().int().min(0).optional(),
      optionValueId: z11.string().optional().nullable(),
      groupValue: z11.string().nullable().optional(),
      isDeleted: z11.boolean().optional()
    })
  ).optional()
});

// src/app/modules/product/product.controller.ts
var getAllProducts2 = catchAsync(async (req, res) => {
  const result = await ProductServices.getAllProducts(
    req.query,
    {
      publicOnly: true
    }
  );
  sendResponse(res, {
    httpStatusCode: status24.OK,
    success: true,
    message: "Products retrieved successfully",
    data: result.data,
    meta: result.meta
  });
});
var getAllProductsForAdmin = catchAsync(
  async (req, res) => {
    const result = await ProductServices.getAllProducts(
      req.query
    );
    sendResponse(res, {
      httpStatusCode: status24.OK,
      success: true,
      message: "Products retrieved successfully",
      data: result.data,
      meta: result.meta
    });
  }
);
var getDeletedProducts2 = catchAsync(async (req, res) => {
  const result = await ProductServices.getDeletedProducts(
    req.query
  );
  sendResponse(res, {
    httpStatusCode: status24.OK,
    success: true,
    message: "Deleted products retrieved successfully",
    data: result.data,
    meta: result.meta
  });
});
var getProductById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await ProductServices.getProductsById(id);
  sendResponse(res, {
    httpStatusCode: status24.OK,
    success: true,
    message: "Product retrives successfully",
    data: result
  });
});
var getProductBySlug = catchAsync(async (req, res) => {
  const { slug } = req.params;
  const result = await ProductServices.getProductsBySlug(slug);
  sendResponse(res, {
    httpStatusCode: status24.OK,
    success: true,
    message: "Product retrives successfully",
    data: result
  });
});
var createProduct2 = catchAsync(async (req, res) => {
  console.log("req.body.data", req.body);
  console.log("files", req.files);
  let rawData;
  try {
    if (typeof req.body.data !== "string") {
      throw new Error("Missing data");
    }
    rawData = JSON.parse(req.body.data);
  } catch {
    throw new AppError_default(
      status24.BAD_REQUEST,
      '"data" must be a valid JSON string.'
    );
  }
  const payload = createProductSchema.parse(rawData);
  const uploadedFiles = req.files ?? [];
  const files = {};
  for (const file of uploadedFiles) {
    const field = file.fieldname;
    if (field !== "productImages" && !field.startsWith(OPTION_IMAGE_PREFIX)) {
      throw new AppError_default(
        status24.BAD_REQUEST,
        `Unexpected file field "${field}".`
      );
    }
    (files[field] ?? (files[field] = [])).push(file);
  }
  const result = await ProductServices.createProduct(payload, files);
  sendResponse(res, {
    httpStatusCode: status24.CREATED,
    success: true,
    message: "Product created successfully",
    data: result
  });
});
var updateProduct2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  let rawData;
  try {
    if (typeof req.body.data !== "string") {
      throw new Error("Missing data");
    }
    rawData = JSON.parse(req.body.data);
  } catch {
    throw new AppError_default(
      status24.BAD_REQUEST,
      '"data" must be a valid JSON string.'
    );
  }
  const payload = updateProductSchema.parse(rawData);
  const uploadedFiles = req.files ?? [];
  const files = {};
  for (const file of uploadedFiles) {
    const field = file.fieldname;
    if (field !== "productImages" && !field.startsWith(OPTION_IMAGE_PREFIX)) {
      throw new AppError_default(
        status24.BAD_REQUEST,
        `Unexpected file field "${field}".`
      );
    }
    (files[field] ?? (files[field] = [])).push(file);
  }
  const result = await ProductServices.updateProduct(
    id,
    payload,
    files
  );
  sendResponse(res, {
    httpStatusCode: status24.OK,
    success: true,
    message: "Product updated successfully",
    data: result
  });
});
var deleteProduct2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await ProductServices.deleteProduct(id);
  sendResponse(res, {
    httpStatusCode: status24.OK,
    success: true,
    message: "Product deleted successfully",
    data: result
  });
});
var restoreProduct2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await ProductServices.restoreProduct(id);
  sendResponse(res, {
    httpStatusCode: status24.OK,
    success: true,
    message: "Product restored successfully",
    data: result
  });
});
var ProductController = {
  getAllProducts: getAllProducts2,
  getAllProductsForAdmin,
  getDeletedProducts: getDeletedProducts2,
  getProductById,
  getProductBySlug,
  createProduct: createProduct2,
  updateProduct: updateProduct2,
  deleteProduct: deleteProduct2,
  restoreProduct: restoreProduct2
};

// src/app/modules/product/product.routes.ts
var router11 = Router11();
router11.get("/", ProductController.getAllProducts);
router11.get(
  "/admin/all",
  checkAuth(UserRole.ADMIN),
  ProductController.getAllProductsForAdmin
);
router11.get(
  "/deleted",
  checkAuth(UserRole.ADMIN),
  ProductController.getDeletedProducts
);
router11.get("/slug/:slug", ProductController.getProductBySlug);
router11.get("/:id", ProductController.getProductById);
router11.post("/", upload.any(), ProductController.createProduct);
router11.patch(
  "/:id",
  checkAuth(UserRole.ADMIN),
  upload.any(),
  ProductController.updateProduct
);
router11.patch(
  "/restore/:id",
  checkAuth(UserRole.ADMIN),
  ProductController.restoreProduct
);
router11.delete(
  "/:id",
  checkAuth(UserRole.ADMIN),
  ProductController.deleteProduct
);
var ProductRoutes = router11;

// src/app/modules/shipping/shipping.routes.ts
import { Router as Router12 } from "express";

// src/app/modules/shipping/shipping.controller.ts
import status26 from "http-status";

// src/app/modules/shipping/shipping.service.ts
import status25 from "http-status";
var getShippingSettings = async () => {
  const settings = await prisma.shippingSettings.findFirst({
    where: { isActive: true }
  });
  if (!settings) {
    throw new AppError_default(status25.NOT_FOUND, "Shipping settings not found.");
  }
  return settings;
};
var updateShippingSettings = async (payload) => {
  const existingSettings = await prisma.shippingSettings.findFirst();
  if (!existingSettings) {
    return prisma.shippingSettings.create({
      data: payload
    });
  }
  return prisma.shippingSettings.update({
    where: { id: existingSettings.id },
    data: payload
  });
};
var shippingService = {
  getShippingSettings,
  updateShippingSettings
};

// src/app/modules/shipping/shipping.validation.ts
import { z as z12 } from "zod";
var updateShippingSettingsValidation = z12.object({
  insideDhakaFee: z12.coerce.number().min(0),
  outsideDhakaFee: z12.coerce.number().min(0)
});

// src/app/modules/shipping/shipping.controller.ts
var getShippingSettings2 = catchAsync(async (req, res) => {
  const result = await shippingService.getShippingSettings();
  sendResponse(res, {
    httpStatusCode: status26.OK,
    success: true,
    message: "Shipping settings fetched successfully.",
    data: result
  });
});
var updateShippingSettings2 = catchAsync(
  async (req, res) => {
    const payload = updateShippingSettingsValidation.parse(req.body);
    const result = await shippingService.updateShippingSettings(payload);
    sendResponse(res, {
      httpStatusCode: status26.CREATED,
      success: true,
      message: "Shipping settings updated successfully.",
      data: result
    });
  }
);
var shippingController = {
  getShippingSettings: getShippingSettings2,
  updateShippingSettings: updateShippingSettings2
};

// src/app/modules/shipping/shipping.routes.ts
var router12 = Router12();
router12.get("/", shippingController.getShippingSettings);
router12.patch(
  "/",
  checkAuth(UserRole.ADMIN),
  shippingController.updateShippingSettings
);
var shippingRoutes = router12;

// src/app/routes/index.ts
var routes = Router13();
var moduleRoutes = [
  {
    path: "/address",
    route: AddressRoutes
  },
  {
    path: "/admin",
    route: AdminRoutes
  },
  {
    path: "/auth",
    route: AuthRoutes
  },
  {
    path: "/categories",
    route: CategoryRoutes
  },
  {
    path: "/collections",
    route: CollectionRoutes
  },
  {
    path: "/coupons",
    route: CouponsRoutes
  },
  {
    path: "/brands",
    route: BrandRoutes
  },
  {
    path: "/banners",
    route: BannerRoutes
  },
  {
    path: "/product",
    route: ProductRoutes
  },
  {
    path: "/cart",
    route: CartRoutes
  },
  {
    path: "/orders",
    route: OrdersRoutes
  },
  {
    path: "/shipping",
    route: shippingRoutes
  }
];
moduleRoutes.forEach((route) => routes.use(route.path, route.route));
var routes_default = routes;

// src/app.ts
var app = express();
app.set("query parser", (str) => qs.parse(str));
app.set("view engine", "ejs");
app.set("views", path3.resolve(process.cwd(), `src/app/templates`));
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
    // methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    // allowedHeaders: [["Content-Type", "Authorization", "Cookie"],
  })
);
app.use("/api/auth", toNodeHandler(auth));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/v1", routes_default);
app.get("/", async (req, res) => {
  res.status(201).json({
    success: true,
    message: "Spark E-Commerce Application"
  });
});
app.use(globalErrorHandler);
app.use(notFound);
var app_default = app;

// src/app/utils/seed.ts
var seedAdmin = async () => {
  try {
    const isAdminExists = await prisma.user.findFirst({
      where: {
        role: UserRole.ADMIN
      }
    });
    if (isAdminExists) {
      console.log("Admin already exists. Skipping seeding admin.");
      return;
    }
    const adminUser = await auth.api.signUpEmail({
      body: {
        email: envVars.ADMIN_EMAIL,
        password: envVars.ADMIN_PASSWORD,
        name: "Admin",
        role: UserRole.ADMIN,
        needPasswordChange: false,
        rememberMe: false
      }
    });
    await prisma.user.update({
      where: { id: adminUser.user.id },
      data: {
        emailVerified: true
      }
    });
    const admin = await prisma.user.findUnique({
      where: {
        id: adminUser.user.id
      }
    });
    console.log("Admin Created:", admin);
  } catch (error) {
    console.error("Error seeding admin: ", error);
    await prisma.user.delete({
      where: {
        email: envVars.ADMIN_EMAIL
      }
    });
  }
};

// src/server.ts
var bootstrap = async () => {
  try {
    await prisma.$connect();
    await seedAdmin();
    app_default.listen(envVars.PORT, () => {
      console.log(
        `Server is running on http://localhost:${envVars.PORT}`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};
if (process.env.NODE_ENV !== "production") {
  bootstrap();
}
var server_default = app_default;
export {
  server_default as default
};
//# sourceMappingURL=server.js.map