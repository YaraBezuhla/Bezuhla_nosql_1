db = db.getSiblingDB("spotify");

//Завдання 2. Виконавці, у яких усі треки популярні

const popularArtists = db["tracks"].aggregate([
  // 1: один документ на кожного виконавця треку
  { $unwind: "$artists" },

  // 2: прибираємо дублікати треків
  {
    $group: {
      _id: { artist: "$artists", track_id: "$track_id" },
      popularity: { $first: "$popularity" }
    }
  },

  // 3: статистика по кожному артисту
  {
    $group: {
      _id: "$_id.artist",
      tracks_count:   { $sum: 1 },
      min_popularity: { $min: "$popularity" },
      avg_popularity: { $avg: "$popularity" }
    }
  },

  // 4: умова «популярного» артиста
  {
    $match: {
      tracks_count:   { $gte: 3 },
      min_popularity: { $gte: 60 }
    }
  },

  // 5: сортування і топ-20
  { $sort: { avg_popularity: -1, tracks_count: -1 } },
  { $limit: 20 },

  // 6: формат виводу
  {
    $project: {
      _id: 0,
      artist: "$_id",
      tracks_count: 1,
      min_popularity: { $round: ["$min_popularity", 1] },
      avg_popularity: { $round: ["$avg_popularity", 1] }
    }
  }
]);

printjson(popularArtists.toArray());