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
  "inlineSchema": '// This is your Prisma schema file,\n// learn more about it in the docs: https://pris.ly/d/prisma-schema\n\n// Looking for ways to speed up your queries, or scale easily with your serverless or edge functions?\n// Try Prisma Accelerate: https://pris.ly/cli/accelerate-init\n\ngenerator client {\n  provider = "prisma-client"\n  // output   = "../generated/prisma"\n  output   = "../src/generated"\n  // moduleFormat = "cjs"\n}\n\ndatasource db {\n  provider = "postgresql"\n}\n\n// Enums \nenum UserRole {\n  ADMIN\n  USER\n  MODERATOR\n}\n\nenum UserStatus {\n  ACTIVE\n  INACTIVE\n  BANNED\n}\n\nenum ProductStatus {\n  DRAFT\n  ACTIVE\n  ARCHIVED\n}\n\nenum OrderStatus {\n  PENDING\n  CONFIRMED\n  PROCESSING\n  SHIPPED\n  DELIVERED\n  CANCELLED\n  REFUNDED\n}\n\nenum PaymentMethod {\n  CASH_ON_DELIVERY\n  CARD\n  MOBILE_BANKING\n  BANK_TRANSFER\n}\n\nenum PaymentStatus {\n  PENDING\n  PROCESSING\n  PAID\n  FAILED\n  REFUNDED\n  CANCELLED\n}\n\n// Tables\n\nmodel User {\n  id                 String     @id\n  name               String\n  email              String\n  emailVerified      Boolean    @default(false)\n  image              String?\n  role               UserRole   @default(USER)\n  status             UserStatus @default(ACTIVE)\n  needPasswordChange Boolean    @default(false)\n  isDeleted          Boolean    @default(false)\n  sessions           Session[]\n  accounts           Account[]\n  address            Address?\n  cart               Cart?\n  orders             Order[]\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@unique([email])\n  @@map("user")\n}\n\nmodel Session {\n  id        String   @id\n  expiresAt DateTime\n  token     String\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n  ipAddress String?\n  userAgent String?\n  userId    String\n  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@unique([token])\n  @@index([userId])\n  @@map("session")\n}\n\nmodel Account {\n  id                    String    @id\n  accountId             String\n  providerId            String\n  userId                String\n  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)\n  accessToken           String?\n  refreshToken          String?\n  idToken               String?\n  accessTokenExpiresAt  DateTime?\n  refreshTokenExpiresAt DateTime?\n  scope                 String?\n  password              String?\n  createdAt             DateTime  @default(now())\n  updatedAt             DateTime  @updatedAt\n\n  @@index([userId])\n  @@map("account")\n}\n\nmodel Verification {\n  id         String   @id\n  identifier String\n  value      String\n  expiresAt  DateTime\n  createdAt  DateTime @default(now())\n  updatedAt  DateTime @updatedAt\n\n  @@index([identifier])\n  @@map("verification")\n}\n\nmodel Address {\n  id        String    @id @default(uuid())\n  userId    String    @unique\n  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)\n  fullName  String\n  phone     String\n  address1  String\n  address2  String?\n  city      String\n  upozila   String\n  district  String\n  country   String    @default("Bangladesh")\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n}\n\nmodel Category {\n  id   String @id @default(uuid())\n  name String\n  slug String @unique\n\n  parentId String?\n  parent   Category?  @relation("CategoryChildren", fields: [parentId], references: [id])\n  children Category[] @relation("CategoryChildren")\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  products Product[]\n\n  @@index([parentId])\n}\n\nmodel Product {\n  id          String  @id @default(uuid())\n  name        String\n  slug        String  @unique\n  description String?\n\n  categoryId String\n  category   Category @relation(fields: [categoryId], references: [id])\n\n  brandId String?\n  brand   Brand?  @relation(fields: [brandId], references: [id])\n\n  status         ProductStatus @default(DRAFT)\n  imageAttribute String? // set automatically by createProduct\n\n  variants    ProductVariant[]\n  hasVariants Boolean          @default(false) //remove it after resetting db -- this one replaced by noVariants\n  noVariants  Boolean          @default(false)\n\n  images      ProductImage[]\n  collections ProductCollection[]\n\n  isDeleted Boolean @default(false)\n\n  createdAt      DateTime        @default(now())\n  updatedAt      DateTime        @updatedAt\n  deletedAt      DateTime?\n  productOptions ProductOption[]\n\n  @@index([categoryId])\n  @@index([brandId])\n  @@index([status, isDeleted])\n}\n\nmodel ProductVariant {\n  id String @id @default(uuid())\n\n  productId String\n  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)\n\n  sku String\n\n  price          Decimal  @db.Decimal(10, 2)\n  compareAtPrice Decimal? @db.Decimal(10, 2)\n\n  stockQuantity Int @default(0)\n\n  attributes Json @default("{}")\n  position   Int  @default(0)\n\n  cartItems    CartItem[]\n  orderItems   OrderItem[]\n  optionValues VariantOptionValue[]\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@unique([productId, sku])\n  @@index([productId])\n}\n\nmodel ProductOption {\n  id        String        @id @default(uuid())\n  name      String\n  productId String\n  product   Product       @relation(fields: [productId], references: [id])\n  values    OptionValue[]\n\n  @@unique([productId, name])\n}\n\nmodel OptionValue {\n  id       String @id @default(cuid())\n  optionId String\n  value    String\n\n  option   ProductOption        @relation(fields: [optionId], references: [id])\n  variants VariantOptionValue[]\n  images   ProductImage[]\n\n  @@unique([optionId, value])\n}\n\nmodel VariantOptionValue {\n  variantId     String\n  optionValueId String\n\n  variant     ProductVariant @relation(fields: [variantId], references: [id])\n  optionValue OptionValue    @relation(fields: [optionValueId], references: [id])\n\n  @@id([variantId, optionValueId])\n}\n\nmodel ProductImage {\n  id String @id @default(uuid())\n\n  productId     String\n  product       Product      @relation(fields: [productId], references: [id], onDelete: Cascade)\n  optionValueId String?\n  optionValue   OptionValue? @relation(fields: [optionValueId], references: [id])\n\n  url      String\n  urlName  String\n  publicId String\n  type     String\n\n  position   Int     @default(0)\n  groupValue String?\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@index([productId])\n}\n\nmodel Brand {\n  id          String  @id @default(uuid())\n  name        String\n  slug        String  @unique\n  description String?\n\n  logoUrl         String?\n  logoUrlPublicId String?\n  logoUrlName     String?\n  logoUrlType     String?\n\n  products Product[]\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n}\n\nmodel Cart {\n  id String @id @default(uuid())\n\n  userId String @unique\n  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  items CartItem[]\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n}\n\nmodel CartItem {\n  id String @id @default(uuid())\n\n  cartId String\n  cart   Cart   @relation(fields: [cartId], references: [id], onDelete: Cascade)\n\n  variantId String\n  variant   ProductVariant @relation(fields: [variantId], references: [id])\n\n  quantity Int @default(1)\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@unique([cartId, variantId])\n  @@index([variantId])\n}\n\nmodel Order {\n  id String @id @default(uuid())\n\n  orderNumber String @unique\n\n  userId String\n  user   User   @relation(fields: [userId], references: [id])\n\n  status OrderStatus @default(PENDING)\n\n  subtotal      Decimal @db.Decimal(10, 2)\n  discountTotal Decimal @default(0) @db.Decimal(10, 2)\n  shippingFee   Decimal @default(0) @db.Decimal(10, 2)\n  tax           Decimal @default(0) @db.Decimal(10, 2)\n  grandTotal    Decimal @db.Decimal(10, 2)\n\n  // Shipping address snapshot\n  shippingName       String\n  shippingPhone      String\n  shippingAddress    String\n  shippingCity       String\n  shippingPostalCode String?\n  shippingCountry    String  @default("Bangladesh")\n\n  items    OrderItem[]\n  payments Payment[]\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@index([userId])\n  @@index([status])\n}\n\nmodel OrderItem {\n  id String @id @default(uuid())\n\n  orderId String\n  order   Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)\n\n  variantId String\n  variant   ProductVariant @relation(fields: [variantId], references: [id])\n\n  productName String\n  sku         String\n\n  unitPrice Decimal @db.Decimal(10, 2)\n  quantity  Int\n\n  totalPrice Decimal @db.Decimal(10, 2)\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n  deletedAt DateTime?\n\n  @@index([orderId])\n  @@index([variantId])\n}\n\nmodel Payment {\n  id String @id @default(uuid())\n\n  orderId String\n  order   Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)\n\n  method   PaymentMethod\n  provider String?\n\n  transactionId String? @unique\n\n  amount Decimal @db.Decimal(10, 2)\n\n  status PaymentStatus @default(PENDING)\n\n  paidAt DateTime?\n\n  isDeleted Boolean @default(false)\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  @@index([orderId])\n  @@index([status])\n}\n\nmodel Collection {\n  id          String  @id @default(uuid())\n  name        String\n  slug        String  @unique\n  description String?\n  imageUrl    String?\n  isActive    Boolean @default(true)\n\n  products ProductCollection[]\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n}\n\nmodel ProductCollection {\n  productId    String\n  collectionId String\n\n  product    Product    @relation(fields: [productId], references: [id], onDelete: Cascade)\n  collection Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)\n\n  createdAt DateTime @default(now())\n\n  @@id([productId, collectionId])\n  @@index([collectionId])\n}\n',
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
config.runtimeDataModel = JSON.parse('{"models":{"User":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"emailVerified","kind":"scalar","type":"Boolean"},{"name":"image","kind":"scalar","type":"String"},{"name":"role","kind":"enum","type":"UserRole"},{"name":"status","kind":"enum","type":"UserStatus"},{"name":"needPasswordChange","kind":"scalar","type":"Boolean"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"sessions","kind":"object","type":"Session","relationName":"SessionToUser"},{"name":"accounts","kind":"object","type":"Account","relationName":"AccountToUser"},{"name":"address","kind":"object","type":"Address","relationName":"AddressToUser"},{"name":"cart","kind":"object","type":"Cart","relationName":"CartToUser"},{"name":"orders","kind":"object","type":"Order","relationName":"OrderToUser"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":"user"},"Session":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"token","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"ipAddress","kind":"scalar","type":"String"},{"name":"userAgent","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"SessionToUser"}],"dbName":"session"},"Account":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"accountId","kind":"scalar","type":"String"},{"name":"providerId","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"AccountToUser"},{"name":"accessToken","kind":"scalar","type":"String"},{"name":"refreshToken","kind":"scalar","type":"String"},{"name":"idToken","kind":"scalar","type":"String"},{"name":"accessTokenExpiresAt","kind":"scalar","type":"DateTime"},{"name":"refreshTokenExpiresAt","kind":"scalar","type":"DateTime"},{"name":"scope","kind":"scalar","type":"String"},{"name":"password","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":"account"},"Verification":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"identifier","kind":"scalar","type":"String"},{"name":"value","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":"verification"},"Address":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"AddressToUser"},{"name":"fullName","kind":"scalar","type":"String"},{"name":"phone","kind":"scalar","type":"String"},{"name":"address1","kind":"scalar","type":"String"},{"name":"address2","kind":"scalar","type":"String"},{"name":"city","kind":"scalar","type":"String"},{"name":"upozila","kind":"scalar","type":"String"},{"name":"district","kind":"scalar","type":"String"},{"name":"country","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Category":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"parentId","kind":"scalar","type":"String"},{"name":"parent","kind":"object","type":"Category","relationName":"CategoryChildren"},{"name":"children","kind":"object","type":"Category","relationName":"CategoryChildren"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"products","kind":"object","type":"Product","relationName":"CategoryToProduct"}],"dbName":null},"Product":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"categoryId","kind":"scalar","type":"String"},{"name":"category","kind":"object","type":"Category","relationName":"CategoryToProduct"},{"name":"brandId","kind":"scalar","type":"String"},{"name":"brand","kind":"object","type":"Brand","relationName":"BrandToProduct"},{"name":"status","kind":"enum","type":"ProductStatus"},{"name":"imageAttribute","kind":"scalar","type":"String"},{"name":"variants","kind":"object","type":"ProductVariant","relationName":"ProductToProductVariant"},{"name":"hasVariants","kind":"scalar","type":"Boolean"},{"name":"noVariants","kind":"scalar","type":"Boolean"},{"name":"images","kind":"object","type":"ProductImage","relationName":"ProductToProductImage"},{"name":"collections","kind":"object","type":"ProductCollection","relationName":"ProductToProductCollection"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"productOptions","kind":"object","type":"ProductOption","relationName":"ProductToProductOption"}],"dbName":null},"ProductVariant":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"productId","kind":"scalar","type":"String"},{"name":"product","kind":"object","type":"Product","relationName":"ProductToProductVariant"},{"name":"sku","kind":"scalar","type":"String"},{"name":"price","kind":"scalar","type":"Decimal"},{"name":"compareAtPrice","kind":"scalar","type":"Decimal"},{"name":"stockQuantity","kind":"scalar","type":"Int"},{"name":"attributes","kind":"scalar","type":"Json"},{"name":"position","kind":"scalar","type":"Int"},{"name":"cartItems","kind":"object","type":"CartItem","relationName":"CartItemToProductVariant"},{"name":"orderItems","kind":"object","type":"OrderItem","relationName":"OrderItemToProductVariant"},{"name":"optionValues","kind":"object","type":"VariantOptionValue","relationName":"ProductVariantToVariantOptionValue"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"ProductOption":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"productId","kind":"scalar","type":"String"},{"name":"product","kind":"object","type":"Product","relationName":"ProductToProductOption"},{"name":"values","kind":"object","type":"OptionValue","relationName":"OptionValueToProductOption"}],"dbName":null},"OptionValue":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"optionId","kind":"scalar","type":"String"},{"name":"value","kind":"scalar","type":"String"},{"name":"option","kind":"object","type":"ProductOption","relationName":"OptionValueToProductOption"},{"name":"variants","kind":"object","type":"VariantOptionValue","relationName":"OptionValueToVariantOptionValue"},{"name":"images","kind":"object","type":"ProductImage","relationName":"OptionValueToProductImage"}],"dbName":null},"VariantOptionValue":{"fields":[{"name":"variantId","kind":"scalar","type":"String"},{"name":"optionValueId","kind":"scalar","type":"String"},{"name":"variant","kind":"object","type":"ProductVariant","relationName":"ProductVariantToVariantOptionValue"},{"name":"optionValue","kind":"object","type":"OptionValue","relationName":"OptionValueToVariantOptionValue"}],"dbName":null},"ProductImage":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"productId","kind":"scalar","type":"String"},{"name":"product","kind":"object","type":"Product","relationName":"ProductToProductImage"},{"name":"optionValueId","kind":"scalar","type":"String"},{"name":"optionValue","kind":"object","type":"OptionValue","relationName":"OptionValueToProductImage"},{"name":"url","kind":"scalar","type":"String"},{"name":"urlName","kind":"scalar","type":"String"},{"name":"publicId","kind":"scalar","type":"String"},{"name":"type","kind":"scalar","type":"String"},{"name":"position","kind":"scalar","type":"Int"},{"name":"groupValue","kind":"scalar","type":"String"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Brand":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"logoUrl","kind":"scalar","type":"String"},{"name":"logoUrlPublicId","kind":"scalar","type":"String"},{"name":"logoUrlName","kind":"scalar","type":"String"},{"name":"logoUrlType","kind":"scalar","type":"String"},{"name":"products","kind":"object","type":"Product","relationName":"BrandToProduct"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Cart":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"CartToUser"},{"name":"items","kind":"object","type":"CartItem","relationName":"CartToCartItem"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"CartItem":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"cartId","kind":"scalar","type":"String"},{"name":"cart","kind":"object","type":"Cart","relationName":"CartToCartItem"},{"name":"variantId","kind":"scalar","type":"String"},{"name":"variant","kind":"object","type":"ProductVariant","relationName":"CartItemToProductVariant"},{"name":"quantity","kind":"scalar","type":"Int"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Order":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"orderNumber","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"OrderToUser"},{"name":"status","kind":"enum","type":"OrderStatus"},{"name":"subtotal","kind":"scalar","type":"Decimal"},{"name":"discountTotal","kind":"scalar","type":"Decimal"},{"name":"shippingFee","kind":"scalar","type":"Decimal"},{"name":"tax","kind":"scalar","type":"Decimal"},{"name":"grandTotal","kind":"scalar","type":"Decimal"},{"name":"shippingName","kind":"scalar","type":"String"},{"name":"shippingPhone","kind":"scalar","type":"String"},{"name":"shippingAddress","kind":"scalar","type":"String"},{"name":"shippingCity","kind":"scalar","type":"String"},{"name":"shippingPostalCode","kind":"scalar","type":"String"},{"name":"shippingCountry","kind":"scalar","type":"String"},{"name":"items","kind":"object","type":"OrderItem","relationName":"OrderToOrderItem"},{"name":"payments","kind":"object","type":"Payment","relationName":"OrderToPayment"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"OrderItem":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"orderId","kind":"scalar","type":"String"},{"name":"order","kind":"object","type":"Order","relationName":"OrderToOrderItem"},{"name":"variantId","kind":"scalar","type":"String"},{"name":"variant","kind":"object","type":"ProductVariant","relationName":"OrderItemToProductVariant"},{"name":"productName","kind":"scalar","type":"String"},{"name":"sku","kind":"scalar","type":"String"},{"name":"unitPrice","kind":"scalar","type":"Decimal"},{"name":"quantity","kind":"scalar","type":"Int"},{"name":"totalPrice","kind":"scalar","type":"Decimal"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Payment":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"orderId","kind":"scalar","type":"String"},{"name":"order","kind":"object","type":"Order","relationName":"OrderToPayment"},{"name":"method","kind":"enum","type":"PaymentMethod"},{"name":"provider","kind":"scalar","type":"String"},{"name":"transactionId","kind":"scalar","type":"String"},{"name":"amount","kind":"scalar","type":"Decimal"},{"name":"status","kind":"enum","type":"PaymentStatus"},{"name":"paidAt","kind":"scalar","type":"DateTime"},{"name":"isDeleted","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"Collection":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"imageUrl","kind":"scalar","type":"String"},{"name":"isActive","kind":"scalar","type":"Boolean"},{"name":"products","kind":"object","type":"ProductCollection","relationName":"CollectionToProductCollection"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":null},"ProductCollection":{"fields":[{"name":"productId","kind":"scalar","type":"String"},{"name":"collectionId","kind":"scalar","type":"String"},{"name":"product","kind":"object","type":"Product","relationName":"ProductToProductCollection"},{"name":"collection","kind":"object","type":"Collection","relationName":"CollectionToProductCollection"},{"name":"createdAt","kind":"scalar","type":"DateTime"}],"dbName":null}},"enums":{},"types":{}}');
config.parameterizationSchema = {
  strings: JSON.parse('["where","orderBy","cursor","user","sessions","accounts","address","cart","parent","children","products","_count","category","brand","variants","product","values","option","variant","optionValue","images","collection","collections","productOptions","cartItems","items","order","payments","orderItems","optionValues","orders","User.findUnique","User.findUniqueOrThrow","User.findFirst","User.findFirstOrThrow","User.findMany","data","User.createOne","User.createMany","User.createManyAndReturn","User.updateOne","User.updateMany","User.updateManyAndReturn","create","update","User.upsertOne","User.deleteOne","User.deleteMany","having","_min","_max","User.groupBy","User.aggregate","Session.findUnique","Session.findUniqueOrThrow","Session.findFirst","Session.findFirstOrThrow","Session.findMany","Session.createOne","Session.createMany","Session.createManyAndReturn","Session.updateOne","Session.updateMany","Session.updateManyAndReturn","Session.upsertOne","Session.deleteOne","Session.deleteMany","Session.groupBy","Session.aggregate","Account.findUnique","Account.findUniqueOrThrow","Account.findFirst","Account.findFirstOrThrow","Account.findMany","Account.createOne","Account.createMany","Account.createManyAndReturn","Account.updateOne","Account.updateMany","Account.updateManyAndReturn","Account.upsertOne","Account.deleteOne","Account.deleteMany","Account.groupBy","Account.aggregate","Verification.findUnique","Verification.findUniqueOrThrow","Verification.findFirst","Verification.findFirstOrThrow","Verification.findMany","Verification.createOne","Verification.createMany","Verification.createManyAndReturn","Verification.updateOne","Verification.updateMany","Verification.updateManyAndReturn","Verification.upsertOne","Verification.deleteOne","Verification.deleteMany","Verification.groupBy","Verification.aggregate","Address.findUnique","Address.findUniqueOrThrow","Address.findFirst","Address.findFirstOrThrow","Address.findMany","Address.createOne","Address.createMany","Address.createManyAndReturn","Address.updateOne","Address.updateMany","Address.updateManyAndReturn","Address.upsertOne","Address.deleteOne","Address.deleteMany","Address.groupBy","Address.aggregate","Category.findUnique","Category.findUniqueOrThrow","Category.findFirst","Category.findFirstOrThrow","Category.findMany","Category.createOne","Category.createMany","Category.createManyAndReturn","Category.updateOne","Category.updateMany","Category.updateManyAndReturn","Category.upsertOne","Category.deleteOne","Category.deleteMany","Category.groupBy","Category.aggregate","Product.findUnique","Product.findUniqueOrThrow","Product.findFirst","Product.findFirstOrThrow","Product.findMany","Product.createOne","Product.createMany","Product.createManyAndReturn","Product.updateOne","Product.updateMany","Product.updateManyAndReturn","Product.upsertOne","Product.deleteOne","Product.deleteMany","Product.groupBy","Product.aggregate","ProductVariant.findUnique","ProductVariant.findUniqueOrThrow","ProductVariant.findFirst","ProductVariant.findFirstOrThrow","ProductVariant.findMany","ProductVariant.createOne","ProductVariant.createMany","ProductVariant.createManyAndReturn","ProductVariant.updateOne","ProductVariant.updateMany","ProductVariant.updateManyAndReturn","ProductVariant.upsertOne","ProductVariant.deleteOne","ProductVariant.deleteMany","_avg","_sum","ProductVariant.groupBy","ProductVariant.aggregate","ProductOption.findUnique","ProductOption.findUniqueOrThrow","ProductOption.findFirst","ProductOption.findFirstOrThrow","ProductOption.findMany","ProductOption.createOne","ProductOption.createMany","ProductOption.createManyAndReturn","ProductOption.updateOne","ProductOption.updateMany","ProductOption.updateManyAndReturn","ProductOption.upsertOne","ProductOption.deleteOne","ProductOption.deleteMany","ProductOption.groupBy","ProductOption.aggregate","OptionValue.findUnique","OptionValue.findUniqueOrThrow","OptionValue.findFirst","OptionValue.findFirstOrThrow","OptionValue.findMany","OptionValue.createOne","OptionValue.createMany","OptionValue.createManyAndReturn","OptionValue.updateOne","OptionValue.updateMany","OptionValue.updateManyAndReturn","OptionValue.upsertOne","OptionValue.deleteOne","OptionValue.deleteMany","OptionValue.groupBy","OptionValue.aggregate","VariantOptionValue.findUnique","VariantOptionValue.findUniqueOrThrow","VariantOptionValue.findFirst","VariantOptionValue.findFirstOrThrow","VariantOptionValue.findMany","VariantOptionValue.createOne","VariantOptionValue.createMany","VariantOptionValue.createManyAndReturn","VariantOptionValue.updateOne","VariantOptionValue.updateMany","VariantOptionValue.updateManyAndReturn","VariantOptionValue.upsertOne","VariantOptionValue.deleteOne","VariantOptionValue.deleteMany","VariantOptionValue.groupBy","VariantOptionValue.aggregate","ProductImage.findUnique","ProductImage.findUniqueOrThrow","ProductImage.findFirst","ProductImage.findFirstOrThrow","ProductImage.findMany","ProductImage.createOne","ProductImage.createMany","ProductImage.createManyAndReturn","ProductImage.updateOne","ProductImage.updateMany","ProductImage.updateManyAndReturn","ProductImage.upsertOne","ProductImage.deleteOne","ProductImage.deleteMany","ProductImage.groupBy","ProductImage.aggregate","Brand.findUnique","Brand.findUniqueOrThrow","Brand.findFirst","Brand.findFirstOrThrow","Brand.findMany","Brand.createOne","Brand.createMany","Brand.createManyAndReturn","Brand.updateOne","Brand.updateMany","Brand.updateManyAndReturn","Brand.upsertOne","Brand.deleteOne","Brand.deleteMany","Brand.groupBy","Brand.aggregate","Cart.findUnique","Cart.findUniqueOrThrow","Cart.findFirst","Cart.findFirstOrThrow","Cart.findMany","Cart.createOne","Cart.createMany","Cart.createManyAndReturn","Cart.updateOne","Cart.updateMany","Cart.updateManyAndReturn","Cart.upsertOne","Cart.deleteOne","Cart.deleteMany","Cart.groupBy","Cart.aggregate","CartItem.findUnique","CartItem.findUniqueOrThrow","CartItem.findFirst","CartItem.findFirstOrThrow","CartItem.findMany","CartItem.createOne","CartItem.createMany","CartItem.createManyAndReturn","CartItem.updateOne","CartItem.updateMany","CartItem.updateManyAndReturn","CartItem.upsertOne","CartItem.deleteOne","CartItem.deleteMany","CartItem.groupBy","CartItem.aggregate","Order.findUnique","Order.findUniqueOrThrow","Order.findFirst","Order.findFirstOrThrow","Order.findMany","Order.createOne","Order.createMany","Order.createManyAndReturn","Order.updateOne","Order.updateMany","Order.updateManyAndReturn","Order.upsertOne","Order.deleteOne","Order.deleteMany","Order.groupBy","Order.aggregate","OrderItem.findUnique","OrderItem.findUniqueOrThrow","OrderItem.findFirst","OrderItem.findFirstOrThrow","OrderItem.findMany","OrderItem.createOne","OrderItem.createMany","OrderItem.createManyAndReturn","OrderItem.updateOne","OrderItem.updateMany","OrderItem.updateManyAndReturn","OrderItem.upsertOne","OrderItem.deleteOne","OrderItem.deleteMany","OrderItem.groupBy","OrderItem.aggregate","Payment.findUnique","Payment.findUniqueOrThrow","Payment.findFirst","Payment.findFirstOrThrow","Payment.findMany","Payment.createOne","Payment.createMany","Payment.createManyAndReturn","Payment.updateOne","Payment.updateMany","Payment.updateManyAndReturn","Payment.upsertOne","Payment.deleteOne","Payment.deleteMany","Payment.groupBy","Payment.aggregate","Collection.findUnique","Collection.findUniqueOrThrow","Collection.findFirst","Collection.findFirstOrThrow","Collection.findMany","Collection.createOne","Collection.createMany","Collection.createManyAndReturn","Collection.updateOne","Collection.updateMany","Collection.updateManyAndReturn","Collection.upsertOne","Collection.deleteOne","Collection.deleteMany","Collection.groupBy","Collection.aggregate","ProductCollection.findUnique","ProductCollection.findUniqueOrThrow","ProductCollection.findFirst","ProductCollection.findFirstOrThrow","ProductCollection.findMany","ProductCollection.createOne","ProductCollection.createMany","ProductCollection.createManyAndReturn","ProductCollection.updateOne","ProductCollection.updateMany","ProductCollection.updateManyAndReturn","ProductCollection.upsertOne","ProductCollection.deleteOne","ProductCollection.deleteMany","ProductCollection.groupBy","ProductCollection.aggregate","AND","OR","NOT","productId","collectionId","createdAt","equals","in","notIn","lt","lte","gt","gte","not","contains","startsWith","endsWith","id","name","slug","description","imageUrl","isActive","updatedAt","every","some","none","orderId","PaymentMethod","method","provider","transactionId","amount","PaymentStatus","status","paidAt","isDeleted","variantId","productName","sku","unitPrice","quantity","totalPrice","deletedAt","orderNumber","userId","OrderStatus","subtotal","discountTotal","shippingFee","tax","grandTotal","shippingName","shippingPhone","shippingAddress","shippingCity","shippingPostalCode","shippingCountry","cartId","logoUrl","logoUrlPublicId","logoUrlName","logoUrlType","optionValueId","url","urlName","publicId","type","position","groupValue","optionId","value","price","compareAtPrice","stockQuantity","attributes","string_contains","string_starts_with","string_ends_with","array_starts_with","array_ends_with","array_contains","categoryId","brandId","ProductStatus","imageAttribute","hasVariants","noVariants","parentId","fullName","phone","address1","address2","city","upozila","district","country","identifier","expiresAt","accountId","providerId","accessToken","refreshToken","idToken","accessTokenExpiresAt","refreshTokenExpiresAt","scope","password","token","ipAddress","userAgent","email","emailVerified","image","UserRole","role","UserStatus","needPasswordChange","productId_name","productId_collectionId","variantId_optionValueId","optionId_value","productId_sku","cartId_variantId","is","isNot","connectOrCreate","upsert","createMany","set","disconnect","delete","connect","updateMany","deleteMany","increment","decrement","multiply","divide"]'),
  graph: "4Am3AcACFAQAAPsEACAFAAD8BAAgBgAA_QQAIAcAAP4EACAeAAD_BAAg5wIAAPgEADDoAgAAXgAQ6QIAAPgEADDsAkAAvAQAIfgCAQAAAAH5AgEAuQQAIf4CQAC8BAAhiQMAAPoE3AMiiwMgALsEACGSA0AA1gQAIdYDAQAAAAHXAyAAuwQAIdgDAQC6BAAh2gMAAPkE2gMi3AMgALsEACEBAAAAAQAgDAMAANcEACDnAgAArgUAMOgCAAADABDpAgAArgUAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIZQDAQC5BAAhyQNAALwEACHTAwEAuQQAIdQDAQC6BAAh1QMBALoEACEDAwAAogYAINQDAAC4BQAg1QMAALgFACAMAwAA1wQAIOcCAACuBQAw6AIAAAMAEOkCAACuBQAw7AJAALwEACH4AgEAAAAB_gJAALwEACGUAwEAuQQAIckDQAC8BAAh0wMBAAAAAdQDAQC6BAAh1QMBALoEACEDAAAAAwAgAQAABAAwAgAABQAgEQMAANcEACDnAgAArQUAMOgCAAAHABDpAgAArQUAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIZQDAQC5BAAhygMBALkEACHLAwEAuQQAIcwDAQC6BAAhzQMBALoEACHOAwEAugQAIc8DQADWBAAh0ANAANYEACHRAwEAugQAIdIDAQC6BAAhCAMAAKIGACDMAwAAuAUAIM0DAAC4BQAgzgMAALgFACDPAwAAuAUAINADAAC4BQAg0QMAALgFACDSAwAAuAUAIBEDAADXBAAg5wIAAK0FADDoAgAABwAQ6QIAAK0FADDsAkAAvAQAIfgCAQAAAAH-AkAAvAQAIZQDAQC5BAAhygMBALkEACHLAwEAuQQAIcwDAQC6BAAhzQMBALoEACHOAwEAugQAIc8DQADWBAAh0ANAANYEACHRAwEAugQAIdIDAQC6BAAhAwAAAAcAIAEAAAgAMAIAAAkAIBEDAADXBAAg5wIAAOwEADDoAgAACwAQ6QIAAOwEADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGSA0AA1gQAIZQDAQC5BAAhwAMBALkEACHBAwEAuQQAIcIDAQC5BAAhwwMBALoEACHEAwEAuQQAIcUDAQC5BAAhxgMBALkEACHHAwEAuQQAIQEAAAALACALAwAA1wQAIBkAANgEACDnAgAA1QQAMOgCAAANABDpAgAA1QQAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACGUAwEAuQQAIQEAAAANACANBwAArAUAIBIAAIsFACDnAgAAqwUAMOgCAAAPABDpAgAAqwUAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIYsDIAC7BAAhjAMBALkEACGQAwIAigUAIZIDQADWBAAhoQMBALkEACEDBwAAzQgAIBIAANIIACCSAwAAuAUAIA4HAACsBQAgEgAAiwUAIOcCAACrBQAw6AIAAA8AEOkCAACrBQAw7AJAALwEACH4AgEAAAAB_gJAALwEACGLAyAAuwQAIYwDAQC5BAAhkAMCAIoFACGSA0AA1gQAIaEDAQC5BAAh4gMAAKoFACADAAAADwAgAQAAEAAwAgAAEQAgDggAAKgFACAJAACpBQAgCgAA2wQAIOcCAACnBQAw6AIAABMAEOkCAACnBQAw7AJAALwEACH4AgEAuQQAIfkCAQC5BAAh-gIBALkEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACG_AwEAugQAIQEAAAATACAFCAAA2ggAIAkAAN4IACAKAAC-BwAgkgMAALgFACC_AwAAuAUAIA4IAACoBQAgCQAAqQUAIAoAANsEACDnAgAApwUAMOgCAAATABDpAgAApwUAMOwCQAC8BAAh-AIBAAAAAfkCAQC5BAAh-gIBAAAAAf4CQAC8BAAhiwMgALsEACGSA0AA1gQAIb8DAQC6BAAhAwAAABMAIAEAABUAMAIAABYAIBcMAACjBQAgDQAApAUAIA4AAKUFACAUAACaBQAgFgAAvQQAIBcAAKYFACDnAgAAoQUAMOgCAAAYABDpAgAAoQUAMOwCQAC8BAAh-AIBALkEACH5AgEAuQQAIfoCAQC5BAAh-wIBALoEACH-AkAAvAQAIYkDAACiBbwDIosDIAC7BAAhkgNAANYEACG5AwEAuQQAIboDAQC6BAAhvAMBALoEACG9AyAAuwQAIb4DIAC7BAAhCgwAANoIACANAADbCAAgDgAA3AgAIBQAANkIACAWAADMBQAgFwAA3QgAIPsCAAC4BQAgkgMAALgFACC6AwAAuAUAILwDAAC4BQAgFwwAAKMFACANAACkBQAgDgAApQUAIBQAAJoFACAWAAC9BAAgFwAApgUAIOcCAAChBQAw6AIAABgAEOkCAAChBQAw7AJAALwEACH4AgEAAAAB-QIBALkEACH6AgEAAAAB-wIBALoEACH-AkAAvAQAIYkDAACiBbwDIosDIAC7BAAhkgNAANYEACG5AwEAuQQAIboDAQC6BAAhvAMBALoEACG9AyAAuwQAIb4DIAC7BAAhAwAAABgAIAEAABkAMAIAABoAIAEAAAATACABAAAAGAAgEAoAANsEACDnAgAA2gQAMOgCAAAeABDpAgAA2gQAMOwCQAC8BAAh-AIBALkEACH5AgEAuQQAIfoCAQC5BAAh-wIBALoEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACGiAwEAugQAIaMDAQC6BAAhpAMBALoEACGlAwEAugQAIQEAAAAeACADAAAAGAAgAQAAGQAwAgAAGgAgAQAAABgAIBMPAACOBQAgGAAA2AQAIBwAAIMFACAdAACZBQAg5wIAAJ4FADDoAgAAIgAQ6QIAAJ4FADDqAgEAuQQAIewCQAC8BAAh-AIBALkEACH-AkAAvAQAIYsDIAC7BAAhjgMBALkEACGSA0AA1gQAIasDAgCKBQAhrwMQAIIFACGwAxAAnwUAIbEDAgCKBQAhsgMAAKAFACAGDwAA0wgAIBgAAKMGACAcAADPCAAgHQAA2AgAIJIDAAC4BQAgsAMAALgFACAUDwAAjgUAIBgAANgEACAcAACDBQAgHQAAmQUAIOcCAACeBQAw6AIAACIAEOkCAACeBQAw6gIBALkEACHsAkAAvAQAIfgCAQAAAAH-AkAAvAQAIYsDIAC7BAAhjgMBALkEACGSA0AA1gQAIasDAgCKBQAhrwMQAIIFACGwAxAAnwUAIbEDAgCKBQAhsgMAAKAFACDhAwAAnQUAIAMAAAAiACABAAAjADACAAAkACASDwAAjgUAIBMAAJwFACDnAgAAmwUAMOgCAAAmABDpAgAAmwUAMOoCAQC5BAAh7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhiwMgALsEACGSA0AA1gQAIaYDAQC6BAAhpwMBALkEACGoAwEAuQQAIakDAQC5BAAhqgMBALkEACGrAwIAigUAIawDAQC6BAAhBQ8AANMIACATAADWCAAgkgMAALgFACCmAwAAuAUAIKwDAAC4BQAgEg8AAI4FACATAACcBQAg5wIAAJsFADDoAgAAJgAQ6QIAAJsFADDqAgEAuQQAIewCQAC8BAAh-AIBAAAAAf4CQAC8BAAhiwMgALsEACGSA0AA1gQAIaYDAQC6BAAhpwMBALkEACGoAwEAuQQAIakDAQC5BAAhqgMBALkEACGrAwIAigUAIawDAQC6BAAhAwAAACYAIAEAACcAMAIAACgAIAkOAACZBQAgEQAAmAUAIBQAAJoFACDnAgAAlwUAMOgCAAAqABDpAgAAlwUAMPgCAQC5BAAhrQMBALkEACGuAwEAuQQAIQEAAAAqACADDgAA2AgAIBEAANcIACAUAADZCAAgCg4AAJkFACARAACYBQAgFAAAmgUAIOcCAACXBQAw6AIAACoAEOkCAACXBQAw-AIBAAAAAa0DAQC5BAAhrgMBALkEACHgAwAAlgUAIAMAAAAqACABAAAsADACAAAtACABAAAAKgAgBxIAAIsFACATAACVBQAg5wIAAJQFADDoAgAAMAAQ6QIAAJQFADCMAwEAuQQAIaYDAQC5BAAhAhIAANIIACATAADWCAAgCBIAAIsFACATAACVBQAg5wIAAJQFADDoAgAAMAAQ6QIAAJQFADCMAwEAuQQAIaYDAQC5BAAh3wMAAJMFACADAAAAMAAgAQAAMQAwAgAAMgAgAwAAACYAIAEAACcAMAIAACgAIAEAAAAwACABAAAAJgAgCA8AAI4FACAVAACSBQAg5wIAAJEFADDoAgAANwAQ6QIAAJEFADDqAgEAuQQAIesCAQC5BAAh7AJAALwEACECDwAA0wgAIBUAANUIACAJDwAAjgUAIBUAAJIFACDnAgAAkQUAMOgCAAA3ABDpAgAAkQUAMOoCAQC5BAAh6wIBALkEACHsAkAAvAQAId4DAACQBQAgAwAAADcAIAEAADgAMAIAADkAIAMAAAA3ACABAAA4ADACAAA5ACABAAAANwAgCA8AAI4FACAQAACPBQAg5wIAAI0FADDoAgAAPQAQ6QIAAI0FADDqAgEAuQQAIfgCAQC5BAAh-QIBALkEACECDwAA0wgAIBAAANQIACAJDwAAjgUAIBAAAI8FACDnAgAAjQUAMOgCAAA9ABDpAgAAjQUAMOoCAQC5BAAh-AIBAAAAAfkCAQC5BAAh3QMAAIwFACADAAAAPQAgAQAAPgAwAgAAPwAgAQAAACIAIAEAAAAmACABAAAANwAgAQAAAD0AIAMAAAAPACABAAAQADACAAARACAREgAAiwUAIBoAAIgFACDnAgAAiQUAMOgCAABGABDpAgAAiQUAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIYIDAQC5BAAhiwMgALsEACGMAwEAuQQAIY0DAQC5BAAhjgMBALkEACGPAxAAggUAIZADAgCKBQAhkQMQAIIFACGSA0AA1gQAIQMSAADSCAAgGgAA0QgAIJIDAAC4BQAgERIAAIsFACAaAACIBQAg5wIAAIkFADDoAgAARgAQ6QIAAIkFADDsAkAAvAQAIfgCAQAAAAH-AkAAvAQAIYIDAQC5BAAhiwMgALsEACGMAwEAuQQAIY0DAQC5BAAhjgMBALkEACGPAxAAggUAIZADAgCKBQAhkQMQAIIFACGSA0AA1gQAIQMAAABGACABAABHADACAABIACADAAAARgAgAQAARwAwAgAASAAgDxoAAIgFACDnAgAAhQUAMOgCAABLABDpAgAAhQUAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIYIDAQC5BAAhhAMAAIYFhAMihQMBALoEACGGAwEAugQAIYcDEACCBQAhiQMAAIcFiQMiigNAANYEACGLAyAAuwQAIQQaAADRCAAghQMAALgFACCGAwAAuAUAIIoDAAC4BQAgDxoAAIgFACDnAgAAhQUAMOgCAABLABDpAgAAhQUAMOwCQAC8BAAh-AIBAAAAAf4CQAC8BAAhggMBALkEACGEAwAAhgWEAyKFAwEAugQAIYYDAQAAAAGHAxAAggUAIYkDAACHBYkDIooDQADWBAAhiwMgALsEACEDAAAASwAgAQAATAAwAgAATQAgAQAAAEYAIAEAAABLACADAAAAMAAgAQAAMQAwAgAAMgAgAQAAAA8AIAEAAABGACABAAAAMAAgAQAAAA8AIBkDAADXBAAgGQAAgwUAIBsAAIQFACDnAgAAgAUAMOgCAABWABDpAgAAgAUAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIYkDAACBBZYDIosDIAC7BAAhkgNAANYEACGTAwEAuQQAIZQDAQC5BAAhlgMQAIIFACGXAxAAggUAIZgDEACCBQAhmQMQAIIFACGaAxAAggUAIZsDAQC5BAAhnAMBALkEACGdAwEAuQQAIZ4DAQC5BAAhnwMBALoEACGgAwEAuQQAIQUDAACiBgAgGQAAzwgAIBsAANAIACCSAwAAuAUAIJ8DAAC4BQAgGQMAANcEACAZAACDBQAgGwAAhAUAIOcCAACABQAw6AIAAFYAEOkCAACABQAw7AJAALwEACH4AgEAAAAB_gJAALwEACGJAwAAgQWWAyKLAyAAuwQAIZIDQADWBAAhkwMBAAAAAZQDAQC5BAAhlgMQAIIFACGXAxAAggUAIZgDEACCBQAhmQMQAIIFACGaAxAAggUAIZsDAQC5BAAhnAMBALkEACGdAwEAuQQAIZ4DAQC5BAAhnwMBALoEACGgAwEAuQQAIQMAAABWACABAABXADACAABYACABAAAAAwAgAQAAAAcAIAEAAABWACABAAAAAQAgFAQAAPsEACAFAAD8BAAgBgAA_QQAIAcAAP4EACAeAAD_BAAg5wIAAPgEADDoAgAAXgAQ6QIAAPgEADDsAkAAvAQAIfgCAQC5BAAh-QIBALkEACH-AkAAvAQAIYkDAAD6BNwDIosDIAC7BAAhkgNAANYEACHWAwEAuQQAIdcDIAC7BAAh2AMBALoEACHaAwAA-QTaAyLcAyAAuwQAIQcEAADKCAAgBQAAywgAIAYAAMwIACAHAADNCAAgHgAAzggAIJIDAAC4BQAg2AMAALgFACADAAAAXgAgAQAAXwAwAgAAAQAgAwAAAF4AIAEAAF8AMAIAAAEAIAMAAABeACABAABfADACAAABACARBAAAxQgAIAUAAMYIACAGAADHCAAgBwAAyAgAIB4AAMkIACDsAkAAAAAB-AIBAAAAAfkCAQAAAAH-AkAAAAABiQMAAADcAwKLAyAAAAABkgNAAAAAAdYDAQAAAAHXAyAAAAAB2AMBAAAAAdoDAAAA2gMC3AMgAAAAAQEkAABjACAM7AJAAAAAAfgCAQAAAAH5AgEAAAAB_gJAAAAAAYkDAAAA3AMCiwMgAAAAAZIDQAAAAAHWAwEAAAAB1wMgAAAAAdgDAQAAAAHaAwAAANoDAtwDIAAAAAEBJAAAZQAwASQAAGUAMBEEAACSCAAgBQAAkwgAIAYAAJQIACAHAACVCAAgHgAAlggAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIf4CQACyBQAhiQMAAJEI3AMiiwMgAL0FACGSA0AA1QUAIdYDAQCzBQAh1wMgAL0FACHYAwEAvAUAIdoDAACQCNoDItwDIAC9BQAhAgAAAAEAICQAAGgAIAzsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH-AkAAsgUAIYkDAACRCNwDIosDIAC9BQAhkgNAANUFACHWAwEAswUAIdcDIAC9BQAh2AMBALwFACHaAwAAkAjaAyLcAyAAvQUAIQIAAABeACAkAABqACACAAAAXgAgJAAAagAgAwAAAAEAICsAAGMAICwAAGgAIAEAAAABACABAAAAXgAgBQsAAI0IACAxAACPCAAgMgAAjggAIJIDAAC4BQAg2AMAALgFACAP5wIAAPEEADDoAgAAcQAQ6QIAAPEEADDsAkAAqgQAIfgCAQCpBAAh-QIBAKkEACH-AkAAqgQAIYkDAADzBNwDIosDIACyBAAhkgNAAMIEACHWAwEAqQQAIdcDIACyBAAh2AMBALEEACHaAwAA8gTaAyLcAyAAsgQAIQMAAABeACABAABwADAwAABxACADAAAAXgAgAQAAXwAwAgAAAQAgAQAAAAUAIAEAAAAFACADAAAAAwAgAQAABAAwAgAABQAgAwAAAAMAIAEAAAQAMAIAAAUAIAMAAAADACABAAAEADACAAAFACAJAwAAjAgAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAZQDAQAAAAHJA0AAAAAB0wMBAAAAAdQDAQAAAAHVAwEAAAABASQAAHkAIAjsAkAAAAAB-AIBAAAAAf4CQAAAAAGUAwEAAAAByQNAAAAAAdMDAQAAAAHUAwEAAAAB1QMBAAAAAQEkAAB7ADABJAAAewAwCQMAAIsIACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGUAwEAswUAIckDQACyBQAh0wMBALMFACHUAwEAvAUAIdUDAQC8BQAhAgAAAAUAICQAAH4AIAjsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGUAwEAswUAIckDQACyBQAh0wMBALMFACHUAwEAvAUAIdUDAQC8BQAhAgAAAAMAICQAAIABACACAAAAAwAgJAAAgAEAIAMAAAAFACArAAB5ACAsAAB-ACABAAAABQAgAQAAAAMAIAULAACICAAgMQAAiggAIDIAAIkIACDUAwAAuAUAINUDAAC4BQAgC-cCAADwBAAw6AIAAIcBABDpAgAA8AQAMOwCQACqBAAh-AIBAKkEACH-AkAAqgQAIZQDAQCpBAAhyQNAAKoEACHTAwEAqQQAIdQDAQCxBAAh1QMBALEEACEDAAAAAwAgAQAAhgEAMDAAAIcBACADAAAAAwAgAQAABAAwAgAABQAgAQAAAAkAIAEAAAAJACADAAAABwAgAQAACAAwAgAACQAgAwAAAAcAIAEAAAgAMAIAAAkAIAMAAAAHACABAAAIADACAAAJACAOAwAAhwgAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAZQDAQAAAAHKAwEAAAABywMBAAAAAcwDAQAAAAHNAwEAAAABzgMBAAAAAc8DQAAAAAHQA0AAAAAB0QMBAAAAAdIDAQAAAAEBJAAAjwEAIA3sAkAAAAAB-AIBAAAAAf4CQAAAAAGUAwEAAAABygMBAAAAAcsDAQAAAAHMAwEAAAABzQMBAAAAAc4DAQAAAAHPA0AAAAAB0ANAAAAAAdEDAQAAAAHSAwEAAAABASQAAJEBADABJAAAkQEAMA4DAACGCAAg7AJAALIFACH4AgEAswUAIf4CQACyBQAhlAMBALMFACHKAwEAswUAIcsDAQCzBQAhzAMBALwFACHNAwEAvAUAIc4DAQC8BQAhzwNAANUFACHQA0AA1QUAIdEDAQC8BQAh0gMBALwFACECAAAACQAgJAAAlAEAIA3sAkAAsgUAIfgCAQCzBQAh_gJAALIFACGUAwEAswUAIcoDAQCzBQAhywMBALMFACHMAwEAvAUAIc0DAQC8BQAhzgMBALwFACHPA0AA1QUAIdADQADVBQAh0QMBALwFACHSAwEAvAUAIQIAAAAHACAkAACWAQAgAgAAAAcAICQAAJYBACADAAAACQAgKwAAjwEAICwAAJQBACABAAAACQAgAQAAAAcAIAoLAACDCAAgMQAAhQgAIDIAAIQIACDMAwAAuAUAIM0DAAC4BQAgzgMAALgFACDPAwAAuAUAINADAAC4BQAg0QMAALgFACDSAwAAuAUAIBDnAgAA7wQAMOgCAACdAQAQ6QIAAO8EADDsAkAAqgQAIfgCAQCpBAAh_gJAAKoEACGUAwEAqQQAIcoDAQCpBAAhywMBAKkEACHMAwEAsQQAIc0DAQCxBAAhzgMBALEEACHPA0AAwgQAIdADQADCBAAh0QMBALEEACHSAwEAsQQAIQMAAAAHACABAACcAQAwMAAAnQEAIAMAAAAHACABAAAIADACAAAJACAJ5wIAAO4EADDoAgAAowEAEOkCAADuBAAw7AJAALwEACH4AgEAAAAB_gJAALwEACGuAwEAuQQAIcgDAQC5BAAhyQNAALwEACEBAAAAoAEAIAEAAACgAQAgCecCAADuBAAw6AIAAKMBABDpAgAA7gQAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIa4DAQC5BAAhyAMBALkEACHJA0AAvAQAIQADAAAAowEAIAEAAKQBADACAACgAQAgAwAAAKMBACABAACkAQAwAgAAoAEAIAMAAACjAQAgAQAApAEAMAIAAKABACAG7AJAAAAAAfgCAQAAAAH-AkAAAAABrgMBAAAAAcgDAQAAAAHJA0AAAAABASQAAKgBACAG7AJAAAAAAfgCAQAAAAH-AkAAAAABrgMBAAAAAcgDAQAAAAHJA0AAAAABASQAAKoBADABJAAAqgEAMAbsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGuAwEAswUAIcgDAQCzBQAhyQNAALIFACECAAAAoAEAICQAAK0BACAG7AJAALIFACH4AgEAswUAIf4CQACyBQAhrgMBALMFACHIAwEAswUAIckDQACyBQAhAgAAAKMBACAkAACvAQAgAgAAAKMBACAkAACvAQAgAwAAAKABACArAACoAQAgLAAArQEAIAEAAACgAQAgAQAAAKMBACADCwAAgAgAIDEAAIIIACAyAACBCAAgCecCAADtBAAw6AIAALYBABDpAgAA7QQAMOwCQACqBAAh-AIBAKkEACH-AkAAqgQAIa4DAQCpBAAhyAMBAKkEACHJA0AAqgQAIQMAAACjAQAgAQAAtQEAMDAAALYBACADAAAAowEAIAEAAKQBADACAACgAQAgEQMAANcEACDnAgAA7AQAMOgCAAALABDpAgAA7AQAMOwCQAC8BAAh-AIBAAAAAf4CQAC8BAAhkgNAANYEACGUAwEAAAABwAMBALkEACHBAwEAuQQAIcIDAQC5BAAhwwMBALoEACHEAwEAuQQAIcUDAQC5BAAhxgMBALkEACHHAwEAuQQAIQEAAAC5AQAgAQAAALkBACADAwAAogYAIJIDAAC4BQAgwwMAALgFACADAAAACwAgAQAAvAEAMAIAALkBACADAAAACwAgAQAAvAEAMAIAALkBACADAAAACwAgAQAAvAEAMAIAALkBACAOAwAA_wcAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAZIDQAAAAAGUAwEAAAABwAMBAAAAAcEDAQAAAAHCAwEAAAABwwMBAAAAAcQDAQAAAAHFAwEAAAABxgMBAAAAAccDAQAAAAEBJAAAwAEAIA3sAkAAAAAB-AIBAAAAAf4CQAAAAAGSA0AAAAABlAMBAAAAAcADAQAAAAHBAwEAAAABwgMBAAAAAcMDAQAAAAHEAwEAAAABxQMBAAAAAcYDAQAAAAHHAwEAAAABASQAAMIBADABJAAAwgEAMA4DAAD-BwAg7AJAALIFACH4AgEAswUAIf4CQACyBQAhkgNAANUFACGUAwEAswUAIcADAQCzBQAhwQMBALMFACHCAwEAswUAIcMDAQC8BQAhxAMBALMFACHFAwEAswUAIcYDAQCzBQAhxwMBALMFACECAAAAuQEAICQAAMUBACAN7AJAALIFACH4AgEAswUAIf4CQACyBQAhkgNAANUFACGUAwEAswUAIcADAQCzBQAhwQMBALMFACHCAwEAswUAIcMDAQC8BQAhxAMBALMFACHFAwEAswUAIcYDAQCzBQAhxwMBALMFACECAAAACwAgJAAAxwEAIAIAAAALACAkAADHAQAgAwAAALkBACArAADAAQAgLAAAxQEAIAEAAAC5AQAgAQAAAAsAIAULAAD7BwAgMQAA_QcAIDIAAPwHACCSAwAAuAUAIMMDAAC4BQAgEOcCAADrBAAw6AIAAM4BABDpAgAA6wQAMOwCQACqBAAh-AIBAKkEACH-AkAAqgQAIZIDQADCBAAhlAMBAKkEACHAAwEAqQQAIcEDAQCpBAAhwgMBAKkEACHDAwEAsQQAIcQDAQCpBAAhxQMBAKkEACHGAwEAqQQAIccDAQCpBAAhAwAAAAsAIAEAAM0BADAwAADOAQAgAwAAAAsAIAEAALwBADACAAC5AQAgAQAAABYAIAEAAAAWACADAAAAEwAgAQAAFQAwAgAAFgAgAwAAABMAIAEAABUAMAIAABYAIAMAAAATACABAAAVADACAAAWACALCAAA-gcAIAkAAPgHACAKAAD5BwAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB-gIBAAAAAf4CQAAAAAGLAyAAAAABkgNAAAAAAb8DAQAAAAEBJAAA1gEAIAjsAkAAAAAB-AIBAAAAAfkCAQAAAAH6AgEAAAAB_gJAAAAAAYsDIAAAAAGSA0AAAAABvwMBAAAAAQEkAADYAQAwASQAANgBADABAAAAEwAgCwgAAOAHACAJAADhBwAgCgAA4gcAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhvwMBALwFACECAAAAFgAgJAAA3AEAIAjsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIf4CQACyBQAhiwMgAL0FACGSA0AA1QUAIb8DAQC8BQAhAgAAABMAICQAAN4BACACAAAAEwAgJAAA3gEAIAEAAAATACADAAAAFgAgKwAA1gEAICwAANwBACABAAAAFgAgAQAAABMAIAULAADdBwAgMQAA3wcAIDIAAN4HACCSAwAAuAUAIL8DAAC4BQAgC-cCAADqBAAw6AIAAOYBABDpAgAA6gQAMOwCQACqBAAh-AIBAKkEACH5AgEAqQQAIfoCAQCpBAAh_gJAAKoEACGLAyAAsgQAIZIDQADCBAAhvwMBALEEACEDAAAAEwAgAQAA5QEAMDAAAOYBACADAAAAEwAgAQAAFQAwAgAAFgAgAQAAABoAIAEAAAAaACADAAAAGAAgAQAAGQAwAgAAGgAgAwAAABgAIAEAABkAMAIAABoAIAMAAAAYACABAAAZADACAAAaACAUDAAAuAcAIA0AANwHACAOAAC5BwAgFAAAugcAIBYAALsHACAXAAC8BwAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB-gIBAAAAAfsCAQAAAAH-AkAAAAABiQMAAAC8AwKLAyAAAAABkgNAAAAAAbkDAQAAAAG6AwEAAAABvAMBAAAAAb0DIAAAAAG-AyAAAAABASQAAO4BACAO7AJAAAAAAfgCAQAAAAH5AgEAAAAB-gIBAAAAAfsCAQAAAAH-AkAAAAABiQMAAAC8AwKLAyAAAAABkgNAAAAAAbkDAQAAAAG6AwEAAAABvAMBAAAAAb0DIAAAAAG-AyAAAAABASQAAPABADABJAAA8AEAMAEAAAAeACAUDAAAtAYAIA0AANsHACAOAAC1BgAgFAAAtgYAIBYAALcGACAXAAC4BgAg7AJAALIFACH4AgEAswUAIfkCAQCzBQAh-gIBALMFACH7AgEAvAUAIf4CQACyBQAhiQMAALIGvAMiiwMgAL0FACGSA0AA1QUAIbkDAQCzBQAhugMBALwFACG8AwEAvAUAIb0DIAC9BQAhvgMgAL0FACECAAAAGgAgJAAA9AEAIA7sAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIfsCAQC8BQAh_gJAALIFACGJAwAAsga8AyKLAyAAvQUAIZIDQADVBQAhuQMBALMFACG6AwEAvAUAIbwDAQC8BQAhvQMgAL0FACG-AyAAvQUAIQIAAAAYACAkAAD2AQAgAgAAABgAICQAAPYBACABAAAAHgAgAwAAABoAICsAAO4BACAsAAD0AQAgAQAAABoAIAEAAAAYACAHCwAA2AcAIDEAANoHACAyAADZBwAg-wIAALgFACCSAwAAuAUAILoDAAC4BQAgvAMAALgFACAR5wIAAOYEADDoAgAA_gEAEOkCAADmBAAw7AJAAKoEACH4AgEAqQQAIfkCAQCpBAAh-gIBAKkEACH7AgEAsQQAIf4CQACqBAAhiQMAAOcEvAMiiwMgALIEACGSA0AAwgQAIbkDAQCpBAAhugMBALEEACG8AwEAsQQAIb0DIACyBAAhvgMgALIEACEDAAAAGAAgAQAA_QEAMDAAAP4BACADAAAAGAAgAQAAGQAwAgAAGgAgAQAAACQAIAEAAAAkACADAAAAIgAgAQAAIwAwAgAAJAAgAwAAACIAIAEAACMAMAIAACQAIAMAAAAiACABAAAjADACAAAkACAQDwAA1wcAIBgAALQHACAcAAC1BwAgHQAAtgcAIOoCAQAAAAHsAkAAAAAB-AIBAAAAAf4CQAAAAAGLAyAAAAABjgMBAAAAAZIDQAAAAAGrAwIAAAABrwMQAAAAAbADEAAAAAGxAwIAAAABsgOAAAAAAQEkAACGAgAgDOoCAQAAAAHsAkAAAAAB-AIBAAAAAf4CQAAAAAGLAyAAAAABjgMBAAAAAZIDQAAAAAGrAwIAAAABrwMQAAAAAbADEAAAAAGxAwIAAAABsgOAAAAAAQEkAACIAgAwASQAAIgCADAQDwAA1gcAIBgAAJMHACAcAACUBwAgHQAAlQcAIOoCAQCzBQAh7AJAALIFACH4AgEAswUAIf4CQACyBQAhiwMgAL0FACGOAwEAswUAIZIDQADVBQAhqwMCAN0FACGvAxAA0wUAIbADEACRBwAhsQMCAN0FACGyA4AAAAABAgAAACQAICQAAIsCACAM6gIBALMFACHsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIY4DAQCzBQAhkgNAANUFACGrAwIA3QUAIa8DEADTBQAhsAMQAJEHACGxAwIA3QUAIbIDgAAAAAECAAAAIgAgJAAAjQIAIAIAAAAiACAkAACNAgAgAwAAACQAICsAAIYCACAsAACLAgAgAQAAACQAIAEAAAAiACAHCwAA0QcAIDEAANQHACAyAADTBwAgowEAANIHACCkAQAA1QcAIJIDAAC4BQAgsAMAALgFACAP5wIAAOAEADDoAgAAlAIAEOkCAADgBAAw6gIBAKkEACHsAkAAqgQAIfgCAQCpBAAh_gJAAKoEACGLAyAAsgQAIY4DAQCpBAAhkgNAAMIEACGrAwIAzAQAIa8DEADABAAhsAMQAOEEACGxAwIAzAQAIbIDAADiBAAgAwAAACIAIAEAAJMCADAwAACUAgAgAwAAACIAIAEAACMAMAIAACQAIAEAAAA_ACABAAAAPwAgAwAAAD0AIAEAAD4AMAIAAD8AIAMAAAA9ACABAAA-ADACAAA_ACADAAAAPQAgAQAAPgAwAgAAPwAgBQ8AANAHACAQAADyBgAg6gIBAAAAAfgCAQAAAAH5AgEAAAABASQAAJwCACAD6gIBAAAAAfgCAQAAAAH5AgEAAAABASQAAJ4CADABJAAAngIAMAUPAADPBwAgEAAAxAYAIOoCAQCzBQAh-AIBALMFACH5AgEAswUAIQIAAAA_ACAkAAChAgAgA-oCAQCzBQAh-AIBALMFACH5AgEAswUAIQIAAAA9ACAkAACjAgAgAgAAAD0AICQAAKMCACADAAAAPwAgKwAAnAIAICwAAKECACABAAAAPwAgAQAAAD0AIAMLAADMBwAgMQAAzgcAIDIAAM0HACAG5wIAAN8EADDoAgAAqgIAEOkCAADfBAAw6gIBAKkEACH4AgEAqQQAIfkCAQCpBAAhAwAAAD0AIAEAAKkCADAwAACqAgAgAwAAAD0AIAEAAD4AMAIAAD8AIAEAAAAtACABAAAALQAgAwAAACoAIAEAACwAMAIAAC0AIAMAAAAqACABAAAsADACAAAtACADAAAAKgAgAQAALAAwAgAALQAgBg4AAO8GACARAADLBwAgFAAA8AYAIPgCAQAAAAGtAwEAAAABrgMBAAAAAQEkAACyAgAgA_gCAQAAAAGtAwEAAAABrgMBAAAAAQEkAAC0AgAwASQAALQCADAGDgAA0AYAIBEAAMoHACAUAADRBgAg-AIBALMFACGtAwEAswUAIa4DAQCzBQAhAgAAAC0AICQAALcCACAD-AIBALMFACGtAwEAswUAIa4DAQCzBQAhAgAAACoAICQAALkCACACAAAAKgAgJAAAuQIAIAMAAAAtACArAACyAgAgLAAAtwIAIAEAAAAtACABAAAAKgAgAwsAAMcHACAxAADJBwAgMgAAyAcAIAbnAgAA3gQAMOgCAADAAgAQ6QIAAN4EADD4AgEAqQQAIa0DAQCpBAAhrgMBAKkEACEDAAAAKgAgAQAAvwIAMDAAAMACACADAAAAKgAgAQAALAAwAgAALQAgAQAAADIAIAEAAAAyACADAAAAMAAgAQAAMQAwAgAAMgAgAwAAADAAIAEAADEAMAIAADIAIAMAAAAwACABAAAxADACAAAyACAEEgAA7QYAIBMAAKAHACCMAwEAAAABpgMBAAAAAQEkAADIAgAgAowDAQAAAAGmAwEAAAABASQAAMoCADABJAAAygIAMAQSAADrBgAgEwAAngcAIIwDAQCzBQAhpgMBALMFACECAAAAMgAgJAAAzQIAIAKMAwEAswUAIaYDAQCzBQAhAgAAADAAICQAAM8CACACAAAAMAAgJAAAzwIAIAMAAAAyACArAADIAgAgLAAAzQIAIAEAAAAyACABAAAAMAAgAwsAAMQHACAxAADGBwAgMgAAxQcAIAXnAgAA3QQAMOgCAADWAgAQ6QIAAN0EADCMAwEAqQQAIaYDAQCpBAAhAwAAADAAIAEAANUCADAwAADWAgAgAwAAADAAIAEAADEAMAIAADIAIAEAAAAoACABAAAAKAAgAwAAACYAIAEAACcAMAIAACgAIAMAAAAmACABAAAnADACAAAoACADAAAAJgAgAQAAJwAwAgAAKAAgDw8AAN8GACATAACGBwAg6gIBAAAAAewCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGSA0AAAAABpgMBAAAAAacDAQAAAAGoAwEAAAABqQMBAAAAAaoDAQAAAAGrAwIAAAABrAMBAAAAAQEkAADeAgAgDeoCAQAAAAHsAkAAAAAB-AIBAAAAAf4CQAAAAAGLAyAAAAABkgNAAAAAAaYDAQAAAAGnAwEAAAABqAMBAAAAAakDAQAAAAGqAwEAAAABqwMCAAAAAawDAQAAAAEBJAAA4AIAMAEkAADgAgAwAQAAACoAIA8PAADdBgAgEwAAhAcAIOoCAQCzBQAh7AJAALIFACH4AgEAswUAIf4CQACyBQAhiwMgAL0FACGSA0AA1QUAIaYDAQC8BQAhpwMBALMFACGoAwEAswUAIakDAQCzBQAhqgMBALMFACGrAwIA3QUAIawDAQC8BQAhAgAAACgAICQAAOQCACAN6gIBALMFACHsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhpgMBALwFACGnAwEAswUAIagDAQCzBQAhqQMBALMFACGqAwEAswUAIasDAgDdBQAhrAMBALwFACECAAAAJgAgJAAA5gIAIAIAAAAmACAkAADmAgAgAQAAACoAIAMAAAAoACArAADeAgAgLAAA5AIAIAEAAAAoACABAAAAJgAgCAsAAL8HACAxAADCBwAgMgAAwQcAIKMBAADABwAgpAEAAMMHACCSAwAAuAUAIKYDAAC4BQAgrAMAALgFACAQ5wIAANwEADDoAgAA7gIAEOkCAADcBAAw6gIBAKkEACHsAkAAqgQAIfgCAQCpBAAh_gJAAKoEACGLAyAAsgQAIZIDQADCBAAhpgMBALEEACGnAwEAqQQAIagDAQCpBAAhqQMBAKkEACGqAwEAqQQAIasDAgDMBAAhrAMBALEEACEDAAAAJgAgAQAA7QIAMDAAAO4CACADAAAAJgAgAQAAJwAwAgAAKAAgEAoAANsEACDnAgAA2gQAMOgCAAAeABDpAgAA2gQAMOwCQAC8BAAh-AIBAAAAAfkCAQC5BAAh-gIBAAAAAfsCAQC6BAAh_gJAALwEACGLAyAAuwQAIZIDQADWBAAhogMBALoEACGjAwEAugQAIaQDAQC6BAAhpQMBALoEACEBAAAA8QIAIAEAAADxAgAgBwoAAL4HACD7AgAAuAUAIJIDAAC4BQAgogMAALgFACCjAwAAuAUAIKQDAAC4BQAgpQMAALgFACADAAAAHgAgAQAA9AIAMAIAAPECACADAAAAHgAgAQAA9AIAMAIAAPECACADAAAAHgAgAQAA9AIAMAIAAPECACANCgAAvQcAIOwCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH7AgEAAAAB_gJAAAAAAYsDIAAAAAGSA0AAAAABogMBAAAAAaMDAQAAAAGkAwEAAAABpQMBAAAAAQEkAAD4AgAgDOwCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH7AgEAAAAB_gJAAAAAAYsDIAAAAAGSA0AAAAABogMBAAAAAaMDAQAAAAGkAwEAAAABpQMBAAAAAQEkAAD6AgAwASQAAPoCADANCgAApwYAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh-wIBALwFACH-AkAAsgUAIYsDIAC9BQAhkgNAANUFACGiAwEAvAUAIaMDAQC8BQAhpAMBALwFACGlAwEAvAUAIQIAAADxAgAgJAAA_QIAIAzsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIfsCAQC8BQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhogMBALwFACGjAwEAvAUAIaQDAQC8BQAhpQMBALwFACECAAAAHgAgJAAA_wIAIAIAAAAeACAkAAD_AgAgAwAAAPECACArAAD4AgAgLAAA_QIAIAEAAADxAgAgAQAAAB4AIAkLAACkBgAgMQAApgYAIDIAAKUGACD7AgAAuAUAIJIDAAC4BQAgogMAALgFACCjAwAAuAUAIKQDAAC4BQAgpQMAALgFACAP5wIAANkEADDoAgAAhgMAEOkCAADZBAAw7AJAAKoEACH4AgEAqQQAIfkCAQCpBAAh-gIBAKkEACH7AgEAsQQAIf4CQACqBAAhiwMgALIEACGSA0AAwgQAIaIDAQCxBAAhowMBALEEACGkAwEAsQQAIaUDAQCxBAAhAwAAAB4AIAEAAIUDADAwAACGAwAgAwAAAB4AIAEAAPQCADACAADxAgAgCwMAANcEACAZAADYBAAg5wIAANUEADDoAgAADQAQ6QIAANUEADDsAkAAvAQAIfgCAQAAAAH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACGUAwEAAAABAQAAAIkDACABAAAAiQMAIAMDAACiBgAgGQAAowYAIJIDAAC4BQAgAwAAAA0AIAEAAIwDADACAACJAwAgAwAAAA0AIAEAAIwDADACAACJAwAgAwAAAA0AIAEAAIwDADACAACJAwAgCAMAAKAGACAZAAChBgAg7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAZIDQAAAAAGUAwEAAAABASQAAJADACAG7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAZIDQAAAAAGUAwEAAAABASQAAJIDADABJAAAkgMAMAgDAACSBgAgGQAAkwYAIOwCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhkgNAANUFACGUAwEAswUAIQIAAACJAwAgJAAAlQMAIAbsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhlAMBALMFACECAAAADQAgJAAAlwMAIAIAAAANACAkAACXAwAgAwAAAIkDACArAACQAwAgLAAAlQMAIAEAAACJAwAgAQAAAA0AIAQLAACPBgAgMQAAkQYAIDIAAJAGACCSAwAAuAUAIAnnAgAA1AQAMOgCAACeAwAQ6QIAANQEADDsAkAAqgQAIfgCAQCpBAAh_gJAAKoEACGLAyAAsgQAIZIDQADCBAAhlAMBAKkEACEDAAAADQAgAQAAnQMAMDAAAJ4DACADAAAADQAgAQAAjAMAMAIAAIkDACABAAAAEQAgAQAAABEAIAMAAAAPACABAAAQADACAAARACADAAAADwAgAQAAEAAwAgAAEQAgAwAAAA8AIAEAABAAMAIAABEAIAoHAACNBgAgEgAAjgYAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGMAwEAAAABkAMCAAAAAZIDQAAAAAGhAwEAAAABASQAAKYDACAI7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAYwDAQAAAAGQAwIAAAABkgNAAAAAAaEDAQAAAAEBJAAAqAMAMAEkAACoAwAwCgcAAIsGACASAACMBgAg7AJAALIFACH4AgEAswUAIf4CQACyBQAhiwMgAL0FACGMAwEAswUAIZADAgDdBQAhkgNAANUFACGhAwEAswUAIQIAAAARACAkAACrAwAgCOwCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhjAMBALMFACGQAwIA3QUAIZIDQADVBQAhoQMBALMFACECAAAADwAgJAAArQMAIAIAAAAPACAkAACtAwAgAwAAABEAICsAAKYDACAsAACrAwAgAQAAABEAIAEAAAAPACAGCwAAhgYAIDEAAIkGACAyAACIBgAgowEAAIcGACCkAQAAigYAIJIDAAC4BQAgC-cCAADTBAAw6AIAALQDABDpAgAA0wQAMOwCQACqBAAh-AIBAKkEACH-AkAAqgQAIYsDIACyBAAhjAMBAKkEACGQAwIAzAQAIZIDQADCBAAhoQMBAKkEACEDAAAADwAgAQAAswMAMDAAALQDACADAAAADwAgAQAAEAAwAgAAEQAgAQAAAFgAIAEAAABYACADAAAAVgAgAQAAVwAwAgAAWAAgAwAAAFYAIAEAAFcAMAIAAFgAIAMAAABWACABAABXADACAABYACAWAwAAgwYAIBkAAIQGACAbAACFBgAg7AJAAAAAAfgCAQAAAAH-AkAAAAABiQMAAACWAwKLAyAAAAABkgNAAAAAAZMDAQAAAAGUAwEAAAABlgMQAAAAAZcDEAAAAAGYAxAAAAABmQMQAAAAAZoDEAAAAAGbAwEAAAABnAMBAAAAAZ0DAQAAAAGeAwEAAAABnwMBAAAAAaADAQAAAAEBJAAAvAMAIBPsAkAAAAAB-AIBAAAAAf4CQAAAAAGJAwAAAJYDAosDIAAAAAGSA0AAAAABkwMBAAAAAZQDAQAAAAGWAxAAAAABlwMQAAAAAZgDEAAAAAGZAxAAAAABmgMQAAAAAZsDAQAAAAGcAwEAAAABnQMBAAAAAZ4DAQAAAAGfAwEAAAABoAMBAAAAAQEkAAC-AwAwASQAAL4DADAWAwAA6AUAIBkAAOkFACAbAADqBQAg7AJAALIFACH4AgEAswUAIf4CQACyBQAhiQMAAOcFlgMiiwMgAL0FACGSA0AA1QUAIZMDAQCzBQAhlAMBALMFACGWAxAA0wUAIZcDEADTBQAhmAMQANMFACGZAxAA0wUAIZoDEADTBQAhmwMBALMFACGcAwEAswUAIZ0DAQCzBQAhngMBALMFACGfAwEAvAUAIaADAQCzBQAhAgAAAFgAICQAAMEDACAT7AJAALIFACH4AgEAswUAIf4CQACyBQAhiQMAAOcFlgMiiwMgAL0FACGSA0AA1QUAIZMDAQCzBQAhlAMBALMFACGWAxAA0wUAIZcDEADTBQAhmAMQANMFACGZAxAA0wUAIZoDEADTBQAhmwMBALMFACGcAwEAswUAIZ0DAQCzBQAhngMBALMFACGfAwEAvAUAIaADAQCzBQAhAgAAAFYAICQAAMMDACACAAAAVgAgJAAAwwMAIAMAAABYACArAAC8AwAgLAAAwQMAIAEAAABYACABAAAAVgAgBwsAAOIFACAxAADlBQAgMgAA5AUAIKMBAADjBQAgpAEAAOYFACCSAwAAuAUAIJ8DAAC4BQAgFucCAADPBAAw6AIAAMoDABDpAgAAzwQAMOwCQACqBAAh-AIBAKkEACH-AkAAqgQAIYkDAADQBJYDIosDIACyBAAhkgNAAMIEACGTAwEAqQQAIZQDAQCpBAAhlgMQAMAEACGXAxAAwAQAIZgDEADABAAhmQMQAMAEACGaAxAAwAQAIZsDAQCpBAAhnAMBAKkEACGdAwEAqQQAIZ4DAQCpBAAhnwMBALEEACGgAwEAqQQAIQMAAABWACABAADJAwAwMAAAygMAIAMAAABWACABAABXADACAABYACABAAAASAAgAQAAAEgAIAMAAABGACABAABHADACAABIACADAAAARgAgAQAARwAwAgAASAAgAwAAAEYAIAEAAEcAMAIAAEgAIA4SAADhBQAgGgAA4AUAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAYIDAQAAAAGLAyAAAAABjAMBAAAAAY0DAQAAAAGOAwEAAAABjwMQAAAAAZADAgAAAAGRAxAAAAABkgNAAAAAAQEkAADSAwAgDOwCQAAAAAH4AgEAAAAB_gJAAAAAAYIDAQAAAAGLAyAAAAABjAMBAAAAAY0DAQAAAAGOAwEAAAABjwMQAAAAAZADAgAAAAGRAxAAAAABkgNAAAAAAQEkAADUAwAwASQAANQDADAOEgAA3wUAIBoAAN4FACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGCAwEAswUAIYsDIAC9BQAhjAMBALMFACGNAwEAswUAIY4DAQCzBQAhjwMQANMFACGQAwIA3QUAIZEDEADTBQAhkgNAANUFACECAAAASAAgJAAA1wMAIAzsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGCAwEAswUAIYsDIAC9BQAhjAMBALMFACGNAwEAswUAIY4DAQCzBQAhjwMQANMFACGQAwIA3QUAIZEDEADTBQAhkgNAANUFACECAAAARgAgJAAA2QMAIAIAAABGACAkAADZAwAgAwAAAEgAICsAANIDACAsAADXAwAgAQAAAEgAIAEAAABGACAGCwAA2AUAIDEAANsFACAyAADaBQAgowEAANkFACCkAQAA3AUAIJIDAAC4BQAgD-cCAADLBAAw6AIAAOADABDpAgAAywQAMOwCQACqBAAh-AIBAKkEACH-AkAAqgQAIYIDAQCpBAAhiwMgALIEACGMAwEAqQQAIY0DAQCpBAAhjgMBAKkEACGPAxAAwAQAIZADAgDMBAAhkQMQAMAEACGSA0AAwgQAIQMAAABGACABAADfAwAwMAAA4AMAIAMAAABGACABAABHADACAABIACABAAAATQAgAQAAAE0AIAMAAABLACABAABMADACAABNACADAAAASwAgAQAATAAwAgAATQAgAwAAAEsAIAEAAEwAMAIAAE0AIAwaAADXBQAg7AJAAAAAAfgCAQAAAAH-AkAAAAABggMBAAAAAYQDAAAAhAMChQMBAAAAAYYDAQAAAAGHAxAAAAABiQMAAACJAwKKA0AAAAABiwMgAAAAAQEkAADoAwAgC-wCQAAAAAH4AgEAAAAB_gJAAAAAAYIDAQAAAAGEAwAAAIQDAoUDAQAAAAGGAwEAAAABhwMQAAAAAYkDAAAAiQMCigNAAAAAAYsDIAAAAAEBJAAA6gMAMAEkAADqAwAwDBoAANYFACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGCAwEAswUAIYQDAADSBYQDIoUDAQC8BQAhhgMBALwFACGHAxAA0wUAIYkDAADUBYkDIooDQADVBQAhiwMgAL0FACECAAAATQAgJAAA7QMAIAvsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGCAwEAswUAIYQDAADSBYQDIoUDAQC8BQAhhgMBALwFACGHAxAA0wUAIYkDAADUBYkDIooDQADVBQAhiwMgAL0FACECAAAASwAgJAAA7wMAIAIAAABLACAkAADvAwAgAwAAAE0AICsAAOgDACAsAADtAwAgAQAAAE0AIAEAAABLACAICwAAzQUAIDEAANAFACAyAADPBQAgowEAAM4FACCkAQAA0QUAIIUDAAC4BQAghgMAALgFACCKAwAAuAUAIA7nAgAAvgQAMOgCAAD2AwAQ6QIAAL4EADDsAkAAqgQAIfgCAQCpBAAh_gJAAKoEACGCAwEAqQQAIYQDAAC_BIQDIoUDAQCxBAAhhgMBALEEACGHAxAAwAQAIYkDAADBBIkDIooDQADCBAAhiwMgALIEACEDAAAASwAgAQAA9QMAMDAAAPYDACADAAAASwAgAQAATAAwAgAATQAgDAoAAL0EACDnAgAAuAQAMOgCAAD8AwAQ6QIAALgEADDsAkAAvAQAIfgCAQAAAAH5AgEAuQQAIfoCAQAAAAH7AgEAugQAIfwCAQC6BAAh_QIgALsEACH-AkAAvAQAIQEAAAD5AwAgAQAAAPkDACAMCgAAvQQAIOcCAAC4BAAw6AIAAPwDABDpAgAAuAQAMOwCQAC8BAAh-AIBALkEACH5AgEAuQQAIfoCAQC5BAAh-wIBALoEACH8AgEAugQAIf0CIAC7BAAh_gJAALwEACEDCgAAzAUAIPsCAAC4BQAg_AIAALgFACADAAAA_AMAIAEAAP0DADACAAD5AwAgAwAAAPwDACABAAD9AwAwAgAA-QMAIAMAAAD8AwAgAQAA_QMAMAIAAPkDACAJCgAAywUAIOwCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH7AgEAAAAB_AIBAAAAAf0CIAAAAAH-AkAAAAABASQAAIEEACAI7AJAAAAAAfgCAQAAAAH5AgEAAAAB-gIBAAAAAfsCAQAAAAH8AgEAAAAB_QIgAAAAAf4CQAAAAAEBJAAAgwQAMAEkAACDBAAwCQoAAL4FACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIfsCAQC8BQAh_AIBALwFACH9AiAAvQUAIf4CQACyBQAhAgAAAPkDACAkAACGBAAgCOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh-wIBALwFACH8AgEAvAUAIf0CIAC9BQAh_gJAALIFACECAAAA_AMAICQAAIgEACACAAAA_AMAICQAAIgEACADAAAA-QMAICsAAIEEACAsAACGBAAgAQAAAPkDACABAAAA_AMAIAULAAC5BQAgMQAAuwUAIDIAALoFACD7AgAAuAUAIPwCAAC4BQAgC-cCAACwBAAw6AIAAI8EABDpAgAAsAQAMOwCQACqBAAh-AIBAKkEACH5AgEAqQQAIfoCAQCpBAAh-wIBALEEACH8AgEAsQQAIf0CIACyBAAh_gJAAKoEACEDAAAA_AMAIAEAAI4EADAwAACPBAAgAwAAAPwDACABAAD9AwAwAgAA-QMAIAEAAAA5ACABAAAAOQAgAwAAADcAIAEAADgAMAIAADkAIAMAAAA3ACABAAA4ADACAAA5ACADAAAANwAgAQAAOAAwAgAAOQAgBQ8AALYFACAVAAC3BQAg6gIBAAAAAesCAQAAAAHsAkAAAAABASQAAJcEACAD6gIBAAAAAesCAQAAAAHsAkAAAAABASQAAJkEADABJAAAmQQAMAUPAAC0BQAgFQAAtQUAIOoCAQCzBQAh6wIBALMFACHsAkAAsgUAIQIAAAA5ACAkAACcBAAgA-oCAQCzBQAh6wIBALMFACHsAkAAsgUAIQIAAAA3ACAkAACeBAAgAgAAADcAICQAAJ4EACADAAAAOQAgKwAAlwQAICwAAJwEACABAAAAOQAgAQAAADcAIAMLAACvBQAgMQAAsQUAIDIAALAFACAG5wIAAKgEADDoAgAApQQAEOkCAACoBAAw6gIBAKkEACHrAgEAqQQAIewCQACqBAAhAwAAADcAIAEAAKQEADAwAAClBAAgAwAAADcAIAEAADgAMAIAADkAIAbnAgAAqAQAMOgCAAClBAAQ6QIAAKgEADDqAgEAqQQAIesCAQCpBAAh7AJAAKoEACEOCwAArAQAIDEAAK8EACAyAACvBAAg7QIBAAAAAe4CAQAAAATvAgEAAAAE8AIBAAAAAfECAQAAAAHyAgEAAAAB8wIBAAAAAfQCAQCuBAAh9QIBAAAAAfYCAQAAAAH3AgEAAAABCwsAAKwEACAxAACtBAAgMgAArQQAIO0CQAAAAAHuAkAAAAAE7wJAAAAABPACQAAAAAHxAkAAAAAB8gJAAAAAAfMCQAAAAAH0AkAAqwQAIQsLAACsBAAgMQAArQQAIDIAAK0EACDtAkAAAAAB7gJAAAAABO8CQAAAAATwAkAAAAAB8QJAAAAAAfICQAAAAAHzAkAAAAAB9AJAAKsEACEI7QICAAAAAe4CAgAAAATvAgIAAAAE8AICAAAAAfECAgAAAAHyAgIAAAAB8wICAAAAAfQCAgCsBAAhCO0CQAAAAAHuAkAAAAAE7wJAAAAABPACQAAAAAHxAkAAAAAB8gJAAAAAAfMCQAAAAAH0AkAArQQAIQ4LAACsBAAgMQAArwQAIDIAAK8EACDtAgEAAAAB7gIBAAAABO8CAQAAAATwAgEAAAAB8QIBAAAAAfICAQAAAAHzAgEAAAAB9AIBAK4EACH1AgEAAAAB9gIBAAAAAfcCAQAAAAEL7QIBAAAAAe4CAQAAAATvAgEAAAAE8AIBAAAAAfECAQAAAAHyAgEAAAAB8wIBAAAAAfQCAQCvBAAh9QIBAAAAAfYCAQAAAAH3AgEAAAABC-cCAACwBAAw6AIAAI8EABDpAgAAsAQAMOwCQACqBAAh-AIBAKkEACH5AgEAqQQAIfoCAQCpBAAh-wIBALEEACH8AgEAsQQAIf0CIACyBAAh_gJAAKoEACEOCwAAtgQAIDEAALcEACAyAAC3BAAg7QIBAAAAAe4CAQAAAAXvAgEAAAAF8AIBAAAAAfECAQAAAAHyAgEAAAAB8wIBAAAAAfQCAQC1BAAh9QIBAAAAAfYCAQAAAAH3AgEAAAABBQsAAKwEACAxAAC0BAAgMgAAtAQAIO0CIAAAAAH0AiAAswQAIQULAACsBAAgMQAAtAQAIDIAALQEACDtAiAAAAAB9AIgALMEACEC7QIgAAAAAfQCIAC0BAAhDgsAALYEACAxAAC3BAAgMgAAtwQAIO0CAQAAAAHuAgEAAAAF7wIBAAAABfACAQAAAAHxAgEAAAAB8gIBAAAAAfMCAQAAAAH0AgEAtQQAIfUCAQAAAAH2AgEAAAAB9wIBAAAAAQjtAgIAAAAB7gICAAAABe8CAgAAAAXwAgIAAAAB8QICAAAAAfICAgAAAAHzAgIAAAAB9AICALYEACEL7QIBAAAAAe4CAQAAAAXvAgEAAAAF8AIBAAAAAfECAQAAAAHyAgEAAAAB8wIBAAAAAfQCAQC3BAAh9QIBAAAAAfYCAQAAAAH3AgEAAAABDAoAAL0EACDnAgAAuAQAMOgCAAD8AwAQ6QIAALgEADDsAkAAvAQAIfgCAQC5BAAh-QIBALkEACH6AgEAuQQAIfsCAQC6BAAh_AIBALoEACH9AiAAuwQAIf4CQAC8BAAhC-0CAQAAAAHuAgEAAAAE7wIBAAAABPACAQAAAAHxAgEAAAAB8gIBAAAAAfMCAQAAAAH0AgEArwQAIfUCAQAAAAH2AgEAAAAB9wIBAAAAAQvtAgEAAAAB7gIBAAAABe8CAQAAAAXwAgEAAAAB8QIBAAAAAfICAQAAAAHzAgEAAAAB9AIBALcEACH1AgEAAAAB9gIBAAAAAfcCAQAAAAEC7QIgAAAAAfQCIAC0BAAhCO0CQAAAAAHuAkAAAAAE7wJAAAAABPACQAAAAAHxAkAAAAAB8gJAAAAAAfMCQAAAAAH0AkAArQQAIQP_AgAANwAggAMAADcAIIEDAAA3ACAO5wIAAL4EADDoAgAA9gMAEOkCAAC-BAAw7AJAAKoEACH4AgEAqQQAIf4CQACqBAAhggMBAKkEACGEAwAAvwSEAyKFAwEAsQQAIYYDAQCxBAAhhwMQAMAEACGJAwAAwQSJAyKKA0AAwgQAIYsDIACyBAAhBwsAAKwEACAxAADKBAAgMgAAygQAIO0CAAAAhAMC7gIAAACEAwjvAgAAAIQDCPQCAADJBIQDIg0LAACsBAAgMQAAyAQAIDIAAMgEACCjAQAAyAQAIKQBAADIBAAg7QIQAAAAAe4CEAAAAATvAhAAAAAE8AIQAAAAAfECEAAAAAHyAhAAAAAB8wIQAAAAAfQCEADHBAAhBwsAAKwEACAxAADGBAAgMgAAxgQAIO0CAAAAiQMC7gIAAACJAwjvAgAAAIkDCPQCAADFBIkDIgsLAAC2BAAgMQAAxAQAIDIAAMQEACDtAkAAAAAB7gJAAAAABe8CQAAAAAXwAkAAAAAB8QJAAAAAAfICQAAAAAHzAkAAAAAB9AJAAMMEACELCwAAtgQAIDEAAMQEACAyAADEBAAg7QJAAAAAAe4CQAAAAAXvAkAAAAAF8AJAAAAAAfECQAAAAAHyAkAAAAAB8wJAAAAAAfQCQADDBAAhCO0CQAAAAAHuAkAAAAAF7wJAAAAABfACQAAAAAHxAkAAAAAB8gJAAAAAAfMCQAAAAAH0AkAAxAQAIQcLAACsBAAgMQAAxgQAIDIAAMYEACDtAgAAAIkDAu4CAAAAiQMI7wIAAACJAwj0AgAAxQSJAyIE7QIAAACJAwLuAgAAAIkDCO8CAAAAiQMI9AIAAMYEiQMiDQsAAKwEACAxAADIBAAgMgAAyAQAIKMBAADIBAAgpAEAAMgEACDtAhAAAAAB7gIQAAAABO8CEAAAAATwAhAAAAAB8QIQAAAAAfICEAAAAAHzAhAAAAAB9AIQAMcEACEI7QIQAAAAAe4CEAAAAATvAhAAAAAE8AIQAAAAAfECEAAAAAHyAhAAAAAB8wIQAAAAAfQCEADIBAAhBwsAAKwEACAxAADKBAAgMgAAygQAIO0CAAAAhAMC7gIAAACEAwjvAgAAAIQDCPQCAADJBIQDIgTtAgAAAIQDAu4CAAAAhAMI7wIAAACEAwj0AgAAygSEAyIP5wIAAMsEADDoAgAA4AMAEOkCAADLBAAw7AJAAKoEACH4AgEAqQQAIf4CQACqBAAhggMBAKkEACGLAyAAsgQAIYwDAQCpBAAhjQMBAKkEACGOAwEAqQQAIY8DEADABAAhkAMCAMwEACGRAxAAwAQAIZIDQADCBAAhDQsAAKwEACAxAACsBAAgMgAArAQAIKMBAADOBAAgpAEAAKwEACDtAgIAAAAB7gICAAAABO8CAgAAAATwAgIAAAAB8QICAAAAAfICAgAAAAHzAgIAAAAB9AICAM0EACENCwAArAQAIDEAAKwEACAyAACsBAAgowEAAM4EACCkAQAArAQAIO0CAgAAAAHuAgIAAAAE7wICAAAABPACAgAAAAHxAgIAAAAB8gICAAAAAfMCAgAAAAH0AgIAzQQAIQjtAggAAAAB7gIIAAAABO8CCAAAAATwAggAAAAB8QIIAAAAAfICCAAAAAHzAggAAAAB9AIIAM4EACEW5wIAAM8EADDoAgAAygMAEOkCAADPBAAw7AJAAKoEACH4AgEAqQQAIf4CQACqBAAhiQMAANAElgMiiwMgALIEACGSA0AAwgQAIZMDAQCpBAAhlAMBAKkEACGWAxAAwAQAIZcDEADABAAhmAMQAMAEACGZAxAAwAQAIZoDEADABAAhmwMBAKkEACGcAwEAqQQAIZ0DAQCpBAAhngMBAKkEACGfAwEAsQQAIaADAQCpBAAhBwsAAKwEACAxAADSBAAgMgAA0gQAIO0CAAAAlgMC7gIAAACWAwjvAgAAAJYDCPQCAADRBJYDIgcLAACsBAAgMQAA0gQAIDIAANIEACDtAgAAAJYDAu4CAAAAlgMI7wIAAACWAwj0AgAA0QSWAyIE7QIAAACWAwLuAgAAAJYDCO8CAAAAlgMI9AIAANIElgMiC-cCAADTBAAw6AIAALQDABDpAgAA0wQAMOwCQACqBAAh-AIBAKkEACH-AkAAqgQAIYsDIACyBAAhjAMBAKkEACGQAwIAzAQAIZIDQADCBAAhoQMBAKkEACEJ5wIAANQEADDoAgAAngMAEOkCAADUBAAw7AJAAKoEACH4AgEAqQQAIf4CQACqBAAhiwMgALIEACGSA0AAwgQAIZQDAQCpBAAhCwMAANcEACAZAADYBAAg5wIAANUEADDoAgAADQAQ6QIAANUEADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGLAyAAuwQAIZIDQADWBAAhlAMBALkEACEI7QJAAAAAAe4CQAAAAAXvAkAAAAAF8AJAAAAAAfECQAAAAAHyAkAAAAAB8wJAAAAAAfQCQADEBAAhFgQAAPsEACAFAAD8BAAgBgAA_QQAIAcAAP4EACAeAAD_BAAg5wIAAPgEADDoAgAAXgAQ6QIAAPgEADDsAkAAvAQAIfgCAQC5BAAh-QIBALkEACH-AkAAvAQAIYkDAAD6BNwDIosDIAC7BAAhkgNAANYEACHWAwEAuQQAIdcDIAC7BAAh2AMBALoEACHaAwAA-QTaAyLcAyAAuwQAIeMDAABeACDkAwAAXgAgA_8CAAAPACCAAwAADwAggQMAAA8AIA_nAgAA2QQAMOgCAACGAwAQ6QIAANkEADDsAkAAqgQAIfgCAQCpBAAh-QIBAKkEACH6AgEAqQQAIfsCAQCxBAAh_gJAAKoEACGLAyAAsgQAIZIDQADCBAAhogMBALEEACGjAwEAsQQAIaQDAQCxBAAhpQMBALEEACEQCgAA2wQAIOcCAADaBAAw6AIAAB4AEOkCAADaBAAw7AJAALwEACH4AgEAuQQAIfkCAQC5BAAh-gIBALkEACH7AgEAugQAIf4CQAC8BAAhiwMgALsEACGSA0AA1gQAIaIDAQC6BAAhowMBALoEACGkAwEAugQAIaUDAQC6BAAhA_8CAAAYACCAAwAAGAAggQMAABgAIBDnAgAA3AQAMOgCAADuAgAQ6QIAANwEADDqAgEAqQQAIewCQACqBAAh-AIBAKkEACH-AkAAqgQAIYsDIACyBAAhkgNAAMIEACGmAwEAsQQAIacDAQCpBAAhqAMBAKkEACGpAwEAqQQAIaoDAQCpBAAhqwMCAMwEACGsAwEAsQQAIQXnAgAA3QQAMOgCAADWAgAQ6QIAAN0EADCMAwEAqQQAIaYDAQCpBAAhBucCAADeBAAw6AIAAMACABDpAgAA3gQAMPgCAQCpBAAhrQMBAKkEACGuAwEAqQQAIQbnAgAA3wQAMOgCAACqAgAQ6QIAAN8EADDqAgEAqQQAIfgCAQCpBAAh-QIBAKkEACEP5wIAAOAEADDoAgAAlAIAEOkCAADgBAAw6gIBAKkEACHsAkAAqgQAIfgCAQCpBAAh_gJAAKoEACGLAyAAsgQAIY4DAQCpBAAhkgNAAMIEACGrAwIAzAQAIa8DEADABAAhsAMQAOEEACGxAwIAzAQAIbIDAADiBAAgDQsAALYEACAxAADlBAAgMgAA5QQAIKMBAADlBAAgpAEAAOUEACDtAhAAAAAB7gIQAAAABe8CEAAAAAXwAhAAAAAB8QIQAAAAAfICEAAAAAHzAhAAAAAB9AIQAOQEACEPCwAArAQAIDEAAOMEACAyAADjBAAg7QKAAAAAAfACgAAAAAHxAoAAAAAB8gKAAAAAAfMCgAAAAAH0AoAAAAABswMBAAAAAbQDAQAAAAG1AwEAAAABtgOAAAAAAbcDgAAAAAG4A4AAAAABDO0CgAAAAAHwAoAAAAAB8QKAAAAAAfICgAAAAAHzAoAAAAAB9AKAAAAAAbMDAQAAAAG0AwEAAAABtQMBAAAAAbYDgAAAAAG3A4AAAAABuAOAAAAAAQ0LAAC2BAAgMQAA5QQAIDIAAOUEACCjAQAA5QQAIKQBAADlBAAg7QIQAAAAAe4CEAAAAAXvAhAAAAAF8AIQAAAAAfECEAAAAAHyAhAAAAAB8wIQAAAAAfQCEADkBAAhCO0CEAAAAAHuAhAAAAAF7wIQAAAABfACEAAAAAHxAhAAAAAB8gIQAAAAAfMCEAAAAAH0AhAA5QQAIRHnAgAA5gQAMOgCAAD-AQAQ6QIAAOYEADDsAkAAqgQAIfgCAQCpBAAh-QIBAKkEACH6AgEAqQQAIfsCAQCxBAAh_gJAAKoEACGJAwAA5wS8AyKLAyAAsgQAIZIDQADCBAAhuQMBAKkEACG6AwEAsQQAIbwDAQCxBAAhvQMgALIEACG-AyAAsgQAIQcLAACsBAAgMQAA6QQAIDIAAOkEACDtAgAAALwDAu4CAAAAvAMI7wIAAAC8Awj0AgAA6AS8AyIHCwAArAQAIDEAAOkEACAyAADpBAAg7QIAAAC8AwLuAgAAALwDCO8CAAAAvAMI9AIAAOgEvAMiBO0CAAAAvAMC7gIAAAC8AwjvAgAAALwDCPQCAADpBLwDIgvnAgAA6gQAMOgCAADmAQAQ6QIAAOoEADDsAkAAqgQAIfgCAQCpBAAh-QIBAKkEACH6AgEAqQQAIf4CQACqBAAhiwMgALIEACGSA0AAwgQAIb8DAQCxBAAhEOcCAADrBAAw6AIAAM4BABDpAgAA6wQAMOwCQACqBAAh-AIBAKkEACH-AkAAqgQAIZIDQADCBAAhlAMBAKkEACHAAwEAqQQAIcEDAQCpBAAhwgMBAKkEACHDAwEAsQQAIcQDAQCpBAAhxQMBAKkEACHGAwEAqQQAIccDAQCpBAAhEQMAANcEACDnAgAA7AQAMOgCAAALABDpAgAA7AQAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIZIDQADWBAAhlAMBALkEACHAAwEAuQQAIcEDAQC5BAAhwgMBALkEACHDAwEAugQAIcQDAQC5BAAhxQMBALkEACHGAwEAuQQAIccDAQC5BAAhCecCAADtBAAw6AIAALYBABDpAgAA7QQAMOwCQACqBAAh-AIBAKkEACH-AkAAqgQAIa4DAQCpBAAhyAMBAKkEACHJA0AAqgQAIQnnAgAA7gQAMOgCAACjAQAQ6QIAAO4EADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGuAwEAuQQAIcgDAQC5BAAhyQNAALwEACEQ5wIAAO8EADDoAgAAnQEAEOkCAADvBAAw7AJAAKoEACH4AgEAqQQAIf4CQACqBAAhlAMBAKkEACHKAwEAqQQAIcsDAQCpBAAhzAMBALEEACHNAwEAsQQAIc4DAQCxBAAhzwNAAMIEACHQA0AAwgQAIdEDAQCxBAAh0gMBALEEACEL5wIAAPAEADDoAgAAhwEAEOkCAADwBAAw7AJAAKoEACH4AgEAqQQAIf4CQACqBAAhlAMBAKkEACHJA0AAqgQAIdMDAQCpBAAh1AMBALEEACHVAwEAsQQAIQ_nAgAA8QQAMOgCAABxABDpAgAA8QQAMOwCQACqBAAh-AIBAKkEACH5AgEAqQQAIf4CQACqBAAhiQMAAPME3AMiiwMgALIEACGSA0AAwgQAIdYDAQCpBAAh1wMgALIEACHYAwEAsQQAIdoDAADyBNoDItwDIACyBAAhBwsAAKwEACAxAAD3BAAgMgAA9wQAIO0CAAAA2gMC7gIAAADaAwjvAgAAANoDCPQCAAD2BNoDIgcLAACsBAAgMQAA9QQAIDIAAPUEACDtAgAAANwDAu4CAAAA3AMI7wIAAADcAwj0AgAA9ATcAyIHCwAArAQAIDEAAPUEACAyAAD1BAAg7QIAAADcAwLuAgAAANwDCO8CAAAA3AMI9AIAAPQE3AMiBO0CAAAA3AMC7gIAAADcAwjvAgAAANwDCPQCAAD1BNwDIgcLAACsBAAgMQAA9wQAIDIAAPcEACDtAgAAANoDAu4CAAAA2gMI7wIAAADaAwj0AgAA9gTaAyIE7QIAAADaAwLuAgAAANoDCO8CAAAA2gMI9AIAAPcE2gMiFAQAAPsEACAFAAD8BAAgBgAA_QQAIAcAAP4EACAeAAD_BAAg5wIAAPgEADDoAgAAXgAQ6QIAAPgEADDsAkAAvAQAIfgCAQC5BAAh-QIBALkEACH-AkAAvAQAIYkDAAD6BNwDIosDIAC7BAAhkgNAANYEACHWAwEAuQQAIdcDIAC7BAAh2AMBALoEACHaAwAA-QTaAyLcAyAAuwQAIQTtAgAAANoDAu4CAAAA2gMI7wIAAADaAwj0AgAA9wTaAyIE7QIAAADcAwLuAgAAANwDCO8CAAAA3AMI9AIAAPUE3AMiA_8CAAADACCAAwAAAwAggQMAAAMAIAP_AgAABwAggAMAAAcAIIEDAAAHACATAwAA1wQAIOcCAADsBAAw6AIAAAsAEOkCAADsBAAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhkgNAANYEACGUAwEAuQQAIcADAQC5BAAhwQMBALkEACHCAwEAuQQAIcMDAQC6BAAhxAMBALkEACHFAwEAuQQAIcYDAQC5BAAhxwMBALkEACHjAwAACwAg5AMAAAsAIA0DAADXBAAgGQAA2AQAIOcCAADVBAAw6AIAAA0AEOkCAADVBAAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhiwMgALsEACGSA0AA1gQAIZQDAQC5BAAh4wMAAA0AIOQDAAANACAD_wIAAFYAIIADAABWACCBAwAAVgAgGQMAANcEACAZAACDBQAgGwAAhAUAIOcCAACABQAw6AIAAFYAEOkCAACABQAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhiQMAAIEFlgMiiwMgALsEACGSA0AA1gQAIZMDAQC5BAAhlAMBALkEACGWAxAAggUAIZcDEACCBQAhmAMQAIIFACGZAxAAggUAIZoDEACCBQAhmwMBALkEACGcAwEAuQQAIZ0DAQC5BAAhngMBALkEACGfAwEAugQAIaADAQC5BAAhBO0CAAAAlgMC7gIAAACWAwjvAgAAAJYDCPQCAADSBJYDIgjtAhAAAAAB7gIQAAAABO8CEAAAAATwAhAAAAAB8QIQAAAAAfICEAAAAAHzAhAAAAAB9AIQAMgEACED_wIAAEYAIIADAABGACCBAwAARgAgA_8CAABLACCAAwAASwAggQMAAEsAIA8aAACIBQAg5wIAAIUFADDoAgAASwAQ6QIAAIUFADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGCAwEAuQQAIYQDAACGBYQDIoUDAQC6BAAhhgMBALoEACGHAxAAggUAIYkDAACHBYkDIooDQADWBAAhiwMgALsEACEE7QIAAACEAwLuAgAAAIQDCO8CAAAAhAMI9AIAAMoEhAMiBO0CAAAAiQMC7gIAAACJAwjvAgAAAIkDCPQCAADGBIkDIhsDAADXBAAgGQAAgwUAIBsAAIQFACDnAgAAgAUAMOgCAABWABDpAgAAgAUAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIYkDAACBBZYDIosDIAC7BAAhkgNAANYEACGTAwEAuQQAIZQDAQC5BAAhlgMQAIIFACGXAxAAggUAIZgDEACCBQAhmQMQAIIFACGaAxAAggUAIZsDAQC5BAAhnAMBALkEACGdAwEAuQQAIZ4DAQC5BAAhnwMBALoEACGgAwEAuQQAIeMDAABWACDkAwAAVgAgERIAAIsFACAaAACIBQAg5wIAAIkFADDoAgAARgAQ6QIAAIkFADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGCAwEAuQQAIYsDIAC7BAAhjAMBALkEACGNAwEAuQQAIY4DAQC5BAAhjwMQAIIFACGQAwIAigUAIZEDEACCBQAhkgNAANYEACEI7QICAAAAAe4CAgAAAATvAgIAAAAE8AICAAAAAfECAgAAAAHyAgIAAAAB8wICAAAAAfQCAgCsBAAhFQ8AAI4FACAYAADYBAAgHAAAgwUAIB0AAJkFACDnAgAAngUAMOgCAAAiABDpAgAAngUAMOoCAQC5BAAh7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhiwMgALsEACGOAwEAuQQAIZIDQADWBAAhqwMCAIoFACGvAxAAggUAIbADEACfBQAhsQMCAIoFACGyAwAAoAUAIOMDAAAiACDkAwAAIgAgAuoCAQAAAAH5AgEAAAABCA8AAI4FACAQAACPBQAg5wIAAI0FADDoAgAAPQAQ6QIAAI0FADDqAgEAuQQAIfgCAQC5BAAh-QIBALkEACEZDAAAowUAIA0AAKQFACAOAAClBQAgFAAAmgUAIBYAAL0EACAXAACmBQAg5wIAAKEFADDoAgAAGAAQ6QIAAKEFADDsAkAAvAQAIfgCAQC5BAAh-QIBALkEACH6AgEAuQQAIfsCAQC6BAAh_gJAALwEACGJAwAAogW8AyKLAyAAuwQAIZIDQADWBAAhuQMBALkEACG6AwEAugQAIbwDAQC6BAAhvQMgALsEACG-AyAAuwQAIeMDAAAYACDkAwAAGAAgA_8CAAAqACCAAwAAKgAggQMAACoAIALqAgEAAAAB6wIBAAAAAQgPAACOBQAgFQAAkgUAIOcCAACRBQAw6AIAADcAEOkCAACRBQAw6gIBALkEACHrAgEAuQQAIewCQAC8BAAhDgoAAL0EACDnAgAAuAQAMOgCAAD8AwAQ6QIAALgEADDsAkAAvAQAIfgCAQC5BAAh-QIBALkEACH6AgEAuQQAIfsCAQC6BAAh_AIBALoEACH9AiAAuwQAIf4CQAC8BAAh4wMAAPwDACDkAwAA_AMAIAKMAwEAAAABpgMBAAAAAQcSAACLBQAgEwAAlQUAIOcCAACUBQAw6AIAADAAEOkCAACUBQAwjAMBALkEACGmAwEAuQQAIQsOAACZBQAgEQAAmAUAIBQAAJoFACDnAgAAlwUAMOgCAAAqABDpAgAAlwUAMPgCAQC5BAAhrQMBALkEACGuAwEAuQQAIeMDAAAqACDkAwAAKgAgAq0DAQAAAAGuAwEAAAABCQ4AAJkFACARAACYBQAgFAAAmgUAIOcCAACXBQAw6AIAACoAEOkCAACXBQAw-AIBALkEACGtAwEAuQQAIa4DAQC5BAAhCg8AAI4FACAQAACPBQAg5wIAAI0FADDoAgAAPQAQ6QIAAI0FADDqAgEAuQQAIfgCAQC5BAAh-QIBALkEACHjAwAAPQAg5AMAAD0AIAP_AgAAMAAggAMAADAAIIEDAAAwACAD_wIAACYAIIADAAAmACCBAwAAJgAgEg8AAI4FACATAACcBQAg5wIAAJsFADDoAgAAJgAQ6QIAAJsFADDqAgEAuQQAIewCQAC8BAAh-AIBALkEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACGmAwEAugQAIacDAQC5BAAhqAMBALkEACGpAwEAuQQAIaoDAQC5BAAhqwMCAIoFACGsAwEAugQAIQsOAACZBQAgEQAAmAUAIBQAAJoFACDnAgAAlwUAMOgCAAAqABDpAgAAlwUAMPgCAQC5BAAhrQMBALkEACGuAwEAuQQAIeMDAAAqACDkAwAAKgAgAuoCAQAAAAGOAwEAAAABEw8AAI4FACAYAADYBAAgHAAAgwUAIB0AAJkFACDnAgAAngUAMOgCAAAiABDpAgAAngUAMOoCAQC5BAAh7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhiwMgALsEACGOAwEAuQQAIZIDQADWBAAhqwMCAIoFACGvAxAAggUAIbADEACfBQAhsQMCAIoFACGyAwAAoAUAIAjtAhAAAAAB7gIQAAAABe8CEAAAAAXwAhAAAAAB8QIQAAAAAfICEAAAAAHzAhAAAAAB9AIQAOUEACEM7QKAAAAAAfACgAAAAAHxAoAAAAAB8gKAAAAAAfMCgAAAAAH0AoAAAAABswMBAAAAAbQDAQAAAAG1AwEAAAABtgOAAAAAAbcDgAAAAAG4A4AAAAABFwwAAKMFACANAACkBQAgDgAApQUAIBQAAJoFACAWAAC9BAAgFwAApgUAIOcCAAChBQAw6AIAABgAEOkCAAChBQAw7AJAALwEACH4AgEAuQQAIfkCAQC5BAAh-gIBALkEACH7AgEAugQAIf4CQAC8BAAhiQMAAKIFvAMiiwMgALsEACGSA0AA1gQAIbkDAQC5BAAhugMBALoEACG8AwEAugQAIb0DIAC7BAAhvgMgALsEACEE7QIAAAC8AwLuAgAAALwDCO8CAAAAvAMI9AIAAOkEvAMiEAgAAKgFACAJAACpBQAgCgAA2wQAIOcCAACnBQAw6AIAABMAEOkCAACnBQAw7AJAALwEACH4AgEAuQQAIfkCAQC5BAAh-gIBALkEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACG_AwEAugQAIeMDAAATACDkAwAAEwAgEgoAANsEACDnAgAA2gQAMOgCAAAeABDpAgAA2gQAMOwCQAC8BAAh-AIBALkEACH5AgEAuQQAIfoCAQC5BAAh-wIBALoEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACGiAwEAugQAIaMDAQC6BAAhpAMBALoEACGlAwEAugQAIeMDAAAeACDkAwAAHgAgA_8CAAAiACCAAwAAIgAggQMAACIAIAP_AgAAPQAggAMAAD0AIIEDAAA9ACAOCAAAqAUAIAkAAKkFACAKAADbBAAg5wIAAKcFADDoAgAAEwAQ6QIAAKcFADDsAkAAvAQAIfgCAQC5BAAh-QIBALkEACH6AgEAuQQAIf4CQAC8BAAhiwMgALsEACGSA0AA1gQAIb8DAQC6BAAhEAgAAKgFACAJAACpBQAgCgAA2wQAIOcCAACnBQAw6AIAABMAEOkCAACnBQAw7AJAALwEACH4AgEAuQQAIfkCAQC5BAAh-gIBALkEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACG_AwEAugQAIeMDAAATACDkAwAAEwAgA_8CAAATACCAAwAAEwAggQMAABMAIAKMAwEAAAABoQMBAAAAAQ0HAACsBQAgEgAAiwUAIOcCAACrBQAw6AIAAA8AEOkCAACrBQAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhiwMgALsEACGMAwEAuQQAIZADAgCKBQAhkgNAANYEACGhAwEAuQQAIQ0DAADXBAAgGQAA2AQAIOcCAADVBAAw6AIAAA0AEOkCAADVBAAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhiwMgALsEACGSA0AA1gQAIZQDAQC5BAAh4wMAAA0AIOQDAAANACARAwAA1wQAIOcCAACtBQAw6AIAAAcAEOkCAACtBQAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhlAMBALkEACHKAwEAuQQAIcsDAQC5BAAhzAMBALoEACHNAwEAugQAIc4DAQC6BAAhzwNAANYEACHQA0AA1gQAIdEDAQC6BAAh0gMBALoEACEMAwAA1wQAIOcCAACuBQAw6AIAAAMAEOkCAACuBQAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhlAMBALkEACHJA0AAvAQAIdMDAQC5BAAh1AMBALoEACHVAwEAugQAIQAAAAHoA0AAAAABAegDAQAAAAEFKwAA2QkAICwAAN8JACDlAwAA2gkAIOYDAADeCQAg6wMAABoAIAUrAADXCQAgLAAA3AkAIOUDAADYCQAg5gMAANsJACDrAwAA-QMAIAMrAADZCQAg5QMAANoJACDrAwAAGgAgAysAANcJACDlAwAA2AkAIOsDAAD5AwAgAAAAAAHoAwEAAAABAegDIAAAAAELKwAAvwUAMCwAAMQFADDlAwAAwAUAMOYDAADBBQAw5wMAAMIFACDoAwAAwwUAMOkDAADDBQAw6gMAAMMFADDrAwAAwwUAMOwDAADFBQAw7QMAAMYFADADDwAAtgUAIOoCAQAAAAHsAkAAAAABAgAAADkAICsAAMoFACADAAAAOQAgKwAAygUAICwAAMkFACABJAAA1gkAMAkPAACOBQAgFQAAkgUAIOcCAACRBQAw6AIAADcAEOkCAACRBQAw6gIBALkEACHrAgEAuQQAIewCQAC8BAAh3gMAAJAFACACAAAAOQAgJAAAyQUAIAIAAADHBQAgJAAAyAUAIAbnAgAAxgUAMOgCAADHBQAQ6QIAAMYFADDqAgEAuQQAIesCAQC5BAAh7AJAALwEACEG5wIAAMYFADDoAgAAxwUAEOkCAADGBQAw6gIBALkEACHrAgEAuQQAIewCQAC8BAAhAuoCAQCzBQAh7AJAALIFACEDDwAAtAUAIOoCAQCzBQAh7AJAALIFACEDDwAAtgUAIOoCAQAAAAHsAkAAAAABBCsAAL8FADDlAwAAwAUAMOcDAADCBQAg6wMAAMMFADAAAAAAAAAB6AMAAACEAwIF6AMQAAAAAe4DEAAAAAHvAxAAAAAB8AMQAAAAAfEDEAAAAAEB6AMAAACJAwIB6ANAAAAAAQUrAADRCQAgLAAA1AkAIOUDAADSCQAg5gMAANMJACDrAwAAWAAgAysAANEJACDlAwAA0gkAIOsDAABYACAAAAAAAAXoAwIAAAAB7gMCAAAAAe8DAgAAAAHwAwIAAAAB8QMCAAAAAQUrAADJCQAgLAAAzwkAIOUDAADKCQAg5gMAAM4JACDrAwAAWAAgBSsAAMcJACAsAADMCQAg5QMAAMgJACDmAwAAywkAIOsDAAAkACADKwAAyQkAIOUDAADKCQAg6wMAAFgAIAMrAADHCQAg5QMAAMgJACDrAwAAJAAgAAAAAAAB6AMAAACWAwIFKwAAwAkAICwAAMUJACDlAwAAwQkAIOYDAADECQAg6wMAAAEAIAsrAAD3BQAwLAAA_AUAMOUDAAD4BQAw5gMAAPkFADDnAwAA-gUAIOgDAAD7BQAw6QMAAPsFADDqAwAA-wUAMOsDAAD7BQAw7AMAAP0FADDtAwAA_gUAMAsrAADrBQAwLAAA8AUAMOUDAADsBQAw5gMAAO0FADDnAwAA7gUAIOgDAADvBQAw6QMAAO8FADDqAwAA7wUAMOsDAADvBQAw7AMAAPEFADDtAwAA8gUAMArsAkAAAAAB-AIBAAAAAf4CQAAAAAGEAwAAAIQDAoUDAQAAAAGGAwEAAAABhwMQAAAAAYkDAAAAiQMCigNAAAAAAYsDIAAAAAECAAAATQAgKwAA9gUAIAMAAABNACArAAD2BQAgLAAA9QUAIAEkAADDCQAwDxoAAIgFACDnAgAAhQUAMOgCAABLABDpAgAAhQUAMOwCQAC8BAAh-AIBAAAAAf4CQAC8BAAhggMBALkEACGEAwAAhgWEAyKFAwEAugQAIYYDAQAAAAGHAxAAggUAIYkDAACHBYkDIooDQADWBAAhiwMgALsEACECAAAATQAgJAAA9QUAIAIAAADzBQAgJAAA9AUAIA7nAgAA8gUAMOgCAADzBQAQ6QIAAPIFADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGCAwEAuQQAIYQDAACGBYQDIoUDAQC6BAAhhgMBALoEACGHAxAAggUAIYkDAACHBYkDIooDQADWBAAhiwMgALsEACEO5wIAAPIFADDoAgAA8wUAEOkCAADyBQAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhggMBALkEACGEAwAAhgWEAyKFAwEAugQAIYYDAQC6BAAhhwMQAIIFACGJAwAAhwWJAyKKA0AA1gQAIYsDIAC7BAAhCuwCQACyBQAh-AIBALMFACH-AkAAsgUAIYQDAADSBYQDIoUDAQC8BQAhhgMBALwFACGHAxAA0wUAIYkDAADUBYkDIooDQADVBQAhiwMgAL0FACEK7AJAALIFACH4AgEAswUAIf4CQACyBQAhhAMAANIFhAMihQMBALwFACGGAwEAvAUAIYcDEADTBQAhiQMAANQFiQMiigNAANUFACGLAyAAvQUAIQrsAkAAAAAB-AIBAAAAAf4CQAAAAAGEAwAAAIQDAoUDAQAAAAGGAwEAAAABhwMQAAAAAYkDAAAAiQMCigNAAAAAAYsDIAAAAAEMEgAA4QUAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGMAwEAAAABjQMBAAAAAY4DAQAAAAGPAxAAAAABkAMCAAAAAZEDEAAAAAGSA0AAAAABAgAAAEgAICsAAIIGACADAAAASAAgKwAAggYAICwAAIEGACABJAAAwgkAMBESAACLBQAgGgAAiAUAIOcCAACJBQAw6AIAAEYAEOkCAACJBQAw7AJAALwEACH4AgEAAAAB_gJAALwEACGCAwEAuQQAIYsDIAC7BAAhjAMBALkEACGNAwEAuQQAIY4DAQC5BAAhjwMQAIIFACGQAwIAigUAIZEDEACCBQAhkgNAANYEACECAAAASAAgJAAAgQYAIAIAAAD_BQAgJAAAgAYAIA_nAgAA_gUAMOgCAAD_BQAQ6QIAAP4FADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGCAwEAuQQAIYsDIAC7BAAhjAMBALkEACGNAwEAuQQAIY4DAQC5BAAhjwMQAIIFACGQAwIAigUAIZEDEACCBQAhkgNAANYEACEP5wIAAP4FADDoAgAA_wUAEOkCAAD-BQAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhggMBALkEACGLAyAAuwQAIYwDAQC5BAAhjQMBALkEACGOAwEAuQQAIY8DEACCBQAhkAMCAIoFACGRAxAAggUAIZIDQADWBAAhC-wCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhjAMBALMFACGNAwEAswUAIY4DAQCzBQAhjwMQANMFACGQAwIA3QUAIZEDEADTBQAhkgNAANUFACEMEgAA3wUAIOwCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhjAMBALMFACGNAwEAswUAIY4DAQCzBQAhjwMQANMFACGQAwIA3QUAIZEDEADTBQAhkgNAANUFACEMEgAA4QUAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGMAwEAAAABjQMBAAAAAY4DAQAAAAGPAxAAAAABkAMCAAAAAZEDEAAAAAGSA0AAAAABAysAAMAJACDlAwAAwQkAIOsDAAABACAEKwAA9wUAMOUDAAD4BQAw5wMAAPoFACDrAwAA-wUAMAQrAADrBQAw5QMAAOwFADDnAwAA7gUAIOsDAADvBQAwAAAAAAAFKwAAuAkAICwAAL4JACDlAwAAuQkAIOYDAAC9CQAg6wMAAIkDACAFKwAAtgkAICwAALsJACDlAwAAtwkAIOYDAAC6CQAg6wMAACQAIAMrAAC4CQAg5QMAALkJACDrAwAAiQMAIAMrAAC2CQAg5QMAALcJACDrAwAAJAAgAAAABSsAALAJACAsAAC0CQAg5QMAALEJACDmAwAAswkAIOsDAAABACALKwAAlAYAMCwAAJkGADDlAwAAlQYAMOYDAACWBgAw5wMAAJcGACDoAwAAmAYAMOkDAACYBgAw6gMAAJgGADDrAwAAmAYAMOwDAACaBgAw7QMAAJsGADAIEgAAjgYAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGMAwEAAAABkAMCAAAAAZIDQAAAAAECAAAAEQAgKwAAnwYAIAMAAAARACArAACfBgAgLAAAngYAIAEkAACyCQAwDgcAAKwFACASAACLBQAg5wIAAKsFADDoAgAADwAQ6QIAAKsFADDsAkAAvAQAIfgCAQAAAAH-AkAAvAQAIYsDIAC7BAAhjAMBALkEACGQAwIAigUAIZIDQADWBAAhoQMBALkEACHiAwAAqgUAIAIAAAARACAkAACeBgAgAgAAAJwGACAkAACdBgAgC-cCAACbBgAw6AIAAJwGABDpAgAAmwYAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIYsDIAC7BAAhjAMBALkEACGQAwIAigUAIZIDQADWBAAhoQMBALkEACEL5wIAAJsGADDoAgAAnAYAEOkCAACbBgAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhiwMgALsEACGMAwEAuQQAIZADAgCKBQAhkgNAANYEACGhAwEAuQQAIQfsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIYwDAQCzBQAhkAMCAN0FACGSA0AA1QUAIQgSAACMBgAg7AJAALIFACH4AgEAswUAIf4CQACyBQAhiwMgAL0FACGMAwEAswUAIZADAgDdBQAhkgNAANUFACEIEgAAjgYAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGMAwEAAAABkAMCAAAAAZIDQAAAAAEDKwAAsAkAIOUDAACxCQAg6wMAAAEAIAQrAACUBgAw5QMAAJUGADDnAwAAlwYAIOsDAACYBgAwBwQAAMoIACAFAADLCAAgBgAAzAgAIAcAAM0IACAeAADOCAAgkgMAALgFACDYAwAAuAUAIAAAAAALKwAAqAYAMCwAAK0GADDlAwAAqQYAMOYDAACqBgAw5wMAAKsGACDoAwAArAYAMOkDAACsBgAw6gMAAKwGADDrAwAArAYAMOwDAACuBgAw7QMAAK8GADASDAAAuAcAIA4AALkHACAUAAC6BwAgFgAAuwcAIBcAALwHACDsAkAAAAAB-AIBAAAAAfkCAQAAAAH6AgEAAAAB-wIBAAAAAf4CQAAAAAGJAwAAALwDAosDIAAAAAGSA0AAAAABuQMBAAAAAbwDAQAAAAG9AyAAAAABvgMgAAAAAQIAAAAaACArAAC3BwAgAwAAABoAICsAALcHACAsAACzBgAgASQAAK8JADAXDAAAowUAIA0AAKQFACAOAAClBQAgFAAAmgUAIBYAAL0EACAXAACmBQAg5wIAAKEFADDoAgAAGAAQ6QIAAKEFADDsAkAAvAQAIfgCAQAAAAH5AgEAuQQAIfoCAQAAAAH7AgEAugQAIf4CQAC8BAAhiQMAAKIFvAMiiwMgALsEACGSA0AA1gQAIbkDAQC5BAAhugMBALoEACG8AwEAugQAIb0DIAC7BAAhvgMgALsEACECAAAAGgAgJAAAswYAIAIAAACwBgAgJAAAsQYAIBHnAgAArwYAMOgCAACwBgAQ6QIAAK8GADDsAkAAvAQAIfgCAQC5BAAh-QIBALkEACH6AgEAuQQAIfsCAQC6BAAh_gJAALwEACGJAwAAogW8AyKLAyAAuwQAIZIDQADWBAAhuQMBALkEACG6AwEAugQAIbwDAQC6BAAhvQMgALsEACG-AyAAuwQAIRHnAgAArwYAMOgCAACwBgAQ6QIAAK8GADDsAkAAvAQAIfgCAQC5BAAh-QIBALkEACH6AgEAuQQAIfsCAQC6BAAh_gJAALwEACGJAwAAogW8AyKLAyAAuwQAIZIDQADWBAAhuQMBALkEACG6AwEAugQAIbwDAQC6BAAhvQMgALsEACG-AyAAuwQAIQ3sAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIfsCAQC8BQAh_gJAALIFACGJAwAAsga8AyKLAyAAvQUAIZIDQADVBQAhuQMBALMFACG8AwEAvAUAIb0DIAC9BQAhvgMgAL0FACEB6AMAAAC8AwISDAAAtAYAIA4AALUGACAUAAC2BgAgFgAAtwYAIBcAALgGACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIfsCAQC8BQAh_gJAALIFACGJAwAAsga8AyKLAyAAvQUAIZIDQADVBQAhuQMBALMFACG8AwEAvAUAIb0DIAC9BQAhvgMgAL0FACEFKwAAjAkAICwAAK0JACDlAwAAjQkAIOYDAACsCQAg6wMAABYAIAsrAACHBwAwLAAAjAcAMOUDAACIBwAw5gMAAIkHADDnAwAAigcAIOgDAACLBwAw6QMAAIsHADDqAwAAiwcAMOsDAACLBwAw7AMAAI0HADDtAwAAjgcAMAsrAAD8BgAwLAAAgAcAMOUDAAD9BgAw5gMAAP4GADDnAwAA_wYAIOgDAADWBgAw6QMAANYGADDqAwAA1gYAMOsDAADWBgAw7AMAAIEHADDtAwAA2QYAMAsrAADzBgAwLAAA9wYAMOUDAAD0BgAw5gMAAPUGADDnAwAA9gYAIOgDAADDBQAw6QMAAMMFADDqAwAAwwUAMOsDAADDBQAw7AMAAPgGADDtAwAAxgUAMAsrAAC5BgAwLAAAvgYAMOUDAAC6BgAw5gMAALsGADDnAwAAvAYAIOgDAAC9BgAw6QMAAL0GADDqAwAAvQYAMOsDAAC9BgAw7AMAAL8GADDtAwAAwAYAMAMQAADyBgAg-AIBAAAAAfkCAQAAAAECAAAAPwAgKwAA8QYAIAMAAAA_ACArAADxBgAgLAAAwwYAIAEkAACrCQAwCQ8AAI4FACAQAACPBQAg5wIAAI0FADDoAgAAPQAQ6QIAAI0FADDqAgEAuQQAIfgCAQAAAAH5AgEAuQQAId0DAACMBQAgAgAAAD8AICQAAMMGACACAAAAwQYAICQAAMIGACAG5wIAAMAGADDoAgAAwQYAEOkCAADABgAw6gIBALkEACH4AgEAuQQAIfkCAQC5BAAhBucCAADABgAw6AIAAMEGABDpAgAAwAYAMOoCAQC5BAAh-AIBALkEACH5AgEAuQQAIQL4AgEAswUAIfkCAQCzBQAhAxAAAMQGACD4AgEAswUAIfkCAQCzBQAhCysAAMUGADAsAADKBgAw5QMAAMYGADDmAwAAxwYAMOcDAADIBgAg6AMAAMkGADDpAwAAyQYAMOoDAADJBgAw6wMAAMkGADDsAwAAywYAMO0DAADMBgAwBA4AAO8GACAUAADwBgAg-AIBAAAAAa4DAQAAAAECAAAALQAgKwAA7gYAIAMAAAAtACArAADuBgAgLAAAzwYAIAEkAACqCQAwCg4AAJkFACARAACYBQAgFAAAmgUAIOcCAACXBQAw6AIAACoAEOkCAACXBQAw-AIBAAAAAa0DAQC5BAAhrgMBALkEACHgAwAAlgUAIAIAAAAtACAkAADPBgAgAgAAAM0GACAkAADOBgAgBucCAADMBgAw6AIAAM0GABDpAgAAzAYAMPgCAQC5BAAhrQMBALkEACGuAwEAuQQAIQbnAgAAzAYAMOgCAADNBgAQ6QIAAMwGADD4AgEAuQQAIa0DAQC5BAAhrgMBALkEACEC-AIBALMFACGuAwEAswUAIQQOAADQBgAgFAAA0QYAIPgCAQCzBQAhrgMBALMFACELKwAA4AYAMCwAAOUGADDlAwAA4QYAMOYDAADiBgAw5wMAAOMGACDoAwAA5AYAMOkDAADkBgAw6gMAAOQGADDrAwAA5AYAMOwDAADmBgAw7QMAAOcGADALKwAA0gYAMCwAANcGADDlAwAA0wYAMOYDAADUBgAw5wMAANUGACDoAwAA1gYAMOkDAADWBgAw6gMAANYGADDrAwAA1gYAMOwDAADYBgAw7QMAANkGADANDwAA3wYAIOoCAQAAAAHsAkAAAAAB-AIBAAAAAf4CQAAAAAGLAyAAAAABkgNAAAAAAacDAQAAAAGoAwEAAAABqQMBAAAAAaoDAQAAAAGrAwIAAAABrAMBAAAAAQIAAAAoACArAADeBgAgAwAAACgAICsAAN4GACAsAADcBgAgASQAAKkJADASDwAAjgUAIBMAAJwFACDnAgAAmwUAMOgCAAAmABDpAgAAmwUAMOoCAQC5BAAh7AJAALwEACH4AgEAAAAB_gJAALwEACGLAyAAuwQAIZIDQADWBAAhpgMBALoEACGnAwEAuQQAIagDAQC5BAAhqQMBALkEACGqAwEAuQQAIasDAgCKBQAhrAMBALoEACECAAAAKAAgJAAA3AYAIAIAAADaBgAgJAAA2wYAIBDnAgAA2QYAMOgCAADaBgAQ6QIAANkGADDqAgEAuQQAIewCQAC8BAAh-AIBALkEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACGmAwEAugQAIacDAQC5BAAhqAMBALkEACGpAwEAuQQAIaoDAQC5BAAhqwMCAIoFACGsAwEAugQAIRDnAgAA2QYAMOgCAADaBgAQ6QIAANkGADDqAgEAuQQAIewCQAC8BAAh-AIBALkEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACGmAwEAugQAIacDAQC5BAAhqAMBALkEACGpAwEAuQQAIaoDAQC5BAAhqwMCAIoFACGsAwEAugQAIQzqAgEAswUAIewCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhkgNAANUFACGnAwEAswUAIagDAQCzBQAhqQMBALMFACGqAwEAswUAIasDAgDdBQAhrAMBALwFACENDwAA3QYAIOoCAQCzBQAh7AJAALIFACH4AgEAswUAIf4CQACyBQAhiwMgAL0FACGSA0AA1QUAIacDAQCzBQAhqAMBALMFACGpAwEAswUAIaoDAQCzBQAhqwMCAN0FACGsAwEAvAUAIQUrAACkCQAgLAAApwkAIOUDAAClCQAg5gMAAKYJACDrAwAAGgAgDQ8AAN8GACDqAgEAAAAB7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAZIDQAAAAAGnAwEAAAABqAMBAAAAAakDAQAAAAGqAwEAAAABqwMCAAAAAawDAQAAAAEDKwAApAkAIOUDAAClCQAg6wMAABoAIAISAADtBgAgjAMBAAAAAQIAAAAyACArAADsBgAgAwAAADIAICsAAOwGACAsAADqBgAgASQAAKMJADAIEgAAiwUAIBMAAJUFACDnAgAAlAUAMOgCAAAwABDpAgAAlAUAMIwDAQC5BAAhpgMBALkEACHfAwAAkwUAIAIAAAAyACAkAADqBgAgAgAAAOgGACAkAADpBgAgBecCAADnBgAw6AIAAOgGABDpAgAA5wYAMIwDAQC5BAAhpgMBALkEACEF5wIAAOcGADDoAgAA6AYAEOkCAADnBgAwjAMBALkEACGmAwEAuQQAIQGMAwEAswUAIQISAADrBgAgjAMBALMFACEFKwAAngkAICwAAKEJACDlAwAAnwkAIOYDAACgCQAg6wMAACQAIAISAADtBgAgjAMBAAAAAQMrAACeCQAg5QMAAJ8JACDrAwAAJAAgBA4AAO8GACAUAADwBgAg-AIBAAAAAa4DAQAAAAEEKwAA4AYAMOUDAADhBgAw5wMAAOMGACDrAwAA5AYAMAQrAADSBgAw5QMAANMGADDnAwAA1QYAIOsDAADWBgAwAxAAAPIGACD4AgEAAAAB-QIBAAAAAQQrAADFBgAw5QMAAMYGADDnAwAAyAYAIOsDAADJBgAwAxUAALcFACDrAgEAAAAB7AJAAAAAAQIAAAA5ACArAAD7BgAgAwAAADkAICsAAPsGACAsAAD6BgAgASQAAJ0JADACAAAAOQAgJAAA-gYAIAIAAADHBQAgJAAA-QYAIALrAgEAswUAIewCQACyBQAhAxUAALUFACDrAgEAswUAIewCQACyBQAhAxUAALcFACDrAgEAAAAB7AJAAAAAAQ0TAACGBwAg7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAZIDQAAAAAGmAwEAAAABpwMBAAAAAagDAQAAAAGpAwEAAAABqgMBAAAAAasDAgAAAAGsAwEAAAABAgAAACgAICsAAIUHACADAAAAKAAgKwAAhQcAICwAAIMHACABJAAAnAkAMAIAAAAoACAkAACDBwAgAgAAANoGACAkAACCBwAgDOwCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhkgNAANUFACGmAwEAvAUAIacDAQCzBQAhqAMBALMFACGpAwEAswUAIaoDAQCzBQAhqwMCAN0FACGsAwEAvAUAIQ0TAACEBwAg7AJAALIFACH4AgEAswUAIf4CQACyBQAhiwMgAL0FACGSA0AA1QUAIaYDAQC8BQAhpwMBALMFACGoAwEAswUAIakDAQCzBQAhqgMBALMFACGrAwIA3QUAIawDAQC8BQAhBysAAJcJACAsAACaCQAg5QMAAJgJACDmAwAAmQkAIOkDAAAqACDqAwAAKgAg6wMAAC0AIA0TAACGBwAg7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAZIDQAAAAAGmAwEAAAABpwMBAAAAAagDAQAAAAGpAwEAAAABqgMBAAAAAasDAgAAAAGsAwEAAAABAysAAJcJACDlAwAAmAkAIOsDAAAtACAOGAAAtAcAIBwAALUHACAdAAC2BwAg7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAY4DAQAAAAGSA0AAAAABqwMCAAAAAa8DEAAAAAGwAxAAAAABsQMCAAAAAbIDgAAAAAECAAAAJAAgKwAAswcAIAMAAAAkACArAACzBwAgLAAAkgcAIAEkAACWCQAwFA8AAI4FACAYAADYBAAgHAAAgwUAIB0AAJkFACDnAgAAngUAMOgCAAAiABDpAgAAngUAMOoCAQC5BAAh7AJAALwEACH4AgEAAAAB_gJAALwEACGLAyAAuwQAIY4DAQC5BAAhkgNAANYEACGrAwIAigUAIa8DEACCBQAhsAMQAJ8FACGxAwIAigUAIbIDAACgBQAg4QMAAJ0FACACAAAAJAAgJAAAkgcAIAIAAACPBwAgJAAAkAcAIA_nAgAAjgcAMOgCAACPBwAQ6QIAAI4HADDqAgEAuQQAIewCQAC8BAAh-AIBALkEACH-AkAAvAQAIYsDIAC7BAAhjgMBALkEACGSA0AA1gQAIasDAgCKBQAhrwMQAIIFACGwAxAAnwUAIbEDAgCKBQAhsgMAAKAFACAP5wIAAI4HADDoAgAAjwcAEOkCAACOBwAw6gIBALkEACHsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGLAyAAuwQAIY4DAQC5BAAhkgNAANYEACGrAwIAigUAIa8DEACCBQAhsAMQAJ8FACGxAwIAigUAIbIDAACgBQAgC-wCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhjgMBALMFACGSA0AA1QUAIasDAgDdBQAhrwMQANMFACGwAxAAkQcAIbEDAgDdBQAhsgOAAAAAAQXoAxAAAAAB7gMQAAAAAe8DEAAAAAHwAxAAAAAB8QMQAAAAAQ4YAACTBwAgHAAAlAcAIB0AAJUHACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIY4DAQCzBQAhkgNAANUFACGrAwIA3QUAIa8DEADTBQAhsAMQAJEHACGxAwIA3QUAIbIDgAAAAAELKwAAqgcAMCwAAK4HADDlAwAAqwcAMOYDAACsBwAw5wMAAK0HACDoAwAAmAYAMOkDAACYBgAw6gMAAJgGADDrAwAAmAYAMOwDAACvBwAw7QMAAJsGADALKwAAoQcAMCwAAKUHADDlAwAAogcAMOYDAACjBwAw5wMAAKQHACDoAwAA-wUAMOkDAAD7BQAw6gMAAPsFADDrAwAA-wUAMOwDAACmBwAw7QMAAP4FADALKwAAlgcAMCwAAJoHADDlAwAAlwcAMOYDAACYBwAw5wMAAJkHACDoAwAA5AYAMOkDAADkBgAw6gMAAOQGADDrAwAA5AYAMOwDAACbBwAw7QMAAOcGADACEwAAoAcAIKYDAQAAAAECAAAAMgAgKwAAnwcAIAMAAAAyACArAACfBwAgLAAAnQcAIAEkAACVCQAwAgAAADIAICQAAJ0HACACAAAA6AYAICQAAJwHACABpgMBALMFACECEwAAngcAIKYDAQCzBQAhBSsAAJAJACAsAACTCQAg5QMAAJEJACDmAwAAkgkAIOsDAAAtACACEwAAoAcAIKYDAQAAAAEDKwAAkAkAIOUDAACRCQAg6wMAAC0AIAwaAADgBQAg7AJAAAAAAfgCAQAAAAH-AkAAAAABggMBAAAAAYsDIAAAAAGNAwEAAAABjgMBAAAAAY8DEAAAAAGQAwIAAAABkQMQAAAAAZIDQAAAAAECAAAASAAgKwAAqQcAIAMAAABIACArAACpBwAgLAAAqAcAIAEkAACPCQAwAgAAAEgAICQAAKgHACACAAAA_wUAICQAAKcHACAL7AJAALIFACH4AgEAswUAIf4CQACyBQAhggMBALMFACGLAyAAvQUAIY0DAQCzBQAhjgMBALMFACGPAxAA0wUAIZADAgDdBQAhkQMQANMFACGSA0AA1QUAIQwaAADeBQAg7AJAALIFACH4AgEAswUAIf4CQACyBQAhggMBALMFACGLAyAAvQUAIY0DAQCzBQAhjgMBALMFACGPAxAA0wUAIZADAgDdBQAhkQMQANMFACGSA0AA1QUAIQwaAADgBQAg7AJAAAAAAfgCAQAAAAH-AkAAAAABggMBAAAAAYsDIAAAAAGNAwEAAAABjgMBAAAAAY8DEAAAAAGQAwIAAAABkQMQAAAAAZIDQAAAAAEIBwAAjQYAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGQAwIAAAABkgNAAAAAAaEDAQAAAAECAAAAEQAgKwAAsgcAIAMAAAARACArAACyBwAgLAAAsQcAIAEkAACOCQAwAgAAABEAICQAALEHACACAAAAnAYAICQAALAHACAH7AJAALIFACH4AgEAswUAIf4CQACyBQAhiwMgAL0FACGQAwIA3QUAIZIDQADVBQAhoQMBALMFACEIBwAAiwYAIOwCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhkAMCAN0FACGSA0AA1QUAIaEDAQCzBQAhCAcAAI0GACDsAkAAAAAB-AIBAAAAAf4CQAAAAAGLAyAAAAABkAMCAAAAAZIDQAAAAAGhAwEAAAABDhgAALQHACAcAAC1BwAgHQAAtgcAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGOAwEAAAABkgNAAAAAAasDAgAAAAGvAxAAAAABsAMQAAAAAbEDAgAAAAGyA4AAAAABBCsAAKoHADDlAwAAqwcAMOcDAACtBwAg6wMAAJgGADAEKwAAoQcAMOUDAACiBwAw5wMAAKQHACDrAwAA-wUAMAQrAACWBwAw5QMAAJcHADDnAwAAmQcAIOsDAADkBgAwEgwAALgHACAOAAC5BwAgFAAAugcAIBYAALsHACAXAAC8BwAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB-gIBAAAAAfsCAQAAAAH-AkAAAAABiQMAAAC8AwKLAyAAAAABkgNAAAAAAbkDAQAAAAG8AwEAAAABvQMgAAAAAb4DIAAAAAEDKwAAjAkAIOUDAACNCQAg6wMAABYAIAQrAACHBwAw5QMAAIgHADDnAwAAigcAIOsDAACLBwAwBCsAAPwGADDlAwAA_QYAMOcDAAD_BgAg6wMAANYGADAEKwAA8wYAMOUDAAD0BgAw5wMAAPYGACDrAwAAwwUAMAQrAAC5BgAw5QMAALoGADDnAwAAvAYAIOsDAAC9BgAwBCsAAKgGADDlAwAAqQYAMOcDAACrBgAg6wMAAKwGADAAAAAAAAAAAAAAAAAFKwAAhwkAICwAAIoJACDlAwAAiAkAIOYDAACJCQAg6wMAAD8AIAMrAACHCQAg5QMAAIgJACDrAwAAPwAgAAAABSsAAIIJACAsAACFCQAg5QMAAIMJACDmAwAAhAkAIOsDAAAaACADKwAAggkAIOUDAACDCQAg6wMAABoAIAAAAAAABSsAAP0IACAsAACACQAg5QMAAP4IACDmAwAA_wgAIOsDAAAaACADKwAA_QgAIOUDAAD-CAAg6wMAABoAIAAAAAcrAAD4CAAgLAAA-wgAIOUDAAD5CAAg5gMAAPoIACDpAwAAHgAg6gMAAB4AIOsDAADxAgAgAysAAPgIACDlAwAA-QgAIOsDAADxAgAgAAAABysAAPEIACAsAAD2CAAg5QMAAPIIACDmAwAA9QgAIOkDAAATACDqAwAAEwAg6wMAABYAIAsrAADsBwAwLAAA8QcAMOUDAADtBwAw5gMAAO4HADDnAwAA7wcAIOgDAADwBwAw6QMAAPAHADDqAwAA8AcAMOsDAADwBwAw7AMAAPIHADDtAwAA8wcAMAsrAADjBwAwLAAA5wcAMOUDAADkBwAw5gMAAOUHADDnAwAA5gcAIOgDAACsBgAw6QMAAKwGADDqAwAArAYAMOsDAACsBgAw7AMAAOgHADDtAwAArwYAMBINAADcBwAgDgAAuQcAIBQAALoHACAWAAC7BwAgFwAAvAcAIOwCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH7AgEAAAAB_gJAAAAAAYkDAAAAvAMCiwMgAAAAAZIDQAAAAAG6AwEAAAABvAMBAAAAAb0DIAAAAAG-AyAAAAABAgAAABoAICsAAOsHACADAAAAGgAgKwAA6wcAICwAAOoHACABJAAA9AgAMAIAAAAaACAkAADqBwAgAgAAALAGACAkAADpBwAgDewCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh-wIBALwFACH-AkAAsgUAIYkDAACyBrwDIosDIAC9BQAhkgNAANUFACG6AwEAvAUAIbwDAQC8BQAhvQMgAL0FACG-AyAAvQUAIRINAADbBwAgDgAAtQYAIBQAALYGACAWAAC3BgAgFwAAuAYAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh-wIBALwFACH-AkAAsgUAIYkDAACyBrwDIosDIAC9BQAhkgNAANUFACG6AwEAvAUAIbwDAQC8BQAhvQMgAL0FACG-AyAAvQUAIRINAADcBwAgDgAAuQcAIBQAALoHACAWAAC7BwAgFwAAvAcAIOwCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH7AgEAAAAB_gJAAAAAAYkDAAAAvAMCiwMgAAAAAZIDQAAAAAG6AwEAAAABvAMBAAAAAb0DIAAAAAG-AyAAAAABCQkAAPgHACAKAAD5BwAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB-gIBAAAAAf4CQAAAAAGLAyAAAAABkgNAAAAAAQIAAAAWACArAAD3BwAgAwAAABYAICsAAPcHACAsAAD2BwAgASQAAPMIADAOCAAAqAUAIAkAAKkFACAKAADbBAAg5wIAAKcFADDoAgAAEwAQ6QIAAKcFADDsAkAAvAQAIfgCAQAAAAH5AgEAuQQAIfoCAQAAAAH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACG_AwEAugQAIQIAAAAWACAkAAD2BwAgAgAAAPQHACAkAAD1BwAgC-cCAADzBwAw6AIAAPQHABDpAgAA8wcAMOwCQAC8BAAh-AIBALkEACH5AgEAuQQAIfoCAQC5BAAh_gJAALwEACGLAyAAuwQAIZIDQADWBAAhvwMBALoEACEL5wIAAPMHADDoAgAA9AcAEOkCAADzBwAw7AJAALwEACH4AgEAuQQAIfkCAQC5BAAh-gIBALkEACH-AkAAvAQAIYsDIAC7BAAhkgNAANYEACG_AwEAugQAIQfsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIf4CQACyBQAhiwMgAL0FACGSA0AA1QUAIQkJAADhBwAgCgAA4gcAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhCQkAAPgHACAKAAD5BwAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB-gIBAAAAAf4CQAAAAAGLAyAAAAABkgNAAAAAAQQrAADsBwAw5QMAAO0HADDnAwAA7wcAIOsDAADwBwAwBCsAAOMHADDlAwAA5AcAMOcDAADmBwAg6wMAAKwGADADKwAA8QgAIOUDAADyCAAg6wMAABYAIAAAAAUrAADsCAAgLAAA7wgAIOUDAADtCAAg5gMAAO4IACDrAwAAAQAgAysAAOwIACDlAwAA7QgAIOsDAAABACAAAAAAAAAFKwAA5wgAICwAAOoIACDlAwAA6AgAIOYDAADpCAAg6wMAAAEAIAMrAADnCAAg5QMAAOgIACDrAwAAAQAgAAAABSsAAOIIACAsAADlCAAg5QMAAOMIACDmAwAA5AgAIOsDAAABACADKwAA4ggAIOUDAADjCAAg6wMAAAEAIAAAAAHoAwAAANoDAgHoAwAAANwDAgsrAAC5CAAwLAAAvggAMOUDAAC6CAAw5gMAALsIADDnAwAAvAgAIOgDAAC9CAAw6QMAAL0IADDqAwAAvQgAMOsDAAC9CAAw7AMAAL8IADDtAwAAwAgAMAsrAACtCAAwLAAAsggAMOUDAACuCAAw5gMAAK8IADDnAwAAsAgAIOgDAACxCAAw6QMAALEIADDqAwAAsQgAMOsDAACxCAAw7AMAALMIADDtAwAAtAgAMAcrAACoCAAgLAAAqwgAIOUDAACpCAAg5gMAAKoIACDpAwAACwAg6gMAAAsAIOsDAAC5AQAgBysAAKMIACAsAACmCAAg5QMAAKQIACDmAwAApQgAIOkDAAANACDqAwAADQAg6wMAAIkDACALKwAAlwgAMCwAAJwIADDlAwAAmAgAMOYDAACZCAAw5wMAAJoIACDoAwAAmwgAMOkDAACbCAAw6gMAAJsIADDrAwAAmwgAMOwDAACdCAAw7QMAAJ4IADAUGQAAhAYAIBsAAIUGACDsAkAAAAAB-AIBAAAAAf4CQAAAAAGJAwAAAJYDAosDIAAAAAGSA0AAAAABkwMBAAAAAZYDEAAAAAGXAxAAAAABmAMQAAAAAZkDEAAAAAGaAxAAAAABmwMBAAAAAZwDAQAAAAGdAwEAAAABngMBAAAAAZ8DAQAAAAGgAwEAAAABAgAAAFgAICsAAKIIACADAAAAWAAgKwAAoggAICwAAKEIACABJAAA4QgAMBkDAADXBAAgGQAAgwUAIBsAAIQFACDnAgAAgAUAMOgCAABWABDpAgAAgAUAMOwCQAC8BAAh-AIBAAAAAf4CQAC8BAAhiQMAAIEFlgMiiwMgALsEACGSA0AA1gQAIZMDAQAAAAGUAwEAuQQAIZYDEACCBQAhlwMQAIIFACGYAxAAggUAIZkDEACCBQAhmgMQAIIFACGbAwEAuQQAIZwDAQC5BAAhnQMBALkEACGeAwEAuQQAIZ8DAQC6BAAhoAMBALkEACECAAAAWAAgJAAAoQgAIAIAAACfCAAgJAAAoAgAIBbnAgAAnggAMOgCAACfCAAQ6QIAAJ4IADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGJAwAAgQWWAyKLAyAAuwQAIZIDQADWBAAhkwMBALkEACGUAwEAuQQAIZYDEACCBQAhlwMQAIIFACGYAxAAggUAIZkDEACCBQAhmgMQAIIFACGbAwEAuQQAIZwDAQC5BAAhnQMBALkEACGeAwEAuQQAIZ8DAQC6BAAhoAMBALkEACEW5wIAAJ4IADDoAgAAnwgAEOkCAACeCAAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhiQMAAIEFlgMiiwMgALsEACGSA0AA1gQAIZMDAQC5BAAhlAMBALkEACGWAxAAggUAIZcDEACCBQAhmAMQAIIFACGZAxAAggUAIZoDEACCBQAhmwMBALkEACGcAwEAuQQAIZ0DAQC5BAAhngMBALkEACGfAwEAugQAIaADAQC5BAAhEuwCQACyBQAh-AIBALMFACH-AkAAsgUAIYkDAADnBZYDIosDIAC9BQAhkgNAANUFACGTAwEAswUAIZYDEADTBQAhlwMQANMFACGYAxAA0wUAIZkDEADTBQAhmgMQANMFACGbAwEAswUAIZwDAQCzBQAhnQMBALMFACGeAwEAswUAIZ8DAQC8BQAhoAMBALMFACEUGQAA6QUAIBsAAOoFACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGJAwAA5wWWAyKLAyAAvQUAIZIDQADVBQAhkwMBALMFACGWAxAA0wUAIZcDEADTBQAhmAMQANMFACGZAxAA0wUAIZoDEADTBQAhmwMBALMFACGcAwEAswUAIZ0DAQCzBQAhngMBALMFACGfAwEAvAUAIaADAQCzBQAhFBkAAIQGACAbAACFBgAg7AJAAAAAAfgCAQAAAAH-AkAAAAABiQMAAACWAwKLAyAAAAABkgNAAAAAAZMDAQAAAAGWAxAAAAABlwMQAAAAAZgDEAAAAAGZAxAAAAABmgMQAAAAAZsDAQAAAAGcAwEAAAABnQMBAAAAAZ4DAQAAAAGfAwEAAAABoAMBAAAAAQYZAAChBgAg7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAZIDQAAAAAECAAAAiQMAICsAAKMIACADAAAADQAgKwAAowgAICwAAKcIACAIAAAADQAgGQAAkwYAICQAAKcIACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhBhkAAJMGACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhDOwCQAAAAAH4AgEAAAAB_gJAAAAAAZIDQAAAAAHAAwEAAAABwQMBAAAAAcIDAQAAAAHDAwEAAAABxAMBAAAAAcUDAQAAAAHGAwEAAAABxwMBAAAAAQIAAAC5AQAgKwAAqAgAIAMAAAALACArAACoCAAgLAAArAgAIA4AAAALACAkAACsCAAg7AJAALIFACH4AgEAswUAIf4CQACyBQAhkgNAANUFACHAAwEAswUAIcEDAQCzBQAhwgMBALMFACHDAwEAvAUAIcQDAQCzBQAhxQMBALMFACHGAwEAswUAIccDAQCzBQAhDOwCQACyBQAh-AIBALMFACH-AkAAsgUAIZIDQADVBQAhwAMBALMFACHBAwEAswUAIcIDAQCzBQAhwwMBALwFACHEAwEAswUAIcUDAQCzBQAhxgMBALMFACHHAwEAswUAIQzsAkAAAAAB-AIBAAAAAf4CQAAAAAHKAwEAAAABywMBAAAAAcwDAQAAAAHNAwEAAAABzgMBAAAAAc8DQAAAAAHQA0AAAAAB0QMBAAAAAdIDAQAAAAECAAAACQAgKwAAuAgAIAMAAAAJACArAAC4CAAgLAAAtwgAIAEkAADgCAAwEQMAANcEACDnAgAArQUAMOgCAAAHABDpAgAArQUAMOwCQAC8BAAh-AIBAAAAAf4CQAC8BAAhlAMBALkEACHKAwEAuQQAIcsDAQC5BAAhzAMBALoEACHNAwEAugQAIc4DAQC6BAAhzwNAANYEACHQA0AA1gQAIdEDAQC6BAAh0gMBALoEACECAAAACQAgJAAAtwgAIAIAAAC1CAAgJAAAtggAIBDnAgAAtAgAMOgCAAC1CAAQ6QIAALQIADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGUAwEAuQQAIcoDAQC5BAAhywMBALkEACHMAwEAugQAIc0DAQC6BAAhzgMBALoEACHPA0AA1gQAIdADQADWBAAh0QMBALoEACHSAwEAugQAIRDnAgAAtAgAMOgCAAC1CAAQ6QIAALQIADDsAkAAvAQAIfgCAQC5BAAh_gJAALwEACGUAwEAuQQAIcoDAQC5BAAhywMBALkEACHMAwEAugQAIc0DAQC6BAAhzgMBALoEACHPA0AA1gQAIdADQADWBAAh0QMBALoEACHSAwEAugQAIQzsAkAAsgUAIfgCAQCzBQAh_gJAALIFACHKAwEAswUAIcsDAQCzBQAhzAMBALwFACHNAwEAvAUAIc4DAQC8BQAhzwNAANUFACHQA0AA1QUAIdEDAQC8BQAh0gMBALwFACEM7AJAALIFACH4AgEAswUAIf4CQACyBQAhygMBALMFACHLAwEAswUAIcwDAQC8BQAhzQMBALwFACHOAwEAvAUAIc8DQADVBQAh0ANAANUFACHRAwEAvAUAIdIDAQC8BQAhDOwCQAAAAAH4AgEAAAAB_gJAAAAAAcoDAQAAAAHLAwEAAAABzAMBAAAAAc0DAQAAAAHOAwEAAAABzwNAAAAAAdADQAAAAAHRAwEAAAAB0gMBAAAAAQfsAkAAAAAB-AIBAAAAAf4CQAAAAAHJA0AAAAAB0wMBAAAAAdQDAQAAAAHVAwEAAAABAgAAAAUAICsAAMQIACADAAAABQAgKwAAxAgAICwAAMMIACABJAAA3wgAMAwDAADXBAAg5wIAAK4FADDoAgAAAwAQ6QIAAK4FADDsAkAAvAQAIfgCAQAAAAH-AkAAvAQAIZQDAQC5BAAhyQNAALwEACHTAwEAAAAB1AMBALoEACHVAwEAugQAIQIAAAAFACAkAADDCAAgAgAAAMEIACAkAADCCAAgC-cCAADACAAw6AIAAMEIABDpAgAAwAgAMOwCQAC8BAAh-AIBALkEACH-AkAAvAQAIZQDAQC5BAAhyQNAALwEACHTAwEAuQQAIdQDAQC6BAAh1QMBALoEACEL5wIAAMAIADDoAgAAwQgAEOkCAADACAAw7AJAALwEACH4AgEAuQQAIf4CQAC8BAAhlAMBALkEACHJA0AAvAQAIdMDAQC5BAAh1AMBALoEACHVAwEAugQAIQfsAkAAsgUAIfgCAQCzBQAh_gJAALIFACHJA0AAsgUAIdMDAQCzBQAh1AMBALwFACHVAwEAvAUAIQfsAkAAsgUAIfgCAQCzBQAh_gJAALIFACHJA0AAsgUAIdMDAQCzBQAh1AMBALwFACHVAwEAvAUAIQfsAkAAAAAB-AIBAAAAAf4CQAAAAAHJA0AAAAAB0wMBAAAAAdQDAQAAAAHVAwEAAAABBCsAALkIADDlAwAAuggAMOcDAAC8CAAg6wMAAL0IADAEKwAArQgAMOUDAACuCAAw5wMAALAIACDrAwAAsQgAMAMrAACoCAAg5QMAAKkIACDrAwAAuQEAIAMrAACjCAAg5QMAAKQIACDrAwAAiQMAIAQrAACXCAAw5QMAAJgIADDnAwAAmggAIOsDAACbCAAwAAADAwAAogYAIJIDAAC4BQAgwwMAALgFACADAwAAogYAIBkAAKMGACCSAwAAuAUAIAAAAAUDAACiBgAgGQAAzwgAIBsAANAIACCSAwAAuAUAIJ8DAAC4BQAgBg8AANMIACAYAACjBgAgHAAAzwgAIB0AANgIACCSAwAAuAUAILADAAC4BQAgCgwAANoIACANAADbCAAgDgAA3AgAIBQAANkIACAWAADMBQAgFwAA3QgAIPsCAAC4BQAgkgMAALgFACC6AwAAuAUAILwDAAC4BQAgAAMKAADMBQAg-wIAALgFACD8AgAAuAUAIAMOAADYCAAgEQAA1wgAIBQAANkIACACDwAA0wgAIBAAANQIACAAAAUIAADaCAAgCQAA3ggAIAoAAL4HACCSAwAAuAUAIL8DAAC4BQAgBwoAAL4HACD7AgAAuAUAIJIDAAC4BQAgogMAALgFACCjAwAAuAUAIKQDAAC4BQAgpQMAALgFACAAAAAH7AJAAAAAAfgCAQAAAAH-AkAAAAAByQNAAAAAAdMDAQAAAAHUAwEAAAAB1QMBAAAAAQzsAkAAAAAB-AIBAAAAAf4CQAAAAAHKAwEAAAABywMBAAAAAcwDAQAAAAHNAwEAAAABzgMBAAAAAc8DQAAAAAHQA0AAAAAB0QMBAAAAAdIDAQAAAAES7AJAAAAAAfgCAQAAAAH-AkAAAAABiQMAAACWAwKLAyAAAAABkgNAAAAAAZMDAQAAAAGWAxAAAAABlwMQAAAAAZgDEAAAAAGZAxAAAAABmgMQAAAAAZsDAQAAAAGcAwEAAAABnQMBAAAAAZ4DAQAAAAGfAwEAAAABoAMBAAAAARAFAADGCAAgBgAAxwgAIAcAAMgIACAeAADJCAAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB_gJAAAAAAYkDAAAA3AMCiwMgAAAAAZIDQAAAAAHWAwEAAAAB1wMgAAAAAdgDAQAAAAHaAwAAANoDAtwDIAAAAAECAAAAAQAgKwAA4ggAIAMAAABeACArAADiCAAgLAAA5ggAIBIAAABeACAFAACTCAAgBgAAlAgAIAcAAJUIACAeAACWCAAgJAAA5ggAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIf4CQACyBQAhiQMAAJEI3AMiiwMgAL0FACGSA0AA1QUAIdYDAQCzBQAh1wMgAL0FACHYAwEAvAUAIdoDAACQCNoDItwDIAC9BQAhEAUAAJMIACAGAACUCAAgBwAAlQgAIB4AAJYIACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH-AkAAsgUAIYkDAACRCNwDIosDIAC9BQAhkgNAANUFACHWAwEAswUAIdcDIAC9BQAh2AMBALwFACHaAwAAkAjaAyLcAyAAvQUAIRAEAADFCAAgBgAAxwgAIAcAAMgIACAeAADJCAAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB_gJAAAAAAYkDAAAA3AMCiwMgAAAAAZIDQAAAAAHWAwEAAAAB1wMgAAAAAdgDAQAAAAHaAwAAANoDAtwDIAAAAAECAAAAAQAgKwAA5wgAIAMAAABeACArAADnCAAgLAAA6wgAIBIAAABeACAEAACSCAAgBgAAlAgAIAcAAJUIACAeAACWCAAgJAAA6wgAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIf4CQACyBQAhiQMAAJEI3AMiiwMgAL0FACGSA0AA1QUAIdYDAQCzBQAh1wMgAL0FACHYAwEAvAUAIdoDAACQCNoDItwDIAC9BQAhEAQAAJIIACAGAACUCAAgBwAAlQgAIB4AAJYIACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH-AkAAsgUAIYkDAACRCNwDIosDIAC9BQAhkgNAANUFACHWAwEAswUAIdcDIAC9BQAh2AMBALwFACHaAwAAkAjaAyLcAyAAvQUAIRAEAADFCAAgBQAAxggAIAcAAMgIACAeAADJCAAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB_gJAAAAAAYkDAAAA3AMCiwMgAAAAAZIDQAAAAAHWAwEAAAAB1wMgAAAAAdgDAQAAAAHaAwAAANoDAtwDIAAAAAECAAAAAQAgKwAA7AgAIAMAAABeACArAADsCAAgLAAA8AgAIBIAAABeACAEAACSCAAgBQAAkwgAIAcAAJUIACAeAACWCAAgJAAA8AgAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIf4CQACyBQAhiQMAAJEI3AMiiwMgAL0FACGSA0AA1QUAIdYDAQCzBQAh1wMgAL0FACHYAwEAvAUAIdoDAACQCNoDItwDIAC9BQAhEAQAAJIIACAFAACTCAAgBwAAlQgAIB4AAJYIACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH-AkAAsgUAIYkDAACRCNwDIosDIAC9BQAhkgNAANUFACHWAwEAswUAIdcDIAC9BQAh2AMBALwFACHaAwAAkAjaAyLcAyAAvQUAIQoIAAD6BwAgCgAA-QcAIOwCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH-AkAAAAABiwMgAAAAAZIDQAAAAAG_AwEAAAABAgAAABYAICsAAPEIACAH7AJAAAAAAfgCAQAAAAH5AgEAAAAB-gIBAAAAAf4CQAAAAAGLAyAAAAABkgNAAAAAAQ3sAkAAAAAB-AIBAAAAAfkCAQAAAAH6AgEAAAAB-wIBAAAAAf4CQAAAAAGJAwAAALwDAosDIAAAAAGSA0AAAAABugMBAAAAAbwDAQAAAAG9AyAAAAABvgMgAAAAAQMAAAATACArAADxCAAgLAAA9wgAIAwAAAATACAIAADgBwAgCgAA4gcAICQAAPcIACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIf4CQACyBQAhiwMgAL0FACGSA0AA1QUAIb8DAQC8BQAhCggAAOAHACAKAADiBwAg7AJAALIFACH4AgEAswUAIfkCAQCzBQAh-gIBALMFACH-AkAAsgUAIYsDIAC9BQAhkgNAANUFACG_AwEAvAUAIQzsAkAAAAAB-AIBAAAAAfkCAQAAAAH6AgEAAAAB-wIBAAAAAf4CQAAAAAGLAyAAAAABkgNAAAAAAaIDAQAAAAGjAwEAAAABpAMBAAAAAaUDAQAAAAECAAAA8QIAICsAAPgIACADAAAAHgAgKwAA-AgAICwAAPwIACAOAAAAHgAgJAAA_AgAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh-wIBALwFACH-AkAAsgUAIYsDIAC9BQAhkgNAANUFACGiAwEAvAUAIaMDAQC8BQAhpAMBALwFACGlAwEAvAUAIQzsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIfsCAQC8BQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhogMBALwFACGjAwEAvAUAIaQDAQC8BQAhpQMBALwFACETDAAAuAcAIA0AANwHACAUAAC6BwAgFgAAuwcAIBcAALwHACDsAkAAAAAB-AIBAAAAAfkCAQAAAAH6AgEAAAAB-wIBAAAAAf4CQAAAAAGJAwAAALwDAosDIAAAAAGSA0AAAAABuQMBAAAAAboDAQAAAAG8AwEAAAABvQMgAAAAAb4DIAAAAAECAAAAGgAgKwAA_QgAIAMAAAAYACArAAD9CAAgLAAAgQkAIBUAAAAYACAMAAC0BgAgDQAA2wcAIBQAALYGACAWAAC3BgAgFwAAuAYAICQAAIEJACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIfsCAQC8BQAh_gJAALIFACGJAwAAsga8AyKLAyAAvQUAIZIDQADVBQAhuQMBALMFACG6AwEAvAUAIbwDAQC8BQAhvQMgAL0FACG-AyAAvQUAIRMMAAC0BgAgDQAA2wcAIBQAALYGACAWAAC3BgAgFwAAuAYAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh-wIBALwFACH-AkAAsgUAIYkDAACyBrwDIosDIAC9BQAhkgNAANUFACG5AwEAswUAIboDAQC8BQAhvAMBALwFACG9AyAAvQUAIb4DIAC9BQAhEwwAALgHACANAADcBwAgDgAAuQcAIBQAALoHACAWAAC7BwAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB-gIBAAAAAfsCAQAAAAH-AkAAAAABiQMAAAC8AwKLAyAAAAABkgNAAAAAAbkDAQAAAAG6AwEAAAABvAMBAAAAAb0DIAAAAAG-AyAAAAABAgAAABoAICsAAIIJACADAAAAGAAgKwAAggkAICwAAIYJACAVAAAAGAAgDAAAtAYAIA0AANsHACAOAAC1BgAgFAAAtgYAIBYAALcGACAkAACGCQAg7AJAALIFACH4AgEAswUAIfkCAQCzBQAh-gIBALMFACH7AgEAvAUAIf4CQACyBQAhiQMAALIGvAMiiwMgAL0FACGSA0AA1QUAIbkDAQCzBQAhugMBALwFACG8AwEAvAUAIb0DIAC9BQAhvgMgAL0FACETDAAAtAYAIA0AANsHACAOAAC1BgAgFAAAtgYAIBYAALcGACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIfsCAQC8BQAh_gJAALIFACGJAwAAsga8AyKLAyAAvQUAIZIDQADVBQAhuQMBALMFACG6AwEAvAUAIbwDAQC8BQAhvQMgAL0FACG-AyAAvQUAIQQPAADQBwAg6gIBAAAAAfgCAQAAAAH5AgEAAAABAgAAAD8AICsAAIcJACADAAAAPQAgKwAAhwkAICwAAIsJACAGAAAAPQAgDwAAzwcAICQAAIsJACDqAgEAswUAIfgCAQCzBQAh-QIBALMFACEEDwAAzwcAIOoCAQCzBQAh-AIBALMFACH5AgEAswUAIQoIAAD6BwAgCQAA-AcAIOwCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH-AkAAAAABiwMgAAAAAZIDQAAAAAG_AwEAAAABAgAAABYAICsAAIwJACAH7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAZADAgAAAAGSA0AAAAABoQMBAAAAAQvsAkAAAAAB-AIBAAAAAf4CQAAAAAGCAwEAAAABiwMgAAAAAY0DAQAAAAGOAwEAAAABjwMQAAAAAZADAgAAAAGRAxAAAAABkgNAAAAAAQURAADLBwAgFAAA8AYAIPgCAQAAAAGtAwEAAAABrgMBAAAAAQIAAAAtACArAACQCQAgAwAAACoAICsAAJAJACAsAACUCQAgBwAAACoAIBEAAMoHACAUAADRBgAgJAAAlAkAIPgCAQCzBQAhrQMBALMFACGuAwEAswUAIQURAADKBwAgFAAA0QYAIPgCAQCzBQAhrQMBALMFACGuAwEAswUAIQGmAwEAAAABC-wCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGOAwEAAAABkgNAAAAAAasDAgAAAAGvAxAAAAABsAMQAAAAAbEDAgAAAAGyA4AAAAABBQ4AAO8GACARAADLBwAg-AIBAAAAAa0DAQAAAAGuAwEAAAABAgAAAC0AICsAAJcJACADAAAAKgAgKwAAlwkAICwAAJsJACAHAAAAKgAgDgAA0AYAIBEAAMoHACAkAACbCQAg-AIBALMFACGtAwEAswUAIa4DAQCzBQAhBQ4AANAGACARAADKBwAg-AIBALMFACGtAwEAswUAIa4DAQCzBQAhDOwCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGSA0AAAAABpgMBAAAAAacDAQAAAAGoAwEAAAABqQMBAAAAAaoDAQAAAAGrAwIAAAABrAMBAAAAAQLrAgEAAAAB7AJAAAAAAQ8PAADXBwAgGAAAtAcAIBwAALUHACDqAgEAAAAB7AJAAAAAAfgCAQAAAAH-AkAAAAABiwMgAAAAAY4DAQAAAAGSA0AAAAABqwMCAAAAAa8DEAAAAAGwAxAAAAABsQMCAAAAAbIDgAAAAAECAAAAJAAgKwAAngkAIAMAAAAiACArAACeCQAgLAAAogkAIBEAAAAiACAPAADWBwAgGAAAkwcAIBwAAJQHACAkAACiCQAg6gIBALMFACHsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIY4DAQCzBQAhkgNAANUFACGrAwIA3QUAIa8DEADTBQAhsAMQAJEHACGxAwIA3QUAIbIDgAAAAAEPDwAA1gcAIBgAAJMHACAcAACUBwAg6gIBALMFACHsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIY4DAQCzBQAhkgNAANUFACGrAwIA3QUAIa8DEADTBQAhsAMQAJEHACGxAwIA3QUAIbIDgAAAAAEBjAMBAAAAARMMAAC4BwAgDQAA3AcAIA4AALkHACAWAAC7BwAgFwAAvAcAIOwCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH7AgEAAAAB_gJAAAAAAYkDAAAAvAMCiwMgAAAAAZIDQAAAAAG5AwEAAAABugMBAAAAAbwDAQAAAAG9AyAAAAABvgMgAAAAAQIAAAAaACArAACkCQAgAwAAABgAICsAAKQJACAsAACoCQAgFQAAABgAIAwAALQGACANAADbBwAgDgAAtQYAIBYAALcGACAXAAC4BgAgJAAAqAkAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh-wIBALwFACH-AkAAsgUAIYkDAACyBrwDIosDIAC9BQAhkgNAANUFACG5AwEAswUAIboDAQC8BQAhvAMBALwFACG9AyAAvQUAIb4DIAC9BQAhEwwAALQGACANAADbBwAgDgAAtQYAIBYAALcGACAXAAC4BgAg7AJAALIFACH4AgEAswUAIfkCAQCzBQAh-gIBALMFACH7AgEAvAUAIf4CQACyBQAhiQMAALIGvAMiiwMgAL0FACGSA0AA1QUAIbkDAQCzBQAhugMBALwFACG8AwEAvAUAIb0DIAC9BQAhvgMgAL0FACEM6gIBAAAAAewCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGSA0AAAAABpwMBAAAAAagDAQAAAAGpAwEAAAABqgMBAAAAAasDAgAAAAGsAwEAAAABAvgCAQAAAAGuAwEAAAABAvgCAQAAAAH5AgEAAAABAwAAABMAICsAAIwJACAsAACuCQAgDAAAABMAIAgAAOAHACAJAADhBwAgJAAArgkAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhvwMBALwFACEKCAAA4AcAIAkAAOEHACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIf4CQACyBQAhiwMgAL0FACGSA0AA1QUAIb8DAQC8BQAhDewCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH7AgEAAAAB_gJAAAAAAYkDAAAAvAMCiwMgAAAAAZIDQAAAAAG5AwEAAAABvAMBAAAAAb0DIAAAAAG-AyAAAAABEAQAAMUIACAFAADGCAAgBgAAxwgAIB4AAMkIACDsAkAAAAAB-AIBAAAAAfkCAQAAAAH-AkAAAAABiQMAAADcAwKLAyAAAAABkgNAAAAAAdYDAQAAAAHXAyAAAAAB2AMBAAAAAdoDAAAA2gMC3AMgAAAAAQIAAAABACArAACwCQAgB-wCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGMAwEAAAABkAMCAAAAAZIDQAAAAAEDAAAAXgAgKwAAsAkAICwAALUJACASAAAAXgAgBAAAkggAIAUAAJMIACAGAACUCAAgHgAAlggAICQAALUJACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH-AkAAsgUAIYkDAACRCNwDIosDIAC9BQAhkgNAANUFACHWAwEAswUAIdcDIAC9BQAh2AMBALwFACHaAwAAkAjaAyLcAyAAvQUAIRAEAACSCAAgBQAAkwgAIAYAAJQIACAeAACWCAAg7AJAALIFACH4AgEAswUAIfkCAQCzBQAh_gJAALIFACGJAwAAkQjcAyKLAyAAvQUAIZIDQADVBQAh1gMBALMFACHXAyAAvQUAIdgDAQC8BQAh2gMAAJAI2gMi3AMgAL0FACEPDwAA1wcAIBwAALUHACAdAAC2BwAg6gIBAAAAAewCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGOAwEAAAABkgNAAAAAAasDAgAAAAGvAxAAAAABsAMQAAAAAbEDAgAAAAGyA4AAAAABAgAAACQAICsAALYJACAHAwAAoAYAIOwCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGSA0AAAAABlAMBAAAAAQIAAACJAwAgKwAAuAkAIAMAAAAiACArAAC2CQAgLAAAvAkAIBEAAAAiACAPAADWBwAgHAAAlAcAIB0AAJUHACAkAAC8CQAg6gIBALMFACHsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIY4DAQCzBQAhkgNAANUFACGrAwIA3QUAIa8DEADTBQAhsAMQAJEHACGxAwIA3QUAIbIDgAAAAAEPDwAA1gcAIBwAAJQHACAdAACVBwAg6gIBALMFACHsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIY4DAQCzBQAhkgNAANUFACGrAwIA3QUAIa8DEADTBQAhsAMQAJEHACGxAwIA3QUAIbIDgAAAAAEDAAAADQAgKwAAuAkAICwAAL8JACAJAAAADQAgAwAAkgYAICQAAL8JACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGLAyAAvQUAIZIDQADVBQAhlAMBALMFACEHAwAAkgYAIOwCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhkgNAANUFACGUAwEAswUAIRAEAADFCAAgBQAAxggAIAYAAMcIACAHAADICAAg7AJAAAAAAfgCAQAAAAH5AgEAAAAB_gJAAAAAAYkDAAAA3AMCiwMgAAAAAZIDQAAAAAHWAwEAAAAB1wMgAAAAAdgDAQAAAAHaAwAAANoDAtwDIAAAAAECAAAAAQAgKwAAwAkAIAvsAkAAAAAB-AIBAAAAAf4CQAAAAAGLAyAAAAABjAMBAAAAAY0DAQAAAAGOAwEAAAABjwMQAAAAAZADAgAAAAGRAxAAAAABkgNAAAAAAQrsAkAAAAAB-AIBAAAAAf4CQAAAAAGEAwAAAIQDAoUDAQAAAAGGAwEAAAABhwMQAAAAAYkDAAAAiQMCigNAAAAAAYsDIAAAAAEDAAAAXgAgKwAAwAkAICwAAMYJACASAAAAXgAgBAAAkggAIAUAAJMIACAGAACUCAAgBwAAlQgAICQAAMYJACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH-AkAAsgUAIYkDAACRCNwDIosDIAC9BQAhkgNAANUFACHWAwEAswUAIdcDIAC9BQAh2AMBALwFACHaAwAAkAjaAyLcAyAAvQUAIRAEAACSCAAgBQAAkwgAIAYAAJQIACAHAACVCAAg7AJAALIFACH4AgEAswUAIfkCAQCzBQAh_gJAALIFACGJAwAAkQjcAyKLAyAAvQUAIZIDQADVBQAh1gMBALMFACHXAyAAvQUAIdgDAQC8BQAh2gMAAJAI2gMi3AMgAL0FACEPDwAA1wcAIBgAALQHACAdAAC2BwAg6gIBAAAAAewCQAAAAAH4AgEAAAAB_gJAAAAAAYsDIAAAAAGOAwEAAAABkgNAAAAAAasDAgAAAAGvAxAAAAABsAMQAAAAAbEDAgAAAAGyA4AAAAABAgAAACQAICsAAMcJACAVAwAAgwYAIBsAAIUGACDsAkAAAAAB-AIBAAAAAf4CQAAAAAGJAwAAAJYDAosDIAAAAAGSA0AAAAABkwMBAAAAAZQDAQAAAAGWAxAAAAABlwMQAAAAAZgDEAAAAAGZAxAAAAABmgMQAAAAAZsDAQAAAAGcAwEAAAABnQMBAAAAAZ4DAQAAAAGfAwEAAAABoAMBAAAAAQIAAABYACArAADJCQAgAwAAACIAICsAAMcJACAsAADNCQAgEQAAACIAIA8AANYHACAYAACTBwAgHQAAlQcAICQAAM0JACDqAgEAswUAIewCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhjgMBALMFACGSA0AA1QUAIasDAgDdBQAhrwMQANMFACGwAxAAkQcAIbEDAgDdBQAhsgOAAAAAAQ8PAADWBwAgGAAAkwcAIB0AAJUHACDqAgEAswUAIewCQACyBQAh-AIBALMFACH-AkAAsgUAIYsDIAC9BQAhjgMBALMFACGSA0AA1QUAIasDAgDdBQAhrwMQANMFACGwAxAAkQcAIbEDAgDdBQAhsgOAAAAAAQMAAABWACArAADJCQAgLAAA0AkAIBcAAABWACADAADoBQAgGwAA6gUAICQAANAJACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGJAwAA5wWWAyKLAyAAvQUAIZIDQADVBQAhkwMBALMFACGUAwEAswUAIZYDEADTBQAhlwMQANMFACGYAxAA0wUAIZkDEADTBQAhmgMQANMFACGbAwEAswUAIZwDAQCzBQAhnQMBALMFACGeAwEAswUAIZ8DAQC8BQAhoAMBALMFACEVAwAA6AUAIBsAAOoFACDsAkAAsgUAIfgCAQCzBQAh_gJAALIFACGJAwAA5wWWAyKLAyAAvQUAIZIDQADVBQAhkwMBALMFACGUAwEAswUAIZYDEADTBQAhlwMQANMFACGYAxAA0wUAIZkDEADTBQAhmgMQANMFACGbAwEAswUAIZwDAQCzBQAhnQMBALMFACGeAwEAswUAIZ8DAQC8BQAhoAMBALMFACEVAwAAgwYAIBkAAIQGACDsAkAAAAAB-AIBAAAAAf4CQAAAAAGJAwAAAJYDAosDIAAAAAGSA0AAAAABkwMBAAAAAZQDAQAAAAGWAxAAAAABlwMQAAAAAZgDEAAAAAGZAxAAAAABmgMQAAAAAZsDAQAAAAGcAwEAAAABnQMBAAAAAZ4DAQAAAAGfAwEAAAABoAMBAAAAAQIAAABYACArAADRCQAgAwAAAFYAICsAANEJACAsAADVCQAgFwAAAFYAIAMAAOgFACAZAADpBQAgJAAA1QkAIOwCQACyBQAh-AIBALMFACH-AkAAsgUAIYkDAADnBZYDIosDIAC9BQAhkgNAANUFACGTAwEAswUAIZQDAQCzBQAhlgMQANMFACGXAxAA0wUAIZgDEADTBQAhmQMQANMFACGaAxAA0wUAIZsDAQCzBQAhnAMBALMFACGdAwEAswUAIZ4DAQCzBQAhnwMBALwFACGgAwEAswUAIRUDAADoBQAgGQAA6QUAIOwCQACyBQAh-AIBALMFACH-AkAAsgUAIYkDAADnBZYDIosDIAC9BQAhkgNAANUFACGTAwEAswUAIZQDAQCzBQAhlgMQANMFACGXAxAA0wUAIZgDEADTBQAhmQMQANMFACGaAxAA0wUAIZsDAQCzBQAhnAMBALMFACGdAwEAswUAIZ4DAQCzBQAhnwMBALwFACGgAwEAswUAIQLqAgEAAAAB7AJAAAAAAQjsAkAAAAAB-AIBAAAAAfkCAQAAAAH6AgEAAAAB-wIBAAAAAfwCAQAAAAH9AiAAAAAB_gJAAAAAAQIAAAD5AwAgKwAA1wkAIBMMAAC4BwAgDQAA3AcAIA4AALkHACAUAAC6BwAgFwAAvAcAIOwCQAAAAAH4AgEAAAAB-QIBAAAAAfoCAQAAAAH7AgEAAAAB_gJAAAAAAYkDAAAAvAMCiwMgAAAAAZIDQAAAAAG5AwEAAAABugMBAAAAAbwDAQAAAAG9AyAAAAABvgMgAAAAAQIAAAAaACArAADZCQAgAwAAAPwDACArAADXCQAgLAAA3QkAIAoAAAD8AwAgJAAA3QkAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh-wIBALwFACH8AgEAvAUAIf0CIAC9BQAh_gJAALIFACEI7AJAALIFACH4AgEAswUAIfkCAQCzBQAh-gIBALMFACH7AgEAvAUAIfwCAQC8BQAh_QIgAL0FACH-AkAAsgUAIQMAAAAYACArAADZCQAgLAAA4AkAIBUAAAAYACAMAAC0BgAgDQAA2wcAIA4AALUGACAUAAC2BgAgFwAAuAYAICQAAOAJACDsAkAAsgUAIfgCAQCzBQAh-QIBALMFACH6AgEAswUAIfsCAQC8BQAh_gJAALIFACGJAwAAsga8AyKLAyAAvQUAIZIDQADVBQAhuQMBALMFACG6AwEAvAUAIbwDAQC8BQAhvQMgAL0FACG-AyAAvQUAIRMMAAC0BgAgDQAA2wcAIA4AALUGACAUAAC2BgAgFwAAuAYAIOwCQACyBQAh-AIBALMFACH5AgEAswUAIfoCAQCzBQAh-wIBALwFACH-AkAAsgUAIYkDAACyBrwDIosDIAC9BQAhkgNAANUFACG5AwEAswUAIboDAQC8BQAhvAMBALwFACG9AyAAvQUAIb4DIAC9BQAhBgQGAgUKAwYMBAcOBQsAHR5ZGAEDAAEBAwABAQMAAQMDAAELABwZEgYCBwAFEgAHBQsAGw8ACBhFBhxJFx1REQcLABYMAAkNHwsOJQcUKQ0WOhMXQA8ECBQJCRcJChsICwAKAgkcAAodAAIKIAgLAAwBCiEAAg8ACBMrDgQLABIOMxERAA8UNA0DCwAQDwAIEC4OARAvAAISAAcTAA4CDjUAFDYAAg8ACBUAFAIKOxMLABUBCjwABA5BABRCABZDABdEAAISAAcaABgEAwABCwAaGUoXG04ZARoAGAIZTwAbUAADGFIAHFMAHVQAARlVAAMEWgAFWwAeXAAAAAADCwAiMQAjMgAkAAAAAwsAIjEAIzIAJAEDAAEBAwABAwsAKTEAKjIAKwAAAAMLACkxACoyACsBAwABAQMAAQMLADAxADEyADIAAAADCwAwMQAxMgAyAAAAAwsAODEAOTIAOgAAAAMLADgxADkyADoBAwABAQMAAQMLAD8xAEAyAEEAAAADCwA_MQBAMgBBAQjbAQkBCOEBCQMLAEYxAEcyAEgAAAADCwBGMQBHMgBIAgwACQ3zAQsCDAAJDfkBCwMLAE0xAE4yAE8AAAADCwBNMQBOMgBPAQ8ACAEPAAgFCwBUMQBXMgBYowEAVaQBAFYAAAAAAAULAFQxAFcyAFijAQBVpAEAVgEPAAgBDwAIAwsAXTEAXjIAXwAAAAMLAF0xAF4yAF8BEQAPAREADwMLAGQxAGUyAGYAAAADCwBkMQBlMgBmAhIABxMADgISAAcTAA4DCwBrMQBsMgBtAAAAAwsAazEAbDIAbQIPAAgT4wIOAg8ACBPpAg4FCwByMQB1MgB2owEAc6QBAHQAAAAAAAULAHIxAHUyAHajAQBzpAEAdAAAAwsAezEAfDIAfQAAAAMLAHsxAHwyAH0BAwABAQMAAQMLAIIBMQCDATIAhAEAAAADCwCCATEAgwEyAIQBAgcABRIABwIHAAUSAAcFCwCJATEAjAEyAI0BowEAigGkAQCLAQAAAAAABQsAiQExAIwBMgCNAaMBAIoBpAEAiwEBAwABAQMAAQULAJIBMQCVATIAlgGjAQCTAaQBAJQBAAAAAAAFCwCSATEAlQEyAJYBowEAkwGkAQCUAQISAAcaABgCEgAHGgAYBQsAmwExAJ4BMgCfAaMBAJwBpAEAnQEAAAAAAAULAJsBMQCeATIAnwGjAQCcAaQBAJ0BARoAGAEaABgFCwCkATEApwEyAKgBowEApQGkAQCmAQAAAAAABQsApAExAKcBMgCoAaMBAKUBpAEApgEAAAMLAK0BMQCuATIArwEAAAADCwCtATEArgEyAK8BAg8ACBUAFAIPAAgVABQDCwC0ATEAtQEyALYBAAAAAwsAtAExALUBMgC2AR8CASBdASFgASJhASNiASVkASZmHidnHyhpASlrHipsIC1tAS5uAS9vHjNyITRzJTV0AjZ1Ajd2Ajh3Ajl4Ajp6Ajt8Hjx9Jj1_Aj6BAR4_ggEnQIMBAkGEAQJChQEeQ4gBKESJASxFigEDRosBA0eMAQNIjQEDSY4BA0qQAQNLkgEeTJMBLU2VAQNOlwEeT5gBLlCZAQNRmgEDUpsBHlOeAS9UnwEzVaEBNFaiATRXpQE0WKYBNFmnATRaqQE0W6sBHlysATVdrgE0XrABHl-xATZgsgE0YbMBNGK0AR5jtwE3ZLgBO2W6AQRmuwEEZ70BBGi-AQRpvwEEasEBBGvDAR5sxAE8bcYBBG7IAR5vyQE9cMoBBHHLAQRyzAEec88BPnTQAUJ10QEJdtIBCXfTAQl41AEJedUBCXrXAQl72QEefNoBQ33dAQl-3wEef-ABRIAB4gEJgQHjAQmCAeQBHoMB5wFFhAHoAUmFAekBCIYB6gEIhwHrAQiIAewBCIkB7QEIigHvAQiLAfEBHowB8gFKjQH1AQiOAfcBHo8B-AFLkAH6AQiRAfsBCJIB_AEekwH_AUyUAYACUJUBgQIHlgGCAgeXAYMCB5gBhAIHmQGFAgeaAYcCB5sBiQIenAGKAlGdAYwCB54BjgIenwGPAlKgAZACB6EBkQIHogGSAh6lAZUCU6YBlgJZpwGXAg-oAZgCD6kBmQIPqgGaAg-rAZsCD6wBnQIPrQGfAh6uAaACWq8BogIPsAGkAh6xAaUCW7IBpgIPswGnAg-0AagCHrUBqwJctgGsAmC3Aa0CDrgBrgIOuQGvAg66AbACDrsBsQIOvAGzAg69AbUCHr4BtgJhvwG4Ag7AAboCHsEBuwJiwgG8Ag7DAb0CDsQBvgIexQHBAmPGAcICZ8cBwwIRyAHEAhHJAcUCEcoBxgIRywHHAhHMAckCEc0BywIezgHMAmjPAc4CEdAB0AIe0QHRAmnSAdICEdMB0wIR1AHUAh7VAdcCatYB2AJu1wHZAg3YAdoCDdkB2wIN2gHcAg3bAd0CDdwB3wIN3QHhAh7eAeICb98B5QIN4AHnAh7hAegCcOIB6gIN4wHrAg3kAewCHuUB7wJx5gHwAnfnAfICC-gB8wIL6QH1AgvqAfYCC-sB9wIL7AH5AgvtAfsCHu4B_AJ47wH-AgvwAYADHvEBgQN58gGCAwvzAYMDC_QBhAMe9QGHA3r2AYgDfvcBigMF-AGLAwX5AY0DBfoBjgMF-wGPAwX8AZEDBf0BkwMe_gGUA3__AZYDBYACmAMegQKZA4ABggKaAwWDApsDBYQCnAMehQKfA4EBhgKgA4UBhwKhAwaIAqIDBokCowMGigKkAwaLAqUDBowCpwMGjQKpAx6OAqoDhgGPAqwDBpACrgMekQKvA4cBkgKwAwaTArEDBpQCsgMelQK1A4gBlgK2A44BlwK3AxiYArgDGJkCuQMYmgK6AxibArsDGJwCvQMYnQK_Ax6eAsADjwGfAsIDGKACxAMeoQLFA5ABogLGAxijAscDGKQCyAMepQLLA5EBpgLMA5cBpwLNAxeoAs4DF6kCzwMXqgLQAxerAtEDF6wC0wMXrQLVAx6uAtYDmAGvAtgDF7AC2gMesQLbA5kBsgLcAxezAt0DF7QC3gMetQLhA5oBtgLiA6ABtwLjAxm4AuQDGbkC5QMZugLmAxm7AucDGbwC6QMZvQLrAx6-AuwDoQG_Au4DGcAC8AMewQLxA6IBwgLyAxnDAvMDGcQC9AMexQL3A6MBxgL4A6kBxwL6AxTIAvsDFMkC_gMUygL_AxTLAoAEFMwCggQUzQKEBB7OAoUEqgHPAocEFNACiQQe0QKKBKsB0gKLBBTTAowEFNQCjQQe1QKQBKwB1gKRBLAB1wKSBBPYApMEE9kClAQT2gKVBBPbApYEE9wCmAQT3QKaBB7eApsEsQHfAp0EE-ACnwQe4QKgBLIB4gKhBBPjAqIEE-QCowQe5QKmBLMB5gKnBLcB"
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
  BrandScalarFieldEnum: () => BrandScalarFieldEnum,
  CartItemScalarFieldEnum: () => CartItemScalarFieldEnum,
  CartScalarFieldEnum: () => CartScalarFieldEnum,
  CategoryScalarFieldEnum: () => CategoryScalarFieldEnum,
  CollectionScalarFieldEnum: () => CollectionScalarFieldEnum,
  DbNull: () => DbNull2,
  Decimal: () => Decimal2,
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
  OrderItem: "OrderItem",
  Payment: "Payment",
  Collection: "Collection",
  ProductCollection: "ProductCollection"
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
import { Router as Router10 } from "express";

// src/app/modules/auth/auth.routes.ts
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

// src/app/modules/auth/auth.controller.ts
import status9 from "http-status";

// src/lib/auth.ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { bearer } from "better-auth/plugins";
import { emailOTP } from "better-auth/plugins/email-otp";

// src/app/utils/email.ts
import ejs from "ejs";
import status7 from "http-status";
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
      status7.INTERNAL_SERVER_ERROR,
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
import status8 from "http-status";
var registerUser = async (payload) => {
  const { name, email, password } = payload;
  const isUserExist = await prisma.user.findUnique({
    where: {
      email
    }
  });
  if (isUserExist) {
    throw new AppError_default(status8.BAD_REQUEST, "User already exists");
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
    throw new AppError_default(status8.FORBIDDEN, "User is banned");
  }
  if (data.user.isDeleted || data.user.status === UserStatus.INACTIVE) {
    throw new AppError_default(status8.NOT_FOUND, "User is deleted");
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
    throw new AppError_default(status8.NOT_FOUND, "User not found");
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
    throw new AppError_default(status8.UNAUTHORIZED, "Invalid session token");
  }
  const verifiedRefreshToken = jwtUtils.verifyToken(
    refreshToken,
    envVars.REFRESH_TOKEN_SECRET
  );
  if (!verifiedRefreshToken.success && verifiedRefreshToken.error) {
    throw new AppError_default(status8.UNAUTHORIZED, "Invalid refresh token");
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
    throw new AppError_default(status8.UNAUTHORIZED, "Invalid Session Token");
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
    throw new AppError_default(status8.NOT_FOUND, "User not found");
  }
  if (!isUserExist.emailVerified) {
    throw new AppError_default(status8.BAD_REQUEST, "Email not verified!");
  }
  if (isUserExist.isDeleted || isUserExist.status === UserStatus.INACTIVE) {
    throw new AppError_default(status8.NOT_FOUND, "User not found");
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
    throw new AppError_default(status8.NOT_FOUND, "User not found");
  }
  if (!isUserExist.emailVerified) {
    throw new AppError_default(status8.BAD_REQUEST, "Email not verified");
  }
  if (isUserExist.isDeleted || isUserExist.status === UserStatus.INACTIVE) {
    throw new AppError_default(status8.NOT_FOUND, "User not found");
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
    httpStatusCode: status9.CREATED,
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
    httpStatusCode: status9.OK,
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
    httpStatusCode: status9.OK,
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
    throw new AppError_default(status9.UNAUTHORIZED, "No session token found");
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
    httpStatusCode: status9.OK,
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
    httpStatusCode: status9.OK,
    success: true,
    message: "User logged out successfully",
    data: result
  });
});
var forgetPassword2 = catchAsync(async (req, res) => {
  const { email } = req.body;
  await AuthService.forgetPassword(email);
  sendResponse(res, {
    httpStatusCode: status9.OK,
    success: true,
    message: "Passwrd reset OTP sent to email successfully"
  });
});
var resetPassword2 = catchAsync(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  await AuthService.resetPassword(email, otp, newPassword);
  sendResponse(res, {
    httpStatusCode: status9.OK,
    success: true,
    message: "Password reset successfully"
  });
});
var getMe2 = catchAsync(async (req, res) => {
  const user = req.user;
  console.log({ user });
  const result = await AuthService.getMe(user);
  sendResponse(res, {
    httpStatusCode: status9.OK,
    success: true,
    message: "User profile fetched successfully",
    data: result
  });
});
var getNewToken2 = catchAsync(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  const betterAuthSessionToken = req.cookies["better-auth.session_token"];
  if (!refreshToken) {
    throw new AppError_default(status9.UNAUTHORIZED, "Refresh token is missing");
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
    httpStatusCode: status9.OK,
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
var router = Router();
router.post("/register", AuthController.registerUser);
router.post("/login", AuthController.loginUser);
router.get(
  "/me",
  checkAuth(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR),
  AuthController.getMe
);
router.post("/refresh-token", AuthController.getNewToken);
router.post(
  "/change-password",
  checkAuth(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR),
  AuthController.changePassword
);
router.post(
  "/logout",
  checkAuth(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR),
  AuthController.logoutUser
);
router.post("/verify-email", AuthController.verifyEmail);
router.post("/forget-password", AuthController.forgetPassword);
router.post("/reset-password", AuthController.resetPassword);
router.get("/login/google", AuthController.googleLogin);
router.get("/google/success", AuthController.googleLoginSuccess);
router.get("/oauth/error", AuthController.handleOAuthError);
var AuthRoutes = router;

// src/app/modules/address/address.routes.ts
import { Router as Router2 } from "express";

// src/app/modules/address/address.controller.ts
import status11 from "http-status";

// src/app/modules/address/address.services.ts
import status10 from "http-status";
var getAddresss = async (userId) => {
  const address = await prisma.address.findFirst({
    where: {
      userId,
      deletedAt: null
    }
  });
  if (!address) {
    throw new AppError_default(status10.NOT_FOUND, "Address not found");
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
      status10.CONFLICT,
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
    throw new AppError_default(status10.NOT_FOUND, "Address not found");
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
    throw new AppError_default(status10.NOT_FOUND, "Address not found");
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
    throw new AppError_default(status11.NOT_FOUND, "User not found");
  }
  const result = await AddressService.getAddresss(userId);
  sendResponse(res, {
    httpStatusCode: status11.OK,
    success: true,
    message: "Address retrieved successfully",
    data: result
  });
});
var createAddress = catchAsync(async (req, res) => {
  const payload = createAddressSchema.parse(req.body);
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status11.NOT_FOUND, "User not found");
  }
  const result = await AddressService.createAddresss(userId, payload);
  sendResponse(res, {
    httpStatusCode: status11.CREATED,
    success: true,
    message: "Address created successfully",
    data: result
  });
});
var updateAddress = catchAsync(async (req, res) => {
  const payload = updateAddressSchema.parse(req.body);
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status11.NOT_FOUND, "User not found");
  }
  const result = await AddressService.updateAddresss(userId, payload);
  sendResponse(res, {
    httpStatusCode: status11.OK,
    success: true,
    message: "Address updated successfully",
    data: result
  });
});
var deleteAddress = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status11.NOT_FOUND, "User not found");
  }
  const result = await AddressService.deleteAddresss(userId);
  sendResponse(res, {
    httpStatusCode: status11.OK,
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
var router2 = Router2();
router2.get(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  AddressController.getAddress
);
router2.post(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  AddressController.createAddress
);
router2.patch(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  AddressController.updateAddress
);
router2.delete(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  AddressController.deleteAddress
);
var AddressRoutes = router2;

// src/app/modules/admin/admin.routes.ts
import { Router as Router3 } from "express";

// src/app/modules/admin/admin.controller.ts
import status13 from "http-status";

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

// src/app/modules/orders/orders.service.ts
import { randomUUID } from "crypto";
import status12 from "http-status";
var createOrder = async (userId, payload) => {
  return prisma.$transaction(async (transaction) => {
    const address = await transaction.address.findUnique({
      where: { userId }
    });
    if (!address || address.deletedAt !== null) {
      throw new AppError_default(
        status12.BAD_REQUEST,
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
      throw new AppError_default(status12.BAD_REQUEST, "Your cart is empty.");
    }
    for (const item of cart.items) {
      if (item.variant.isDeleted || item.variant.product.isDeleted || item.variant.product.status !== "ACTIVE") {
        throw new AppError_default(
          status12.BAD_REQUEST,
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
    const subtotal = subtotalCents / 100;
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
          status12.CONFLICT,
          `Insufficient stock for ${item.variant.product.name}.`
        );
      }
    }
    const order = await transaction.order.create({
      data: {
        orderNumber: `ORD-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`,
        userId,
        subtotal,
        grandTotal: subtotal,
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
            amount: subtotal
          }
        }
      },
      include: {
        items: true,
        payments: true
      }
    });
    await transaction.cartItem.deleteMany({
      where: { cartId: cart.id }
    });
    return order;
  });
};
var getOrders = async (userId) => {
  return prisma.order.findMany({
    where: {
      userId,
      isDeleted: false
    },
    include: {
      items: true,
      payments: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });
};
var getOrder = async (userId, orderId) => {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      userId,
      isDeleted: false
    },
    include: {
      items: true,
      payments: true
    }
  });
  if (!order) {
    throw new AppError_default(status12.NOT_FOUND, "Order not found.");
  }
  return order;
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
      throw new AppError_default(status12.NOT_FOUND, "Order not found.");
    }
    if (order.status !== "PENDING") {
      throw new AppError_default(
        status12.CONFLICT,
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
        status12.CONFLICT,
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
        status12.CONFLICT,
        "This order can no longer be cancelled."
      );
    }
    for (const item of order.items) {
      const restoredVariant = await transaction.productVariant.updateMany({
        where: { id: item.variantId },
        data: {
          stockQuantity: { increment: item.quantity }
        }
      });
      if (restoredVariant.count !== 1) {
        throw new AppError_default(
          status12.CONFLICT,
          "Unable to restore inventory for this order."
        );
      }
    }
    return transaction.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        items: true,
        payments: true
      }
    });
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
  return queryBuilder.search().filter().where({ isDeleted: false }).include({
    _count: {
      select: {
        orders: true
      }
    }
  }).paginate().sort().fields().execute();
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
  return queryBuilder.search().filter().where({ isDeleted: false }).include({
    user: {
      select: {
        id: true,
        name: true,
        email: true
      }
    },
    items: {
      where: { isDeleted: false }
    },
    payments: {
      where: { isDeleted: false }
    }
  }).paginate().sort().fields().execute();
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
    return prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        items: true,
        payments: true
      }
    });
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
  return prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      items: true,
      payments: true
    }
  });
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
    Object.values(OrderStatus).map((status21) => [
      status21,
      groupedOrders.find((group) => group.status === status21)?._count._all ?? 0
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
    httpStatusCode: status13.OK,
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
    httpStatusCode: status13.OK,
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
    httpStatusCode: status13.OK,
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
    httpStatusCode: status13.OK,
    success: true,
    message: "Order status updated successfully.",
    data: result
  });
});
var getDashboardStats2 = catchAsync(async (_req, res) => {
  const result = await AdminServices.getDashboardStats();
  sendResponse(res, {
    httpStatusCode: status13.OK,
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
var router3 = Router3();
router3.use(checkAuth(UserRole.ADMIN));
router3.get("/users", AdminController.getAllUsers);
router3.patch("/users/:userId", AdminController.updateUser);
router3.get("/orders", AdminController.getAllOrders);
router3.patch("/orders/:orderId/status", AdminController.updateOrderStatus);
router3.get("/dashboard", AdminController.getDashboardStats);
var AdminRoutes = router3;

// src/app/modules/brand/brand.routes.ts
import { Router as Router4 } from "express";

// src/app/middleware/upload.ts
import multer from "multer";
var upload = multer({
  storage: multer.memoryStorage()
});

// src/app/modules/brand/brand.controller.ts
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
  getBrandbyId,
  createBrand,
  updateBrand,
  deleteBrand,
  restoreBrand
};

// src/app/modules/brand/brand.validation.ts
import { z as z4 } from "zod";
var createBrandSchema = z4.object({
  name: z4.string().trim().min(1, "Brand name is required"),
  slug: z4.string().trim().min(1, "Brand slug is required"),
  description: z4.string().optional()
});
var updateBrandSchema = z4.object({
  name: z4.string().trim().optional(),
  slug: z4.string().trim().optional(),
  description: z4.string().optional()
});

// src/app/modules/brand/brand.controller.ts
var getAllBrand2 = catchAsync(async (req, res) => {
  const query = req.query;
  const result = await BrandServices.getAllBrand(query);
  sendResponse(res, {
    httpStatusCode: status14.OK,
    success: true,
    message: "Brands fetched successfully",
    data: result.data,
    meta: result.meta
  });
});
var getBrandById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await BrandServices.getBrandbyId(id);
  sendResponse(res, {
    httpStatusCode: status14.OK,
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
    httpStatusCode: status14.OK,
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
    httpStatusCode: status14.OK,
    success: true,
    message: "Brand updated successfully",
    data: result
  });
});
var deleteBrand2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await BrandServices.deleteBrand(id);
  sendResponse(res, {
    httpStatusCode: status14.OK,
    success: true,
    message: "Brand deleted successfully",
    data: result
  });
});
var restoreBrand2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await BrandServices.restoreBrand(id);
  sendResponse(res, {
    httpStatusCode: status14.OK,
    success: true,
    message: "Brand restored successfully",
    data: result
  });
});
var BrandController = {
  getAllBrand: getAllBrand2,
  getBrandById,
  createBrand: createBrand2,
  updateBrand: updateBrand2,
  deleteBrand: deleteBrand2,
  restoreBrand: restoreBrand2
};

