const mongoose = require("mongoose");

/**
 * Migration Helper Utility
 * Provides safe, non-destructive database migrations
 */

class MigrationHelper {
  /**
   * Run a safe migration with logging and error handling
   * @param {mongoose.Model} Model - Mongoose model to migrate
   * @param {Object} filter - Query filter to select documents (default: all)
   * @param {Object} update - Update object with new fields
   * @param {Object} options - Migration options
   * @returns {Promise<Object>} Migration result
   */
  static async runMigration(Model, filter = {}, update = {}, options = {}) {
    const {
      dryRun = false, // If true, only count affected documents
      batchSize = 100, // Process in batches to avoid memory issues
      logProgress = true,
    } = options;

    try {
      const modelName = Model.modelName;

      // Count documents that will be affected
      const totalCount = await Model.countDocuments(filter);

      if (logProgress) {
        console.log(`\n========== MIGRATION: ${modelName} ==========`);
        console.log(`Filter:`, JSON.stringify(filter));
        console.log(`Update:`, JSON.stringify(update));
        console.log(`Total documents matching filter: ${totalCount}`);
      }

      if (totalCount === 0) {
        console.log(`✅ No documents need migration.`);
        return { success: true, modified: 0, total: 0 };
      }

      // DRY RUN MODE
      if (dryRun) {
        console.log(`\n🔍 DRY RUN MODE - No changes will be made`);
        console.log(`Would update ${totalCount} document(s)`);

        // Show sample document
        const sample = await Model.findOne(filter);
        console.log(
          `\nSample document (before):`,
          JSON.stringify(sample, null, 2)
        );

        return { success: true, dryRun: true, wouldModify: totalCount };
      }

      // ACTUAL MIGRATION
      console.log(`\n⚙️  Starting migration...`);

      const result = await Model.updateMany(
        filter,
        { $set: update },
        {
          multi: true,
          strict: false, // Allow fields not in schema (for flexibility)
        }
      );

      if (logProgress) {
        console.log(`\n✅ Migration completed successfully!`);
        console.log(
          `Modified: ${result.modifiedCount || result.nModified} document(s)`
        );
        console.log(`Matched: ${result.matchedCount || result.n} document(s)`);
      }

      return {
        success: true,
        modified: result.modifiedCount || result.nModified,
        matched: result.matchedCount || result.n,
        total: totalCount,
      };
    } catch (error) {
      console.error(`\n❌ Migration failed for ${Model.modelName}`);
      console.error(`Error:`, error.message);
      throw error;
    }
  }

  /**
   * Add new fields to existing documents that don't have them
   * @param {mongoose.Model} Model - Mongoose model
   * @param {Object} newFields - Object with field names and default values
   * @param {Object} options - Migration options
   */
  static async addFieldsIfMissing(Model, newFields, options = {}) {
    console.log(`\n🔧 Adding missing fields to ${Model.modelName}...`);

    const results = [];

    for (const [fieldName, defaultValue] of Object.entries(newFields)) {
      console.log(`\nChecking field: ${fieldName}`);

      // Find documents where field doesn't exist
      const filter = { [fieldName]: { $exists: false } };
      const update = { [fieldName]: defaultValue };

      const result = await this.runMigration(Model, filter, update, options);
      results.push({ field: fieldName, ...result });
    }

    return results;
  }

  /**
   * Update schemaVersion for all documents
   * @param {mongoose.Model} Model - Mongoose model
   * @param {Number} newVersion - New schema version number
   * @param {Object} options - Migration options
   */
  static async updateSchemaVersion(Model, newVersion, options = {}) {
    const filter = {
      $or: [
        { schemaVersion: { $exists: false } },
        { schemaVersion: { $lt: newVersion } },
      ],
    };

    const update = { schemaVersion: newVersion };

    return await this.runMigration(Model, filter, update, options);
  }

  /**
   * Verify migration results
   * @param {mongoose.Model} Model - Mongoose model
   * @param {Object} expectedFields - Fields that should exist
   */
  static async verifyMigration(Model, expectedFields = []) {
    console.log(`\n🔍 Verifying migration for ${Model.modelName}...`);

    const total = await Model.countDocuments();
    console.log(`Total documents: ${total}`);

    for (const field of expectedFields) {
      const withField = await Model.countDocuments({
        [field]: { $exists: true },
      });
      const missingField = total - withField;

      if (missingField > 0) {
        console.log(
          `⚠️  Field '${field}': ${missingField} document(s) missing this field`
        );
      } else {
        console.log(`✅ Field '${field}': All documents have this field`);
      }
    }
  }
}

module.exports = MigrationHelper;
