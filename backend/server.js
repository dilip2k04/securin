const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 5000;
const cors = require('cors');
app.use(cors());


mongoose.connect('mongodb://localhost:27017/securin_day1')
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

const recipeSchema = new mongoose.Schema({
  cuisine: { type: String, required: true, default: 'Unknown' },
  title: { type: String, required: true, default: 'Untitled' },
  rating: { type: Number, default: 0 },
  prep_time: { type: Number, required: true, default: 0 },
  cook_time: { type: Number, required: true, default: 0 },
  total_time: { type: Number, required: true, default: 0 },
  description: { type: String, default: '' },
  nutrients: { type: mongoose.Schema.Types.Mixed, default: {} },
  serves: { type: String, default: '' },
  continent: { type: String, default: '' },
  country_state: { type: String, default: '' },
  url: { type: String, default: '' },
  ingredients: { type: [String], default: [] },
  instructions: { type: [String], default: [] }
}, { timestamps: true });

const Recipe = mongoose.model('Recipe', recipeSchema);

const insertJsonData = async () => {
  try {
    const filePath = path.join(__dirname, 'US_recipes_null.json');

    let jsonData;
    try {
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      if (!fileContent.trim()) throw new Error('JSON file is empty');
      jsonData = JSON.parse(fileContent);
    } catch (err) {
      throw new Error(`Failed to parse JSON file: ${err.message}`);
    }

    let dataArray = [];
    if (Array.isArray(jsonData)) {
      dataArray = jsonData;
    } else if (typeof jsonData === 'object' && jsonData !== null) {
      dataArray = Object.values(jsonData);
    } else {
      throw new Error('JSON data is not valid');
    }

    console.log(`Found ${dataArray.length} records in JSON`);

    const transformedData = dataArray.map((item, index) => {
      if (typeof item !== 'object' || item === null) {
        console.warn(`Skipping invalid item at index ${index}`);
        return null;
      }
      return {
        cuisine: item.cuisine || 'Unknown',
        title: item.title || 'Untitled',
        rating: Number(item.rating) || 0,
        prep_time: Number(item.prep_time) || 0,
        cook_time: Number(item.cook_time) || 0,
        total_time: Number(item.total_time) ||
                    (Number(item.prep_time || 0) + Number(item.cook_time || 0)),
        description: item.description || '',
        nutrients: item.nutrients || {},
        serves: item.serves || '',
        continent: item.Contient || item.continent || '',
        country_state: item.Country_State || item.country_state || '',
        url: item.URL || item.url || '',
        ingredients: Array.isArray(item.ingredients) ? item.ingredients : [],
        instructions: Array.isArray(item.instructions) ? item.instructions : []
      };
    }).filter(item => item !== null);

    if (transformedData.length === 0) {
      throw new Error('No valid data found after transformation');
    }

    await Recipe.deleteMany({});
    console.log('Cleared existing data from Recipe collection');

    const result = await Recipe.insertMany(transformedData, { ordered: false });
    console.log(`Inserted ${result.length} recipes into MongoDB`);

    const count = await Recipe.countDocuments();
    console.log(`Total documents now: ${count}`);
  } catch (err) {
    console.error('Error inserting JSON data:', err.message);
  }
};

app.get('/', (req, res) => {
  res.send('Backend running...');
});


app.get('/recipes', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const query = {};

    if (req.query.search) {
      query.title = { $regex: req.query.search, $options: "i" };
    }

    if (req.query.cuisine) {
      query.cuisine = { $regex: req.query.cuisine, $options: "i" };
    }

    if (req.query.minRating) {
      query.rating = { $gte: Number(req.query.minRating) };
    }

    const total = await Recipe.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const recipes = await Recipe.find(query)
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      success: true,
      currentPage: page,
      totalPages,
      totalRecipes: total,
      count: recipes.length,
      filters: query,
      data: recipes
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error fetching recipes",
      error: err.message
    });
  }
});


app.get('/filters', async (req, res) => {
  try {
    const cuisines = await Recipe.distinct("cuisine");
    const ratingsAgg = await Recipe.aggregate([
      {
        $group: {
          _id: null,
          minRating: { $min: "$rating" },
          maxRating: { $max: "$rating" }
        }
      }
    ]);
    const ratingRange = ratingsAgg.length > 0 ? ratingsAgg[0] : { minRating: 0, maxRating: 5 };
    res.json({
      success: true,
      cuisines,
      ratingRange
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error fetching filters",
      error: err.message
    });
  }
});


app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  await insertJsonData();
});

