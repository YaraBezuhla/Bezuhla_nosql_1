db = db.getSiblingDB("spotify");

//Завдання 3. Нетипові треки
const tempoOutliers = db["tracks"].aggregate([
  // 1: статистика по жанру + усі треки жанру в масиві
  {
    $group: {
      _id: "$track_genre",
      avg_tempo:    { $avg: "$audio_features.tempo" },
      stddev_tempo: { $stdDevPop: "$audio_features.tempo" },
      tracks: {
        $push: {
          _id: "$_id",
          track_name: "$track_name",
          popularity: "$popularity",
          artists: "$artists",
          audio_features: { tempo: "$audio_features.tempo" }
        }
      }
    }
  },

  // 2: поріг для нетипових треків
  {
    $addFields: {
      outlier_threshold: {
        $add: ["$avg_tempo", { $multiply: [2, "$stddev_tempo"] }]
      }
    }
  },

  // 3: формат результату + відбір треків вище порогу
  {
    $project: {
      _id: 0,
      genre: "$_id",
      avg_tempo: 1,
      outlier_threshold: 1,
      outlier_tracks: {
        $filter: {
          input: "$tracks",
          as: "track",
          cond: {
            $gt: ["$$track.audio_features.tempo", "$outlier_threshold"]
          }
        }
      }
    }
  },

  // 4: сортування за назвою жанру
  { $sort: { genre: 1 } }
]);

// Результат великий, тому зберігаємо його у файл, а не виводимо в термінал.
const fs = require("fs");
const outputDir = "results";
const outputPath = outputDir + "/part2_03_tempo_outliers.json";

const result = tempoOutliers.toArray();
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputPath, EJSON.stringify(result, null, 2), "utf8");

print("Жанрів: " + result.length);
print("Результат збережено у файл: " + outputPath);