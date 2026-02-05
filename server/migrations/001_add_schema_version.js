const mongoose = require("mongoose");
const dotenv = require("dotenv");
const MigrationHelper = require("../utils/migrationHelper");

// Load environment variables
dotenv.config();

// Import all models
const Student = require("../models/Student");
const Course = require("../models/Course");
const FeeRecord = require("../models/FeeRecord");
const Certificate = require("../models/Certificate");
const Attendance = require("../models/Attendance");
const User = require("../models/User");

/**
 * Migration 001: Add schemaVersion field to all existing records
 * This is the foundation migration that tracks schema evolution
 */

async function runMigration() {
  try {
    console.log("=".repeat(60));
    console.log(" MIGRATION 001: Add Schema Version");
    console.log("=".repeat(60));

    // Check for dry-run flag
    const isDryRun = process.argv.includes("--dry-run");
    const options = { dryRun: isDryRun, logProgress: true };

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected\n");

    const models = [
      { name: "Student", model: Student },
      { name: "Course", model: Course },
      { name: "FeeRecord", model: FeeRecord },
      { name: "Certificate", model: Certificate },
      { name: "Attendance", model: Attendance },
      { name: "User", model: User },
    ];

    const results = [];

    // Add schemaVersion to each model
    for (const { name, model } of models) {
      const result = await MigrationHelper.updateSchemaVersion(
        model,
        1, // Version 1
        options
      );
      results.push({ model: name, ...result });
    }

    // Summary
    console.log("\n" + "=".repeat(60));
    console.log(" MIGRATION SUMMARY");
    console.log("=".repeat(60));

    let totalModified = 0;
    results.forEach(({ model, modified, matched, wouldModify }) => {
      const count = isDryRun ? wouldModify : modified;
      totalModified += count || 0;
      console.log(`${model}: ${count || 0} document(s) updated`);
    });

    console.log("-".repeat(60));
    console.log(
      `Total: ${totalModified} document(s) ${
        isDryRun ? "would be" : "were"
      } updated`
    );
    console.log("=".repeat(60));

    if (isDryRun) {
      console.log(
        "\n💡 This was a DRY RUN. To apply changes, run without --dry-run flag."
      );
    } else {
      console.log("\n✅ Migration completed successfully!");
    }

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Migration failed:", error);
    process.exit(1);
  }
}

// Run migration
runMigration();
