// This script should be run in the pg-api project to update product prices
// Copy this file to d:\devgiant\pg-api\ and run with: node update-product-prices.js

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function updateProductPrices() {
  console.log("Starting product price update...");

  try {
    // Get all products with their variants
    const products = await prisma.product.findMany({
      include: {
        variants: {
          where: {
            status: "ACTIVE",
            isVisible: true,
          },
          select: {
            price: true,
          },
        },
      },
    });

    console.log(`Found ${products.length} products to update`);

    let updatedCount = 0;

    for (const product of products) {
      const prices = product.variants
        .map(v => v.price)
        .filter(price => price !== null && price !== undefined && price > 0);

      if (prices.length > 0) {
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);

        await prisma.product.update({
          where: {
            id: product.id,
          },
          data: {
            minPrice,
            maxPrice,
          },
        });

        updatedCount++;
        console.log(`Updated product ${product.id}: minPrice=${minPrice}, maxPrice=${maxPrice}`);
      } else {
        console.log(`Skipped product ${product.id}: no valid variant prices found`);
      }
    }

    console.log(`Successfully updated ${updatedCount} products`);
  } catch (error) {
    console.error("Error updating product prices:", error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
updateProductPrices();
