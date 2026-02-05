# Backward-Compatible Database Migration - Best Practices

## 🎯 Core Principles

### 1. **Never Break Existing Data**

- ✅ Add new fields with default values
- ✅ Make new fields optional initially
- ❌ Never delete or rename fields directly
- ❌ Never make existing optional fields required

### 2. **Schema Versioning is Essential**

```javascript
// All models now include:
schemaVersion: { type: Number, default: 1 }
```

This allows you to track which records have been migrated.

### 3. **Default Values for Everything**

```javascript
// ✅ GOOD: Has default
image: { type: String, default: "" }

// ❌ BAD: No default for optional field
image: { type: String }
```

## 📋 Workflow for Adding New Features

### Step 1: Update Mongoose Schema

```javascript
// Add new field with default value
const StudentSchema = new mongoose.Schema({
  // ... existing fields ...

  // NEW FIELD - Always with default!
  phoneVerified: { type: Boolean, default: false },

  schemaVersion: { type: Number, default: 1 }, // Increment if major change
});
```

### Step 2: Frontend Handles Both Old & New

```javascript
import { safeString, safeGet } from "../utils/safeAccess";

// ✅ Safe access with fallback
const phoneStatus = safeGet(student, "phoneVerified", false);
const image = student.image || "/default-avatar.png";

// ✅ Use optional chaining
const notes = student.notes?.length || 0;
```

### Step 3: (Optional) Create Migration Script

```javascript
// server/migrations/004_add_phone_verification.js
const newFields = {
  phoneVerified: false,
};

await MigrationHelper.addFieldsIfMissing(Student, newFields, options);
```

### Step 4: Test Before Deployment

```bash
# Always test with dry-run first
node migrations/004_add_phone_verification.js --dry-run

# Then run actual migration
node migrations/004_add_phone_verification.js
```

## 🛠️ Using the Utilities

### Backend: Response Sanitizer

```javascript
const {
  sanitizeDocument,
  STUDENT_DEFAULTS,
} = require("./utils/responseSanitizer");

// In your API route:
router.get("/students/:id", async (req, res) => {
  const student = await Student.findById(req.params.id);

  // Sanitize before sending to frontend
  const sanitized = sanitizeDocument(student.toObject(), STUDENT_DEFAULTS);

  res.json(sanitized);
});
```

### Frontend: Safe Access

```javascript
import { safeString, safeArray, safeDate } from "../utils/safeAccess";

// Component rendering
<div>
  <img src={safeString(student.image, "/placeholder.png")} />
  <p>{safeString(student.name, "Unknown")}</p>
  <p>Joined: {safeDate(student.createdAt)}</p>
  <p>Notes: {safeArray(student.notes).length} items</p>
</div>;
```

## ⚠️ Common Mistakes to Avoid

### ❌ DON'T: Remove old fields immediately

```javascript
// This breaks old records!
const StudentSchema = new mongoose.Schema({
  name: String,
  // REMOVED: oldField - BAD!
});
```

### ✅ DO: Deprecate gradually

```javascript
// Keep old field, add new field
const StudentSchema = new mongoose.Schema({
  oldField: { type: String, default: "" }, // Keep for compatibility
  newField: { type: String, default: "" }, // Better field name
});

// Migrate data over time, then remove oldField in next version
```

### ❌ DON'T: Make new fields required

```javascript
// This causes validation errors for old records!
newFeature: { type: String, required: true }
```

### ✅ DO: Add with defaults, make required later

```javascript
// Phase 1: Add with default
newFeature: { type: String, default: "default_value" }

// Phase 2 (after migration): Make required
// newFeature: { type: String, required: true }
```

## 📦 Migration Checklist

When adding a new feature:

- [ ] Update Mongoose schema with default values
- [ ] Update `responseSanitizer.js` with new defaults
- [ ] Test with existing production data (if possible)
- [ ] Update frontend components to use safe access
- [ ] Create migration script (if needed)
- [ ] Test migration in dry-run mode
- [ ] Document the new field
- [ ] Run actual migration
- [ ] Verify migration results

## 🔄 Handling Schema Version Bumps

When to increment schemaVersion:

- **Keep version 1** for: Adding optional fields with defaults
- **Bump to version 2** for: Major restructuring, changing field types, removing fields

Example:

```javascript
// Check version in application logic
if (student.schemaVersion < 2) {
  // Handle old data structure
} else {
  // Handle new data structure
}
```

## 💡 Pro Tips

1. **Always dry-run migrations first** - Preview changes before applying
2. **Use transactions for critical migrations** - Allows rollback if something fails
3. **Monitor logs during migration** - Catch errors early
4. **Keep old and new code running together** - Gradual rollout
5. **Test with real production data samples** - Catch edge cases

## 📚 Resources

- [Migration Scripts README](./server/migrations/README.md)
- [Migration Helper Utility](../server/utils/migrationHelper.js)
- [Safe Access Utils](../client/src/utils/safeAccess.js)
- [Response Sanitizer](../server/utils/responseSanitizer.js)
