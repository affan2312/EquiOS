const express = require("express");
const path = require("path");
const app = express();
const config = require("./config");
const cors = require("cors");

process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (_req, res) => res.status(200).send("OK"));

const port = process.env.PORT || 8080;

// Start listening immediately so Cloud Run health checks pass.
app.listen(port, "0.0.0.0", () => {
  console.log(`Server running on port ${port}`);
});

const startServer = async () => {
  try {
    console.log("Connecting to DB...");
    require("./model"); // or await db.connect()
    console.log("DB connected");

    const routes = require("./routes");
    app.use("/", routes);
    console.log("Routes loaded");

  } catch (err) {
    console.error("Startup failed:", err);
  }
};

setImmediate(startServer);
