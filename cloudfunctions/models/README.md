# Data Models Usage Guide

## Overview

This directory contains reusable data models for the Wonderkids Radar application. These models ensure consistent data structure across all cloud functions.

## Available Models

### 1. Player Model (`player.js`)

#### Import

```javascript
const { createPlayerEntity, validatePlayerEntity } = require('../models/player');
```

#### Creating a Player Entity

```javascript
const playerData = {
  name: "Lamine Yamal",
  club: "Barcelona",
  position: "RW",
  age: 17,
  avatar: "cloud://player-avatars/yamal.png",
  nationality: "Spain",
  club_logo: "cloud://club-logos/barcelona.png",
  fm_pa: 195,
  fifa_pot: 94,
  label: "Generational Talent",
  form_score: 8.2,
  goals: 5,
  assists: 7,
  minutes: 1200,
  yellow_cards: 2,
  key_passes: 28,
  status: "Starter",
  trend_chart: [7.5, 8.0, 8.5, 8.3, 8.2],
  pros: ["Dribbling", "Vision", "Pace"],
  cons: ["Strength", "Heading"],
  prediction: "Potential to become one of the best wingers in the world.",
  radar_data: [88, 82, 90, 45, 62, 95],
  value_trend: [10000000, 25000000, 50000000, 80000000]
};

const player = createPlayerEntity(playerData);

// Validate before inserting
if (validatePlayerEntity(player)) {
  await db.collection('players').add({ data: player });
}
```

#### Validating Player Data

```javascript
const player = await db.collection('players').doc(playerId).get();

if (validatePlayerEntity(player.data)) {
  console.log('Player data is valid');
} else {
  console.error('Player data is missing required fields');
}
```

### 2. User Favorite Model (`userFavorite.js`)

#### Import

```javascript
const { 
  createUserFavoriteEntity, 
  validateUserFavoriteEntity,
  USER_FAVORITES_INDEXES 
} = require('../models/userFavorite');
```

#### Creating a Favorite Relation

```javascript
const wxContext = cloud.getWXContext();
const openid = wxContext.OPENID;
const playerId = event.playerId;

const favorite = createUserFavoriteEntity(openid, playerId);

// Validate before inserting
if (validateUserFavoriteEntity(favorite)) {
  await db.collection('user_favorites').add({ data: favorite });
}
```

#### Accessing Index Configuration

```javascript
// Get index configuration for documentation or programmatic creation
console.log('Required indexes:', USER_FAVORITES_INDEXES);

// Example output:
// [
//   {
//     name: 'openid_player_unique',
//     keys: [
//       { field: '_openid', order: 1 },
//       { field: 'player_id', order: 1 }
//     ],
//     unique: true
//   },
//   ...
// ]
```

## Best Practices

### 1. Always Validate Before Database Operations

```javascript
// ✓ Good
const player = createPlayerEntity(data);
if (validatePlayerEntity(player)) {
  await db.collection('players').add({ data: player });
} else {
  throw new Error('Invalid player data');
}

// ✗ Bad
const player = createPlayerEntity(data);
await db.collection('players').add({ data: player }); // No validation
```

### 2. Use Models for Consistency

```javascript
// ✓ Good - Using model ensures all fields are present
const player = createPlayerEntity({
  name: "Player Name",
  club: "Club Name",
  // ... other fields
});

// ✗ Bad - Manual object creation may miss fields
const player = {
  base_info: { name: "Player Name" },
  // Missing other required fields
};
```

### 3. Handle Validation Errors Gracefully

```javascript
try {
  const player = createPlayerEntity(data);
  
  if (!validatePlayerEntity(player)) {
    return {
      success: false,
      error: 'Invalid player data structure'
    };
  }
  
  await db.collection('players').add({ data: player });
  
  return {
    success: true,
    playerId: result._id
  };
} catch (error) {
  console.error('Error creating player:', error);
  return {
    success: false,
    error: error.message
  };
}
```

## Model Functions Reference

### Player Model

#### `createPlayerEntity(data)`

Creates a complete player entity with all required fields.

