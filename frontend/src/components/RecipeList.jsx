import { useState } from "react";
import "../index.css";

function RecipeList({ recipes }) {
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  if (!recipes.length) {
    return <p className="empty">No recipes found...</p>;
  }

  return (
    <div>
      <div className="grid">
        {recipes.map((recipe, idx) => (
          <div
            key={idx}
            className="card"
            onClick={() => setSelectedRecipe(recipe)}
          >
            <h2>{recipe.title}</h2>
            <p><b>Cuisine:</b> {recipe.cuisine}</p>
            <p><b>Rating:</b> {recipe.rating}</p>
            <p><b>Serves:</b> {recipe.serves}</p>
            <p><b>Total Time:</b> {recipe.total_time} mins</p>
            <a
              href={recipe.url}
              target="_blank"
              onClick={(e) => e.stopPropagation()}
              className="btn"
            >
              View Recipe
            </a>
          </div>
        ))}
      </div>

      {selectedRecipe && (
        <div className="modal-overlay" onClick={() => setSelectedRecipe(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedRecipe(null)}>✖</button>
            <h2>{selectedRecipe.title}</h2>
            <p><b>Description:</b> {selectedRecipe.description || "No description available"}</p>

            <h3>Ingredients:</h3>
            <ul>
              {selectedRecipe.ingredients?.map((ing, i) => (
                <li key={i}>{ing}</li>
              ))}
            </ul>

            <h3>Instructions:</h3>
            <ol>
              {selectedRecipe.instructions?.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>

            <h3>Nutrients:</h3>
            <table border={1}>
              <tr>
                <td>
                    <pre>{JSON.stringify(selectedRecipe.nutrients, null, 2)}</pre>
                </td>
              </tr>
            </table>
            
          </div>
        </div>
      )}
    </div>
  );
}

export default RecipeList;
