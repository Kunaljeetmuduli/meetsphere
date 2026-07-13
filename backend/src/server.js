import "dotenv/config";

import app from "./app.js";
import { env, validateEnv } from "./config/env.js";

const startServer = async () => {
  validateEnv();

  app.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
