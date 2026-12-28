require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (process.env.MONGO_URI) {
    await connectDB();
  } else if (process.env.NODE_ENV === "production") {
    throw new Error("MONGO_URI is required in production");
  } else {
    console.warn("Running without MongoDB (MONGO_URI not set)");
  }

  // 0.0.0.0 (not localhost) so the server is reachable from outside the
  // container / on Railway, where PORT is injected by the platform.
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Listening on ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
