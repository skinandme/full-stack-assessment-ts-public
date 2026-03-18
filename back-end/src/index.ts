import { createApp } from "./app.js";
import { createDb } from "./core/db.js";
import { config } from "./core/config.js";

const db = createDb(config.databaseUrl);
const app = createApp(db);

app.listen(config.port, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${config.port}`);
});