// src/app/modules/brand/brand.routes.ts
var router4 = Router4();
router4.get("/", BrandController.getAllBrand);
router4.get("/:id", BrandController.getBrandById);
router4.post(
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
router4.patch(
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
router4.delete("/:id", checkAuth(UserRole.ADMIN), BrandController.deleteBrand);
router4.patch(
  "/restore/:id",
  checkAuth(UserRole.ADMIN),
  BrandController.restoreBrand
);
var BrandRoutes = router4;

// src/app/modules/cart/cart.routes.ts
import { Router as Router5 } from "express";

// src/app/modules/cart/cart.controller.ts
import status16 from "http-status";

// src/app/modules/cart/cart.services.ts
import status15 from "http-status";
var getCart = async (userId) => {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          variant: {
            include: {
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
  return { ...cart, subtotal };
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
    throw new AppError_default(status15.NOT_FOUND, "Product not available.");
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
      status15.BAD_REQUEST,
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
    throw new AppError_default(status15.NOT_FOUND, "Cart item not found.");
  }
  if (quantity > item.variant.stockQuantity) {
    throw new AppError_default(
      status15.BAD_REQUEST,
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
    throw new AppError_default(status15.NOT_FOUND, "Cart item not found.");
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
import { z as z5 } from "zod";
var addItemSchema = z5.object({
  variantId: z5.string().min(1, "variantId is required"),
  quantity: z5.number().int().min(1)
});
var updateQuantitySchema = z5.object({
  quantity: z5.number().int().min(1)
});

// src/app/modules/cart/cart.controller.ts
var getCart2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status16.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.getCart(userId);
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Cart retrieved successfully",
    data: result
  });
});
var addItem2 = catchAsync(async (req, res) => {
  const payload = addItemSchema.parse(req.body);
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status16.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.addItem(userId, payload);
  sendResponse(res, {
    httpStatusCode: status16.CREATED,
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
    throw new AppError_default(status16.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.updateItemQuantity(
    userId,
    itemId,
    quantity
  );
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Cart item updated",
    data: result
  });
});
var removeItem2 = catchAsync(async (req, res) => {
  const { itemId } = req.params;
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status16.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.removeItem(userId, itemId);
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Item removed from cart",
    data: result
  });
});
var clearCart2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status16.NOT_FOUND, "User Not found");
  }
  const result = await CartServices.clearCart(userId);
  sendResponse(res, {
    httpStatusCode: status16.OK,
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
var router5 = Router5();
router5.get(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CartControllers.getCart
);
router5.post(
  "/items",
  checkAuth(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR),
  CartControllers.addItem
);
router5.patch(
  "/items/:itemId",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CartControllers.updateItemQuantity
);
router5.delete(
  "/items/:itemId",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CartControllers.removeItem
);
router5.delete(
  "/",
  checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
  CartControllers.clearCart
);
var CartRoutes = router5;

// src/app/modules/categories/categories.routes.ts
import { Router as Router6 } from "express";

// src/app/modules/categories/categories.controller.ts
import status17 from "http-status";

// src/app/modules/categories/categories.constant.ts
var categorySearchableFields = [
  "name",
  "slug",
  "children.name",
  "children.slug"
];
var categoryFilterableFields = [];
var categoryIncludeConfig = {
  children: true
};

// src/app/modules/categories/categories.services.ts
var getAllCategory = async (query) => {
  const queryBuilder = new QueryBuilder(prisma.category, query, {
    searchableFields: categorySearchableFields,
    filterableFields: categoryFilterableFields
  });
  const result = await queryBuilder.search().filter().where({
    isDeleted: false,
    parentId: null
  }).dynamicInclude(categoryIncludeConfig, ["children"]).paginate().sort().fields().execute();
  return result;
};
var getCategoryById = async (id) => {
  const result = prisma.category.findFirst({
    where: {
      id,
      isDeleted: false
    },
    include: {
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
  if (!result) {
    throw new AppError_default(404, "Category not found");
  }
  return result;
};
var createCategory = async (payload) => {
  const { parentId, slug, name } = payload;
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
      parentId: parentId || null
    }
  });
  return category;
};
var updateCategory = async (id, payload) => {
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
  const updatedCategory = await prisma.category.update({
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
      }
    }
  });
  return updatedCategory;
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
var CategoryService = {
  getAllCategory,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  restoreCategory
};

// src/app/modules/categories/categories.validation.ts
import { z as z6 } from "zod";
var createCategorySchema = z6.object({
  name: z6.string().trim().min(1, "Category name is required"),
  slug: z6.string().trim().min(1, "Category slug is required"),
  parentId: z6.string().optional()
});
var updateCategorySchema = z6.object({
  name: z6.string().trim().optional(),
  slug: z6.string().trim().optional(),
  parentId: z6.string().optional()
});

// src/app/modules/categories/categories.controller.ts
var getAllCategory2 = catchAsync(async (req, res) => {
  const query = req.query;
  const result = await CategoryService.getAllCategory(query);
  sendResponse(res, {
    httpStatusCode: status17.OK,
    success: true,
    message: "Categories fetched successfully",
    data: result.data,
    meta: result.meta
  });
});
var getCategoryById2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await CategoryService.getCategoryById(id);
  sendResponse(res, {
    httpStatusCode: status17.OK,
    success: true,
    message: "Category by Id fetched successfully",
    data: result
  });
});
var createCategory2 = catchAsync(async (req, res) => {
  const payload = createCategorySchema.parse(req.body);
  const result = await CategoryService.createCategory(payload);
  sendResponse(res, {
    httpStatusCode: status17.CREATED,
    success: true,
    message: "Category Created successfully",
    data: result
  });
});
var updateCategory2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const payload = updateCategorySchema.parse(req.body);
  const result = await CategoryService.updateCategory(id, payload);
  sendResponse(res, {
    httpStatusCode: status17.OK,
    success: true,
    message: "Category Updated Successfully",
    data: result
  });
});
var deleteCategory2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await CategoryService.deleteCategory(id);
  sendResponse(res, {
    httpStatusCode: status17.OK,
    success: true,
    message: "Category Deleted Successfully",
    data: result
  });
});
var restoreCategory2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await CategoryService.restoreCategory(id);
  sendResponse(res, {
    httpStatusCode: status17.OK,
    success: true,
    message: "Category Restored Successfully",
    data: result
  });
});
var CategoryController = {
  getAllCategory: getAllCategory2,
  getCategoryById: getCategoryById2,
  createCategory: createCategory2,
  updateCategory: updateCategory2,
  deleteCategory: deleteCategory2,
  restoreCategory: restoreCategory2
};

