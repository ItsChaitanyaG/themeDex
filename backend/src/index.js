import dotenv from "dotenv";

dotenv.config({
  path: "./.env",
});

import app from "./app.js";
import connectDB from "./db/index.js";

const port = process.env.PORT || 5001;

await connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((err) => {
    console.log("DB connection failed :", err);
  });

// app.listen(port, () => {
//   console.log(`Server is running on port ${port}`);
// })
