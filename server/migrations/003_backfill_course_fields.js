const mongoose = require("mongoose");
const dotenv = require("dotenv");
const MigrationHelper = require("../utils/migrationHelper");

dotenv.config();

const Course = require("../models/Course");

/**
 * Migration 003: Backfill new Course fields
 * Adds new fields to existing course records
 */

async function runMigration() {
  try {
    console.log("=".repeat(60));
    console.log(" MIGRATION 003: Backfill Course Fields");
    console.log("=".repeat(60));

    const isDryRun = process.argv.includes("--dry-run");
    const options = { dryRun: isDryRun, logProgress: true };

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected\n");

    const newFields = {
      maxStudents: null, // null = unlimited
      currentEnrollment: 0,
      instructor: "",
      schemaVersion: 1,
      updatedAt: new Date(),
    };

    const results = await MigrationHelper.addFieldsIfMissing(
      Course,
      newFields,
      options
    );

    console.log("\n" + "=".repeat(60));
    console.log(" MIGRATION SUMMARY");
    console.log("=".repeat(60));

    let totalModified = 0;
    results.forEach(({ field, modified, wouldModify }) => {
      const count = isDryRun ? wouldModify : modified;
      totalModified += count || 0;
      console.log(`${field}: ${count || 0} document(s) updated`);
    });

    console.log("-".repeat(60));
    console.log(`Total updates: ${totalModified}`);
    console.log("=".repeat(60));

    if (isDryRun) {
      console.log("\n💡 DRY RUN complete. Run without --dry-run to apply.");
    } else {
      console.log("\n✅ Migration completed!");

      await MigrationHelper.verifyMigration(Course, [
        "maxStudents",
        "currentEnrollment",
        "instructor",
        "schemaVersion",
      ]);
    }

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Migration failed:", error);
    process.exit(1);
  }
}

runMigration();
