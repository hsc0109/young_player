# Database Schema Documentation

## Collections

### 1. players Collection

Stores all player entities with their game metadata, live statistics, and scout reports.

#### Schema Structure

```javascript
{
  _id: "auto_generated_id",
  
  // 基础静态信息 (Base Static Information)
  base_info: {
    name: String,           // Player name
    club: String,           // Current club
    position: String,       // Position (e.g., "RW", "ST", "CM")
    age: Number,            // Age
    avatar: String,         // Cloud storage path for avatar
    nationality: String,    // Nationality
    club_logo: String       // Cloud storage path for club logo
  },
  
  // 游戏元数据 (Game Metadata)
  game_meta: {
    fm_pa: Number,          // Football Manager Potential Ability (0-200)
    fifa_pot: Number,       // FIFA Potential (0-99)
    label: String           // Talent label (e.g., "Generational Talent")
  },
  
  // 动态实时统计 (Live Statistics)
  live_stats: {
    form_score: Number,     // Recent average rating
    goals: Number,          // Goals scored
    assists: Number,        // Assists
    minutes: Number,        // Minutes played
    yellow_cards: Number,   // Yellow cards
    key_passes: Number,     // Key passes
    status: String          // 'Starter' | 'Substitute' | 'Injured'
  },
  
  // 近5场评分趋势 (Last 5 games rating trend)
  trend_chart: Array<Number>,  // Array of 5 ratings
  
  // 球探报告 (Scout Report - Premium Content)
  scout_report: {
    pros: Array<String>,         // Strengths
    cons: Array<String>,         // Weaknesses
    prediction: String,          // AI prediction text
    radar_data: Array<Number>,   // 6 ability values for radar chart
    radar_labels: Array<String>, // Labels for radar chart
    value_trend: Array<Number>   // Market value trend (in euros)
  },
  
  // 元数据 (Metadata)
  created_at: Date,
  updated_at: Date
}
```

#### Indexes

No specific indexes required for players collection in initial implementation. Consider adding indexes on:
- `game_meta.fm_pa` (descending) - for potential ranking
- `live_stats.form_score` (descending) - for form ranking
- `live_stats.status` - for injury filtering

### 2. user_favorites Collection

Stores user-player favorite relationships.

#### Schema Structure

```javascript
{
  _id: "auto_generated_id",
  _openid: String,        // User's WeChat OPENID (auto-injected)
  player_id: String,      // Reference to players._id
  created_at: Date        // When the favorite was created
}
```

#### Required Indexes

**IMPORTANT**: These indexes must be created manually in the cloud database console.

1. **Compound Unique Index**: `_openid` + `player_id`
   - Purpose: Prevent duplicate favorites and enable fast lookup
   - Configuration:
     ```
     Field 1: _openid (ascending)
     Field 2: player_id (ascending)
     Unique: true
     ```

2. **Single Field Index**: `_openid`
   - Purpose: Fast retrieval of all favorites for a user
   - Configuration:
     ```
     Field: _openid (ascending)
     Unique: false
     ```

#### Index Creation Instructions

To create indexes in WeChat Cloud Development Console:

1. Navigate to Cloud Development Console
2. Select "Database" section
3. Select `user_favorites` collection
4. Click "Index Management"
5. Add the two indexes as specified above

## Data Initialization

Use the `initMockData` cloud function to populate the database with initial player data.

### Usage

```javascript
wx.cloud.callFunction({
  name: 'initMockData',
  success: res => {
    console.log('Database initialized:', res.result);
  },
  fail: err => {
    console.error('Initialization failed:', err);
  }
});
```

### Response Format

```javascript
{
  success: Boolean,
  message: String,
  insertedCount: Number,
  playerNames: Array<String>  // List of inserted player names
}
```

## Data Models

The data models are defined in the `models/` directory:

- `models/player.js` - Player entity model with validation
- `models/userFavorite.js` - User favorite relation model with index configuration

## Validation

Both models include validation functions:

- `validatePlayerEntity(player)` - Validates player structure
- `validateUserFavoriteEntity(favorite)` - Validates favorite structure

Use these functions to ensure data integrity before database operations.
