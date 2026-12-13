db = db.getSiblingDB("spotify");

// Завдання 1. Треки для вечірки
const partyFilter = {
  "audio_features.danceability": { $gt: 0.7 },
  "audio_features.energy":       { $gt: 0.7 },
  duration_ms:                   { $gte: 180000, $lte: 300000 }
};

const partyTracks = db["tracks"].find(
  partyFilter,
  {
    _id: 0,
    track_name: 1,
    artists: 1,
    duration_sec: 1,
    "audio_features.danceability": 1,
    "audio_features.energy": 1
  }
).sort({ popularity: -1 }).limit(10);

print("Треків для вечірки: " + db["tracks"].countDocuments(partyFilter));
print("Унікальних треків: " + db["tracks"].distinct("track_id", partyFilter).length);
printjson(partyTracks.toArray());