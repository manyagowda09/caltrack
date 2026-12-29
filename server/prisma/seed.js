import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Same starter set named in the spec (section 6) — generic foods here are
// placeholders; Phase 5 replaces generic lookup with live USDA data and
// keeps this table for the curated Indian/regional dishes only.
const genericFoods = [
  { name: "Rice, cooked", category: "Grain", cuisine: "Generic", servingSize: 1, servingUnit: "cup", calories: 205, protein: 4.3, carbohydrates: 44.5, fat: 0.4, source: "seed" },
  { name: "Egg, whole", category: "Protein", cuisine: "Generic", servingSize: 1, servingUnit: "large egg", calories: 78, protein: 6.3, carbohydrates: 0.6, fat: 5.3, source: "seed" },
  { name: "Chicken breast, cooked", category: "Protein", cuisine: "Generic", servingSize: 100, servingUnit: "g", calories: 165, protein: 31, carbohydrates: 0, fat: 3.6, source: "seed" },
  { name: "Milk, whole", category: "Dairy", cuisine: "Generic", servingSize: 1, servingUnit: "cup", calories: 149, protein: 7.7, carbohydrates: 11.7, fat: 8, source: "seed" },
  { name: "Banana", category: "Fruit", cuisine: "Generic", servingSize: 1, servingUnit: "medium", calories: 105, protein: 1.3, carbohydrates: 27, fat: 0.4, source: "seed" },
  { name: "Apple", category: "Fruit", cuisine: "Generic", servingSize: 1, servingUnit: "medium", calories: 95, protein: 0.5, carbohydrates: 25, fat: 0.3, source: "seed" },
  { name: "Oats, rolled, dry", category: "Grain", cuisine: "Generic", servingSize: 0.5, servingUnit: "cup", calories: 150, protein: 5, carbohydrates: 27, fat: 3, source: "seed" },
  { name: "Bread, whole wheat", category: "Grain", cuisine: "Generic", servingSize: 1, servingUnit: "slice", calories: 81, protein: 4, carbohydrates: 14, fat: 1.1, source: "seed" },
  { name: "Potato, boiled", category: "Vegetable", cuisine: "Generic", servingSize: 1, servingUnit: "medium", calories: 161, protein: 4.3, carbohydrates: 37, fat: 0.2, source: "seed" },
  { name: "Paneer", category: "Dairy", cuisine: "Generic", servingSize: 100, servingUnit: "g", calories: 265, protein: 18.3, carbohydrates: 1.2, fat: 20.8, source: "seed" },
  { name: "Dal (cooked lentils)", category: "Legume", cuisine: "Generic", servingSize: 1, servingUnit: "cup", calories: 230, protein: 18, carbohydrates: 40, fat: 0.8, source: "seed" },
];

const regionalFoods = [
  { name: "Puliyogare", category: "Rice dish", cuisine: "Karnataka", servingSize: 1, servingUnit: "cup", calories: 260, protein: 4.5, carbohydrates: 44, fat: 8, source: "regional" },
  { name: "Chitranna (lemon rice)", category: "Rice dish", cuisine: "Karnataka", servingSize: 1, servingUnit: "cup", calories: 230, protein: 3.8, carbohydrates: 38, fat: 7, source: "regional" },
  { name: "Bisibele bath", category: "Rice dish", cuisine: "Karnataka", servingSize: 1, servingUnit: "cup", calories: 280, protein: 7, carbohydrates: 45, fat: 8.5, source: "regional" },
  { name: "Ragi mudde", category: "Grain", cuisine: "Karnataka", servingSize: 1, servingUnit: "ball (~150g)", calories: 190, protein: 4.5, carbohydrates: 40, fat: 1, source: "regional" },
  { name: "Idli", category: "Breakfast", cuisine: "South Indian", servingSize: 2, servingUnit: "pieces", calories: 78, protein: 2.6, carbohydrates: 16, fat: 0.3, source: "regional" },
  { name: "Dosa (plain)", category: "Breakfast", cuisine: "South Indian", servingSize: 1, servingUnit: "piece", calories: 133, protein: 2.7, carbohydrates: 22, fat: 3.7, source: "regional" },
  { name: "Vada", category: "Breakfast", cuisine: "South Indian", servingSize: 1, servingUnit: "piece", calories: 97, protein: 2.6, carbohydrates: 11, fat: 4.9, source: "regional" },
  { name: "Upma", category: "Breakfast", cuisine: "South Indian", servingSize: 1, servingUnit: "cup", calories: 250, protein: 6, carbohydrates: 38, fat: 8, source: "regional" },
  { name: "Poha", category: "Breakfast", cuisine: "Maharashtrian", servingSize: 1, servingUnit: "cup", calories: 250, protein: 4.5, carbohydrates: 43, fat: 6.5, source: "regional" },
  { name: "Sambar", category: "Curry", cuisine: "South Indian", servingSize: 1, servingUnit: "cup", calories: 145, protein: 7, carbohydrates: 22, fat: 3.5, source: "regional" },
  { name: "Rasam", category: "Soup", cuisine: "South Indian", servingSize: 1, servingUnit: "cup", calories: 60, protein: 2, carbohydrates: 10, fat: 1.5, source: "regional" },
  { name: "Curd rice", category: "Rice dish", cuisine: "South Indian", servingSize: 1, servingUnit: "cup", calories: 195, protein: 5.5, carbohydrates: 33, fat: 4.5, source: "regional" },
  { name: "Chapati", category: "Bread", cuisine: "North Indian", servingSize: 1, servingUnit: "piece", calories: 104, protein: 3.1, carbohydrates: 18, fat: 2.5, source: "regional" },
  { name: "Paratha (plain)", category: "Bread", cuisine: "North Indian", servingSize: 1, servingUnit: "piece", calories: 180, protein: 3.9, carbohydrates: 25, fat: 7.6, source: "regional" },
  { name: "Pongal", category: "Breakfast", cuisine: "South Indian", servingSize: 1, servingUnit: "cup", calories: 240, protein: 6, carbohydrates: 36, fat: 8, source: "regional" },
  { name: "Khichdi", category: "Rice dish", cuisine: "North Indian", servingSize: 1, servingUnit: "cup", calories: 220, protein: 8, carbohydrates: 38, fat: 4, source: "regional" },
];

async function main() {
  console.log("Seeding foods...");
  await prisma.food.createMany({ data: [...genericFoods, ...regionalFoods] });

  console.log("Seeding demo user + profile...");
  const passwordHash = await bcrypt.hash("caltrack-demo", 10);
  await prisma.user.upsert({
    where: { email: "demo@caltrack.app" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@caltrack.app",
      passwordHash,
      mode: "everyday",
      profile: {
        create: {
          age: 28,
          sex: "female",
          height: 165,
          weight: 60,
          goal: "maintain",
          activityLevel: "moderate",
          dailyCalorieTarget: 2011,
        },
      },
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
