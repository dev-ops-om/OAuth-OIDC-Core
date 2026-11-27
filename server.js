import "dotenv/config"; // Load .env FIRST before anything else
import app from "./src/app.js";
import connectDB from "./src/common/config/db.js";

const PORT = process.env.PORT || 8000;

// Connect to DB first, then start the HTTP server
// If DB fails, the whole server should fail — not start serving with no DB
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`OIDC Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to database:", err);
    process.exit(1); // Exit with error code — Docker will restart us
  });