// src/app/modules/categories/categories.routes.ts
var router6 = Router6();
router6.get("/", checkAuth(UserRole.ADMIN), CategoryController.getAllCategory);
router6.get(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.getCategoryById
);
router6.post("/", checkAuth(UserRole.ADMIN), CategoryController.createCategory);
router6.patch(
  "/restore/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.restoreCategory
);
router6.patch(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.updateCategory
);
router6.delete(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CategoryController.deleteCategory
);
var CategoryRoutes = router6;

// src/app/modules/collection/collection.routes.ts
import { Router as Router7 } from "express";

// src/app/modules/collection/collection.controller.ts
import status18 from "http-status";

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
            take: 1
          },
          variants: {
            where: { isDeleted: false },
            orderBy: { position: "asc" }
          }
        }
      }
    }
  }
};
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
  return collection;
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
  createCollection,
  updateCollection,
  deleteCollection,
  addProductsToCollection,
  removeProductFromCollection
};

// src/app/modules/collection/collection.validation.ts
import { z as z7 } from "zod";
var createCollectionSchema = z7.object({
  name: z7.string().trim().min(1, "Collection name is required").max(100),
  slug: z7.string().trim().min(1, "Collection slug is required").max(120),
  description: z7.string().trim().nullable().optional(),
  imageUrl: z7.string().url().nullable().optional(),
  isActive: z7.boolean().optional()
});
var updateCollectionSchema = z7.object({
  name: z7.string().trim().min(1).max(100).optional(),
  slug: z7.string().trim().min(1).max(120).optional(),
  description: z7.string().trim().nullable().optional(),
  imageUrl: z7.string().url().nullable().optional(),
  isActive: z7.boolean().optional()
}).refine((payload) => Object.keys(payload).length > 0, {
  message: "At least one collection field must be provided."
});
var addCollectionProductsSchema = z7.object({
  productIds: z7.array(z7.string().uuid()).min(1)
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
    httpStatusCode: status18.OK,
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
      httpStatusCode: status18.OK,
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
    httpStatusCode: status18.OK,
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
      httpStatusCode: status18.OK,
      success: true,
      message: "Collection retrieved successfully.",
      data: result
    });
  }
);
var getCollectionProducts2 = catchAsync(
  async (req, res) => {
    const result = await CollectionService.getCollectionProducts(
      req.params.id
    );
    sendResponse(res, {
      httpStatusCode: status18.OK,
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
    httpStatusCode: status18.CREATED,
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
    httpStatusCode: status18.OK,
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
    httpStatusCode: status18.OK,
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
      httpStatusCode: status18.OK,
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
      httpStatusCode: status18.OK,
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
  createCollection: createCollection2,
  updateCollection: updateCollection2,
  deleteCollection: deleteCollection2,
  addProductsToCollection: addProductsToCollection2,
  removeProductFromCollection: removeProductFromCollection2
};

// src/app/modules/collection/collection.routes.ts
var router7 = Router7();
router7.get("/", CollectionController.getAllCollections);
router7.get(
  "/admin/all",
  checkAuth(UserRole.ADMIN),
  CollectionController.getAllCollectionsForAdmin
);
router7.get(
  "/admin/:id",
  checkAuth(UserRole.ADMIN),
  CollectionController.getCollectionByIdForAdmin
);
router7.get("/:id/products", CollectionController.getCollectionProducts);
router7.get("/:id", CollectionController.getCollectionById);
router7.post(
  "/",
  checkAuth(UserRole.ADMIN),
  CollectionController.createCollection
);
router7.post(
  "/:id/products",
  checkAuth(UserRole.ADMIN),
  CollectionController.addProductsToCollection
);
router7.patch(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CollectionController.updateCollection
);
router7.delete(
  "/:id/products/:productId",
  checkAuth(UserRole.ADMIN),
  CollectionController.removeProductFromCollection
);
router7.delete(
  "/:id",
  checkAuth(UserRole.ADMIN),
  CollectionController.deleteCollection
);
var CollectionRoutes = router7;

// src/app/modules/orders/orders.routes.ts
import { Router as Router8 } from "express";

// src/app/modules/orders/orders.controller.ts
import status19 from "http-status";

// src/app/modules/orders/orders.validation.ts
import { z as z8 } from "zod";
var createOrderSchema = z8.object({
  paymentMethod: z8.enum(PaymentMethod)
});

// src/app/modules/orders/orders.controller.ts
var createOrder2 = catchAsync(async (req, res) => {
  const payload = createOrderSchema.parse(req.body);
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status19.NOT_FOUND, "User not found.");
  }
  const result = await OrdersService.createOrder(userId, payload);
  sendResponse(res, {
    httpStatusCode: status19.CREATED,
    success: true,
    message: "Order created successfully.",
    data: result
  });
});
var getOrders2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status19.NOT_FOUND, "User not found.");
  }
  const result = await OrdersService.getOrders(userId);
  sendResponse(res, {
    httpStatusCode: status19.OK,
    success: true,
    message: "Orders retrieved successfully.",
    data: result
  });
});
var getOrder2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status19.NOT_FOUND, "User not found.");
  }
  const result = await OrdersService.getOrder(
    userId,
    req.params.orderId
  );
  sendResponse(res, {
    httpStatusCode: status19.OK,
    success: true,
    message: "Order retrieved successfully.",
    data: result
  });
});
var cancelOrder2 = catchAsync(async (req, res) => {
  const { userId } = req.user;
  if (!userId) {
    throw new AppError_default(status19.NOT_FOUND, "User not found.");
  }
  const result = await OrdersService.cancelOrder(
    userId,
    req.params.orderId
  );
  sendResponse(res, {
    httpStatusCode: status19.OK,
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
var router8 = Router8();
var authenticateUser = checkAuth(
  UserRole.USER,
  UserRole.ADMIN,
  UserRole.MODERATOR
);
router8.post("/", authenticateUser, OrdersController.createOrder);
router8.get("/", authenticateUser, OrdersController.getOrders);
router8.patch(
  "/:orderId/cancel",
  authenticateUser,
  OrdersController.cancelOrder
);
router8.get("/:orderId", authenticateUser, OrdersController.getOrder);
var OrdersRoutes = router8;

// src/app/modules/product/product.routes.ts
import { Router as Router9 } from "express";

// src/app/modules/product/product.controller.ts
import status20 from "http-status";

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
        inStock: product.variants.some((v) => v.stockQuantity > 0),
        isSingleVariant: product.variants.length === 1,
        variantCount: product.variants.length,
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
    const { name, slug, description, categoryId, brandId, status: status21 } = payload;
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
            status: status21,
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
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct
};

// src/app/modules/product/product.validation.ts
import { z as z9 } from "zod";
var productOptionSchema = z9.object({
  name: z9.string().trim().min(1, "Option name is required"),
  values: z9.array(
    z9.string().trim().min(1, "Option value is required")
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
var productVariantSchema = z9.object({
  sku: z9.string().trim().min(1, "SKU is required"),
  price: z9.coerce.number().positive("Price must be greater than 0"),
  compareAtPrice: z9.coerce.number().positive("Compare at price must be greater than 0").nullable().optional(),
  stockQuantity: z9.coerce.number().int("Stock quantity must be an integer").min(0, "Stock quantity cannot be negative").default(0),
  attributes: z9.record(z9.string(), z9.string()).default({}),
  position: z9.coerce.number().int().min(0).default(0),
  // Selected values for this variant.
  // Example: { Color: "Black", Size: "M" }
  optionValues: z9.record(z9.string(), z9.string()).default({})
});
var productImageSchema = z9.object({
  url: z9.string().url("Invalid image URL"),
  urlName: z9.string().trim().min(1, "Image name is required"),
  publicId: z9.string().trim().min(1, "Image public ID is required"),
  type: z9.string().trim().min(1, "Image type is required"),
  position: z9.coerce.number().int().min(0).default(0),
  // Optional assignment to an option value.
  // Used during creation before OptionValue IDs exist.
  optionName: z9.string().trim().min(1).optional(),
  optionValue: z9.string().trim().min(1).optional(),
  // Optional grouping label.
  groupValue: z9.string().trim().nullable().optional()
}).superRefine((image, ctx) => {
  if (Boolean(image.optionName) !== Boolean(image.optionValue)) {
    ctx.addIssue({
      code: "custom",
      message: "Option name and option value must be provided together",
      path: ["optionValue"]
    });
  }
});
var createProductSchema = z9.object({
  name: z9.string().trim().min(1, "Product name is required"),
  slug: z9.string().trim().min(1, "Product slug is required"),
  description: z9.string().trim().nullable().optional(),
  categoryId: z9.string().uuid("Invalid category ID"),
  brandId: z9.string().uuid("Invalid brand ID").nullable().optional(),
  status: z9.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("DRAFT"),
  options: z9.array(productOptionSchema).default([]),
  variants: z9.array(productVariantSchema).default([]),
  images: z9.array(productImageSchema).default([]),
  // for non-variant products
  sku: z9.string().trim().min(1, "SKU is required").optional(),
  price: z9.coerce.number().positive("Price must be greater than 0").optional(),
  compareAtPrice: z9.coerce.number().positive("Compare at price must be greater than 0").nullable().optional(),
  stockQuantity: z9.coerce.number().int("Stock quantity must be an integer").min(0, "Stock quantity cannot be negative").optional(),
  attributes: z9.record(z9.string(), z9.string()).optional()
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
var updateProductSchema = z9.object({
  name: z9.string().trim().min(1).optional(),
  slug: z9.string().trim().min(1).optional(),
  description: z9.string().trim().nullable().optional(),
  categoryId: z9.string().uuid().optional(),
  brandId: z9.string().uuid().nullable().optional(),
  status: z9.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  // Existing options and values should be updated
  // through an explicit nested update strategy.
  options: z9.array(
    z9.object({
      id: z9.string().uuid().optional(),
      name: z9.string().trim().min(1),
      values: z9.array(
        z9.object({
          id: z9.string().optional(),
          value: z9.string().trim().min(1)
        })
      ).optional()
    })
  ).optional(),
  // Variants are matched by SKU.
  variants: z9.array(
    z9.object({
      sku: z9.string().trim().min(1),
      price: z9.coerce.number().positive().optional(),
      compareAtPrice: z9.coerce.number().positive().nullable().optional(),
      stockQuantity: z9.coerce.number().int().min(0).optional(),
      attributes: z9.record(z9.string(), z9.string()).optional(),
      position: z9.coerce.number().int().min(0).optional()
    })
  ).optional(),
  images: z9.array(
    z9.object({
      id: z9.string().uuid().optional(),
      url: z9.string().url().optional(),
      urlName: z9.string().trim().min(1).optional(),
      publicId: z9.string().trim().min(1).optional(),
      type: z9.string().trim().min(1).optional(),
      position: z9.coerce.number().int().min(0).optional(),
      optionValueId: z9.string().optional().nullable(),
      groupValue: z9.string().nullable().optional(),
      isDeleted: z9.boolean().optional()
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
    httpStatusCode: status20.OK,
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
      httpStatusCode: status20.OK,
      success: true,
      message: "Products retrieved successfully",
      data: result.data,
      meta: result.meta
    });
  }
);
var getProductById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await ProductServices.getProductsById(id);
  sendResponse(res, {
    httpStatusCode: status20.OK,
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
      status20.BAD_REQUEST,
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
        status20.BAD_REQUEST,
        `Unexpected file field "${field}".`
      );
    }
    (files[field] ?? (files[field] = [])).push(file);
  }
  const result = await ProductServices.createProduct(payload, files);
  sendResponse(res, {
    httpStatusCode: status20.CREATED,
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
      status20.BAD_REQUEST,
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
        status20.BAD_REQUEST,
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
    httpStatusCode: status20.OK,
    success: true,
    message: "Product updated successfully",
    data: result
  });
});
var deleteProduct2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await ProductServices.deleteProduct(id);
  sendResponse(res, {
    httpStatusCode: status20.OK,
    success: true,
    message: "Product deleted successfully",
    data: result
  });
});
var restoreProduct2 = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await ProductServices.restoreProduct(id);
  sendResponse(res, {
    httpStatusCode: status20.OK,
    success: true,
    message: "Product restored successfully",
    data: result
  });
});
var ProductController = {
  getAllProducts: getAllProducts2,
  getAllProductsForAdmin,
  getProductById,
  createProduct: createProduct2,
  updateProduct: updateProduct2,
  deleteProduct: deleteProduct2,
  restoreProduct: restoreProduct2
};

// src/app/modules/product/product.routes.ts
var router9 = Router9();
router9.get("/", ProductController.getAllProducts);
router9.get(
  "/admin/all",
  checkAuth(UserRole.ADMIN),
  ProductController.getAllProductsForAdmin
);
router9.get("/:id", ProductController.getProductById);
router9.post("/", upload.any(), ProductController.createProduct);
router9.patch(
  "/:id",
  checkAuth(UserRole.ADMIN),
  upload.any(),
  ProductController.updateProduct
);
router9.patch(
  "/restore/:id",
  checkAuth(UserRole.ADMIN),
  ProductController.restoreProduct
);
router9.delete(
  "/:id",
  checkAuth(UserRole.ADMIN),
  ProductController.deleteProduct
);
var ProductRoutes = router9;

// src/app/routes/index.ts
var routes = Router10();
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
    path: "/brands",
    route: BrandRoutes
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