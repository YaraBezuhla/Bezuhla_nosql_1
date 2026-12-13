db = db.getSiblingDB("spotify");

//Завдання 4: Треки для фонової роботи
const workFilter = {
  "audio_features.loudness":         { $lt: -10 },
  "audio_features.speechiness":      { $lt: 0.1 },
  "audio_features.instrumentalness": { $gt: 0.5 },
  explicit: false
};

const workTracks = db["tracks"].find(
  workFilter,
  {
    _id: 0,
    track_name: 1,
    artists: 1,
    track_genre: 1,
    "audio_features.loudness": 1,
    "audio_features.speechiness": 1,
    "audio_features.instrumentalness": 1
  }
).sort({ popularity: -1 }).limit(10);

print("Треків для роботи: " + db["tracks"].countDocuments(workFilter));
printjson(workTracks.toArray());