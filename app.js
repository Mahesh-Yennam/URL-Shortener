import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ShortUrl from "./models/urlModel.js";

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.set("view engine", "ejs");

app.get("/", async (req, res) => {
  try {
    const urls = await ShortUrl.find();
    res.render("index", { urls });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

app.get("/:shortUrl", async (req, res) => {
  console.log(req.params);
  const { shortUrl } = req.params;
  try {
    const urlEntry = await ShortUrl.findOne({ shortUrl });
    if (urlEntry) {
      urlEntry.clicks++;
      await urlEntry.save();
      return res.redirect(urlEntry.originalUrl);
    }
    res.status(404).send("URL not found");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

app.post("/shorten", async (req, res) => {
  const { originalUrl } = req.body;
  try {
    let shortUrl = await ShortUrl.findOne({ originalUrl });
    if (!shortUrl) {
      shortUrl = new ShortUrl({ originalUrl });
      await shortUrl.save();
    }
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
