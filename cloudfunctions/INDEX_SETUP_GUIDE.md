# Database Index Setup Guide

## Overview

This guide explains how to set up the required database indexes for the `user_favorites` collection in WeChat Cloud Development.

## Why Indexes Are Important

Indexes improve query performance and enforce data constraints:

1. **Compound Unique Index** (`_openid` + `player_id`):
   - Prevents users from favoriting the same player multiple times
   - Enables fast lookup when checking if a favorite exists
   - Required for the `toggleFavorite` cloud function

2. **Single Field Index** (`_openid`):
   - Speeds up queries for all favorites of a specific user
   - Required for the `getMyFavorites` cloud function

## Step-by-Step Index Creation

### Method 1: Using WeChat Cloud Development Console (Recommended)

1. **Open Cloud Development Console**
   - Open WeChat Developer Tools
   - Click "Cloud Development" button in the toolbar
   - Navigate to "Database" section

2. **Select Collection**
   - Find and click on `user_favorites` collection
   - If the collection doesn't exist yet, run the `initMockData` cloud function first

3. **Create Compound Unique Index**
   - Click "Index Management" tab
   - Click "Add Index" button
   - Configure as follows:
     ```
     Index Name: openid_player_unique
     Index Fields:
       - Field: _openid, Order: Ascending (1)
       - Field: player_id, Order: Ascending (1)
     Index Properties:
       - Unique: ✓ (checked)
       - Background: ✓ (checked, recommended)
     ```
   - Click "Confirm" to create

4. **Create Single Field Index**
   - Click "Add Index" button again
   - Configure as follows:
     ```
     Index Name: openid_index
     Index Fields:
       - Field: _openid, Order: Ascending (1)
     Index Properties:
       - Unique: ✗ (unchecked)
       - Background: ✓ (checked, recommended)
     ```
   - Click "Confirm" to create

5. **Verify Indexes**
   - Check that both indexes appear in the index list
   - Status should show as "Normal" or "Building"

### Method 2: Using Cloud Function (Alternative)

If you prefer to create indexes programmatically, you can use the following code in a cloud function:

```javascript
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  try {
    const collection = db.collection('user_favorites');
    
    // Create compound unique index
    await collection.createIndex({
      keys: {
        _openid: 1,
        player_id: 1
      },
      unique: true,
      name: 'openid_player_unique'
    });
    
    // Create single field index
    await collection.createIndex({
      keys: {
        _openid: 1
      },
      unique: false,
      name: 'openid_index'
    });
    
    return { success: true, message: 'Indexes created successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
```

**Note**: The programmatic method may not be supported in all WeChat Cloud Development environments. The console method is more reliable.

## Verification

After creating the indexes, verify they work correctly:

1. **Test Unique Constraint**:
   - Try to add the same favorite twice
   - Should fail on the second attempt with a duplicate key error

2. **Test Query Performance**:
   - Query favorites for a user
   - Check the query execution time in the console
   - Should be fast (< 100ms) even with many records

## Troubleshooting

### Index Creation Fails

- **Error**: "Index already exists"
  - Solution: The index is already created, no action needed

- **Error**: "Duplicate key error"
  - Solution: Remove duplicate records before creating unique index
  - Query: Find duplicates with aggregation
  - Action: Delete duplicates manually

### Index Not Working

- **Symptom**: Queries are slow
  - Check: Verify index status is "Normal" not "Building"
  - Check: Ensure query uses indexed fields
  - Solution: Wait for index to finish building

- **Symptom**: Unique constraint not enforced
  - Check: Verify unique index was created correctly
  - Check: Ensure index includes both `_openid` and `player_id`
  - Solution: Drop and recreate the index

## Index Maintenance

- **Monitor Performance**: Regularly check query performance in the console
- **Rebuild if Needed**: If performance degrades, consider rebuilding indexes
- **Update on Schema Changes**: If you modify the schema, update indexes accordingly

## Related Files

- `models/userFavorite.js` - Contains index configuration constants
- `DATABASE_SCHEMA.md` - Complete database schema documentation
- `initMockData/index.js` - Creates the user_favorites collection

## References

- [WeChat Cloud Development Database Documentation](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/guide/database.html)
- [Database Index Best Practices](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/guide/database/index.html)
