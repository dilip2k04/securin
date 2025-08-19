import { useState, useEffect } from "react";
import axios from "axios";
import RecipeList from "./components/RecipeList";
import Pagination from "./components/Pagination";
import "./index.css";
function App() {
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [minRating, setMinRating] = useState("");
  const [cuisineOptions, setCuisineOptions] = useState([]);
  const [ratingRange, setRatingRange] = useState({ minRating: 0, maxRating: 5 });

  const fetchRecipes = async (page) => {
    try {
      const params = {
        page,
        limit,
        ...(search && { search }),
        ...(cuisine && { cuisine }),
        ...(minRating && { minRating }),
      };

      const res = await axios.get("http://localhost:5000/recipes", { params });
      setRecipes(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("Error fetching recipes:", err.message);
    }
  };

  const fetchFilters = async () => {
    try {
      const res = await axios.get("http://localhost:5000/filters");
      if (res.data.success) {
        setCuisineOptions(res.data.cuisines);
        setRatingRange(res.data.ratingRange);
      }
    } catch (err) {
      console.error("Error fetching filter options:", err.message);
    }
  };

  useEffect(() => {
    fetchRecipes(page);
  }, [page, search, cuisine, minRating]);

  useEffect(() => {
    fetchFilters();
  }, []);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <div className="container">
      <h1 className="title">Recipe Explorer</h1>

      <div className="filters">
        <input
          type="text"
          placeholder="Search recipes..."
          value={search}
          onChange={handleFilterChange(setSearch)}
        />

        <select value={cuisine} onChange={handleFilterChange(setCuisine)}>
          <option value="">All Cuisines</option>
          {cuisineOptions.map((c, idx) => (
            <option key={idx} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select value={minRating} onChange={handleFilterChange(setMinRating)}>
          <option value="">Any Rating</option>
          {Array.from(
            { length: ratingRange.maxRating - ratingRange.minRating + 1 },
            (_, i) => ratingRange.minRating + i
          ).map((r) => (
            <option key={r} value={r}>
              {r}+
            </option>
          ))}
        </select>
      </div>

      <RecipeList recipes={recipes} />
      <Pagination page={page} setPage={setPage} totalPages={totalPages} />
    </div>
  );
}

export default App;
