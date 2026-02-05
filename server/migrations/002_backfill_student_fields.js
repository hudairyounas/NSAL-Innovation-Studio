const mongoose = require("mongoose");
const dotenv = require("dotenv");
const MigrationHelper = require("../utils/migrationHelper");

dotenv.config();

const Student = require("../models/Student");

/**
 * Migration 002: Backfill new Student fields
 * Adds new fields to existing student records
 */

async function runMigration() {
  try {
    console.log("=".repeat(60));
    console.log(" MIGRATION 002: Backfill Student Fields");
    console.log("=".repeat(60));

    const isDryRun = process.argv.includes("--dry-run");
    const options = { dryRun: isDryRun, logProgress: true };

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected\n");

    // Define new fields and their default values
    const newFields = {
      enrollmentStatus: "Active",
      notes: [],
      schemaVersion: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Add fields if they don't exist
    const results = await MigrationHelper.addFieldsIfMissing(
      Student,
      newFields,
      options
    );

    // Summary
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
      console.log(
        "\n💡 This was a DRY RUN. Run without --dry-run to apply changes."
      );
    } else {
      console.log("\n✅ Migration completed successfully!");

      // Verify migration
      await MigrationHelper.verifyMigration(Student, [
        "enrollmentStatus",
        "notes",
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