**Parameters:**
- `data` (Object): Player data with the following fields:
  - `name`, `club`, `position`, `age`, `avatar`, `nationality`, `club_logo`
  - `fm_pa`, `fifa_pot`, `label`
  - `form_score`, `goals`, `assists`, `minutes`, `yellow_cards`, `key_passes`, `status`
  - `trend_chart`, `pros`, `cons`, `prediction`, `radar_data`, `value_trend`

**Returns:** Complete player entity object with all fields populated (missing fields get default values)

**Example:**
```javascript
const player = createPlayerEntity({
  name: "Endrick",
  club: "Real Madrid",
  fm_pa: 185,
  // ... other fields
});
```

#### `validatePlayerEntity(player)`

Validates that a player entity has all required top-level fields.

**Parameters:**
- `player` (Object): Player entity to validate

**Returns:** `true` if valid, `false` otherwise

**Example:**
```javascript
if (validatePlayerEntity(player)) {
  console.log('Valid player structure');
}
```

### User Favorite Model

#### `createUserFavoriteEntity(openid, playerId)`

Creates a user favorite relation entity.

**Parameters:**
- `openid` (String): User's WeChat OPENID
- `playerId` (String): Player's _id from players collection

**Returns:** User favorite entity object

**Example:**
```javascript
const favorite = createUserFavoriteEntity(
  wxContext.OPENID,
  'player_id_123'
);
```

#### `validateUserFavoriteEntity(favorite)`

Validates that a favorite entity has all required fields.

**Parameters:**
- `favorite` (Object): Favorite entity to validate

**Returns:** `true` if valid, `false` otherwise

**Example:**
```javascript
if (validateUserFavoriteEntity(favorite)) {
  console.log('Valid favorite structure');
}
```

#### `USER_FAVORITES_INDEXES`

Constant array containing index configuration for the user_favorites collection.

**Type:** Array of index configuration objects

**Usage:** Reference for manual index creation or documentation

## Integration with Cloud Functions

### Example: getPlayerList Cloud Function

```javascript
const cloud = require('wx-server-sdk');
const { validatePlayerEntity } = require('../models/player');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { page = 1, pageSize = 20, sort = 'potential' } = event;
  
  const players = await db.collection('players')
    .orderBy('game_meta.fm_pa', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get();
  
  // Validate all returned players
  const validPlayers = players.data.filter(validatePlayerEntity);
  
  return {
    success: true,
    data: validPlayers,
    total: players.data.length
  };
};
```

### Example: toggleFavorite Cloud Function

```javascript
const cloud = require('wx-server-sdk');
const { createUserFavoriteEntity, validateUserFavoriteEntity } = require('../models/userFavorite');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { playerId } = event;
  
  // Check if favorite exists
  const existing = await db.collection('user_favorites')
    .where({
      _openid: wxContext.OPENID,
      player_id: playerId
    })
    .get();
  
  if (existing.data.length > 0) {
    // Remove favorite
    await db.collection('user_favorites').doc(existing.data[0]._id).remove();
    return { success: true, isFavorited: false };
  } else {
    // Add favorite
    const favorite = createUserFavoriteEntity(wxContext.OPENID, playerId);
    
    if (!validateUserFavoriteEntity(favorite)) {
      return { success: false, error: 'Invalid favorite data' };
    }
    
    await db.collection('user_favorites').add({ data: favorite });
    return { success: true, isFavorited: true };
  }
};
```

## Testing Models

You can test the models in a cloud function:

```javascript
exports.main = async (event, context) => {
  const { createPlayerEntity, validatePlayerEntity } = require('../models/player');
  
  // Test player creation
  const testPlayer = createPlayerEntity({
    name: "Test Player",
    club: "Test Club",
    position: "ST",
    age: 20,
    fm_pa: 180
  });
  
  // Test validation
  const isValid = validatePlayerEntity(testPlayer);
  
  return {
    player: testPlayer,
    isValid: isValid,
    hasAllFields: !!(
      testPlayer.base_info &&
      testPlayer.game_meta &&
      testPlayer.live_stats &&
      testPlayer.trend_chart &&
      testPlayer.scout_report
    )
  };
};
```

## Related Documentation

- `DATABASE_SCHEMA.md` - Complete database schema documentation
- `INDEX_SETUP_GUIDE.md` - Database index setup instructions
- `DEPLOYMENT_CHECKLIST.md` - Deployment and verification steps
