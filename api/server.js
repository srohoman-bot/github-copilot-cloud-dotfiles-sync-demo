import { createApp } from "./app.js";
import { createStore } from "./store.js";

const port = Number(process.env.PORT ?? 3000);
const store = createStore(process.env.DATA_FILE ?? "data/tasks.json");

createApp(store).listen(port, () => {
  console.log(`api listening on :${port}`);
});
