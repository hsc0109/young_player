# getPlayerDetail Cloud Function

## Overview

This cloud function retrieves complete detailed information for a single player by their ID. It returns all player fields including base information, game metadata, live statistics, trend charts, and scout reports.

## Purpose

- Fetch complete player details for the player detail page
- Include all fields: `base_info`, `game_meta`, `live_stats`, `trend_chart`, `scout_report`
- Handle player not found errors gracefully

## Input Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `playerId` | String | Yes | The unique identifier of the player to retrieve |

## Response Format

### Success Response

```javascript
{
  success: true,
  data: {
    _id: String,
    base_info: {
      name: String,
      club: String,
      position: String,
      age: Number,
      avatar: String,
      nationality: String,
      club_logo: String
    },
    game_meta: {
      fm_pa: Number,
      fifa_pot: Number,
      label: String
    },
    live_stats: {
      form_score: Number,
      goals: Number,
      assists: Number,
      minutes: Number,
      yellow_cards: Number,
      key_passes: Number,
      status: String
    },
    trend_chart: Array<Number>,
    scout_report: {
      pros: Array<String>,
      cons: Array<String>,
      prediction: String,
      radar_data: Array<Number>,
      radar_labels: Array<String>,
      value_trend: Array<Number>
    },
    created_at: Date,
    updated_at: Date
  }
}
```

### Error Response

```javascript
{
  success: false,
  error: String,  // Error message
  data: null
}
```

## Error Handling

The function handles the following error cases:

1. **Invalid playerId**: Returns error if playerId is missing or not a string
2. **Player not found**: Returns error if no player exists with the given ID
3. **Database errors**: Returns error with appropriate message for any database issues

## Usage Example

### In Miniprogram

```javascript
// Call from miniprogram page
wx.cloud.callFunction({
  name: 'getPlayerDetail',
  data: {
    playerId: 'player_uuid_here'
  },
  success: res => {
    if (res.result.success) {
      const player = res.result.data;
      console.log('Player details:', player);
      // Update page data with player information
      this.setData({
        player: player,
        isReportUnlocked: false
      });
    } else {
      console.error('Failed to load player:', res.result.error);
      wx.showToast({
        title: res.result.error,
        icon: 'none'
      });
    }
  },
  fail: err => {
    console.error('Cloud function call failed:', err);
    wx.showToast({
      title: '加载失败，请重试',
      icon: 'none'
    });
  }
});
```

## Validation

The function validates:
- `playerId` parameter is provided and is a string
- Player document exists in the database

## Performance Considerations

- Uses direct document query by ID (most efficient query type)
- Returns all fields (no field filtering) as required for detail page
- Single database query with minimal overhead

## Related Functions

- `getPlayerList` - Retrieves paginated list of players with limited fields
- `toggleFavorite` - Manages player favorite status
- `getMyFavorites` - Retrieves user's favorited players

## Requirements Validation

This function satisfies **Requirement 2.1**:
> WHEN 用户点击球员列表项 THEN 小程序系统 SHALL 导航至球员详情页面并显示该球员实体的完整信息

## Deployment

To deploy this cloud function:

1. Right-click the `getPlayerDetail` folder in WeChat Developer Tools
2. Select "Upload and Deploy: Cloud Installation Dependencies"
3. Wait for deployment to complete
4. Test the function using the cloud function testing panel

## Testing

Test the function with:

```javascript
// Test with valid player ID
{
  "playerId": "valid_player_id_from_database"
}

// Test with invalid player ID
{
  "playerId": "non_existent_id"
}

// Test with missing parameter
{
}
```
