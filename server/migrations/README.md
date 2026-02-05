# Database Migrations

This directory contains migration scripts to safely update existing database records with new fields.

## Important Principles

✅ **NON-DESTRUCTIVE**: Migrations only ADD or UPDATE fields, never delete data  
✅ **OPTIONAL**: System works without running migrations (thanks to default values)  
✅ **SAFE**: All migrations have dry-run mode to preview changes  
✅ **LOGGED**: Full logging of all changes made

## Running Migrations

### Dry Run (Preview Only - Recommended First)

```bash
node migrations/001_add_schema_version.js --dry-run
```

### Actual Migration

```bash
node migrations/001_add_schema_version.js
```

## Creating New Migrations

1. Copy an existing migration file as template
2. Update the model and fields
3. Increment the version number in filename
4. Always test with `--dry-run` first
5. Document what the migration does

## Available Migrations

### 001_add_schema_version.js

Adds `schemaVersion` field to all existing records across all models.

### 002_backfill_student_fields.js

Adds new student fields (`enrollmentStatus`, `notes`, etc.) to existing student records.

### 003_backfill_course_fields.js

Adds new course fields (`maxStudents`, `currentEnrollment`, etc.) to existing course records.

## Migration Order

Run migrations in order by their number prefix:

1. `001_add_schema_version.js` (Foundation)
2. `002_backfill_student_fields.js`
3. `003_backfill_course_fields.js`
4. Any custom migrations you create

## Rollback

Since migrations only add fields (not delete), rollback is simple:

- The code handles both old and new data structures
- Old records work fine without new fields (defaults apply)
- If needed, manually remove specific fields using MongoDB shell

## Best Practices

1. **Always dry-run first**: Preview changes before applying
2. **Backup before migrations**: Though non-destructive, always good practice
3. **Run during low traffic**: Minimize impact on production
4. **Monitor logs**: Check for any errors during migration
5. **Verify after**: Use verification scripts to ensure success
