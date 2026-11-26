//One-time migration: old book fields → new schema design.
//  publishedYear → year, imageUrl → imgUrl, isAvailable → available,
//  addedBy: ObjectId → { name, adminId }, averageRating default 0.
//Safe to run more than once (each step only matches books that still need it).
//
//Usage (from online_be_lms/):
//  node --env-file=.env scripts/migrateBooks.js --dry-run   (report only)
//  node --env-file=.env scripts/migrateBooks.js             (apply)

import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import mongoose from "mongoose";

const isDryRun = process.argv.includes("--dry-run");

const RENAMES = {
  publishedYear: "year",
  imageUrl: "imgUrl",
  isAvailable: "available",
};

const run = async () => {
  if (!process.env.MONGO_URL) throw new Error("MONGO_URL is not set");
  await mongoose.connect(process.env.MONGO_URL);

  const db = mongoose.connection.db;
  const books = db.collection("books");
  const users = db.collection("users");

  console.log(`${isDryRun ? "[DRY RUN] " : ""}Migrating books in "${db.databaseName}"\n`);

  //1. rename old fields
  const oldFieldFilter = {
    $or: Object.keys(RENAMES).map((field) => ({ [field]: { $exists: true } })),
  };
  const toRename = await books.countDocuments(oldFieldFilter);
  console.log(`1. Books with old field names: ${toRename}`);
  if (toRename && !isDryRun) {
    const { modifiedCount } = await books.updateMany(oldFieldFilter, {
      $rename: RENAMES,
    });
    console.log(`   renamed fields on ${modifiedCount} book(s)`);
  }

  //2. addedBy: ObjectId → { name, adminId }
  const oldAddedBy = await books
    .find({ addedBy: { $type: "objectId" } })
    .toArray();
  console.log(`2. Books with old addedBy format: ${oldAddedBy.length}`);
  for (const book of oldAddedBy) {
    const admin = await users.findOne(
      { _id: book.addedBy },
      { projection: { fName: 1, lName: 1 } },
    );
    const addedBy = {
      name: admin ? `${admin.fName} ${admin.lName}`.trim() : "Unknown",
      adminId: book.addedBy,
    };
    console.log(`   "${book.title}" → addedBy.name = "${addedBy.name}"`);
    if (!isDryRun) await books.updateOne({ _id: book._id }, { $set: { addedBy } });
  }

  //3. averageRating default
  const noRating = { averageRating: { $exists: false } };
  const toRate = await books.countDocuments(noRating);
  console.log(`3. Books without averageRating: ${toRate}`);
  if (toRate && !isDryRun) {
    await books.updateMany(noRating, { $set: { averageRating: 0 } });
  }

  console.log(isDryRun ? "\nDry run finished, nothing was changed." : "\nMigration finished.");
};

run()
  .catch((error) => {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
