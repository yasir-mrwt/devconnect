import app from "./src/app.js";
import { config } from "./src/config/env.js";

const port = config.port;

app.listen(port, () => {
  console.log(`server is listening at port : http://localhost:${port}`);
});
