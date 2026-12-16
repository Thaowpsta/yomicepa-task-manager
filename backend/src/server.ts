import { createApp } from "./app";
import { ENVIRONMENT } from "./config/env";

const app = createApp();

app.listen(ENVIRONMENT.PORT, () => {
  console.info(`TickWise API listening on port ${ENVIRONMENT.PORT}`);
});