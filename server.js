const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
// const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

app.use(
  cors({
    origin: "http://localhost:3001", // Next.js frontend'in çalıştığı adres
  })
);

// JSON body parsing
app.use(express.json());

//TEMETTÜ GEÇMİŞİ
// 🔁 Dinamik JSON verisi API endpoint'i
app.get("/api/dividend/:ticker", (req, res) => {
  const ticker = req.params.ticker.toUpperCase(); // örn: TUPRS
  const filePath = path.join(
    __dirname,
    "data",
    "dividend-history",
    `${ticker}-history.json`
  );

  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("❌ Dosya okunamadı:", err);
      return res.status(404).json({ error: "Veri bulunamadı" });
    }

    try {
      const json = JSON.parse(data);
      res.json(json);
    } catch (parseErr) {
      console.error("❌ JSON parse hatası:", parseErr);
      res.status(500).json({ error: "JSON parse hatası" });
    }
  });
});
//YÜKSEK TEMETTÜ
app.get("/api/high-dividend", (req, res) => {
  const filePath = path.join(__dirname, "data", "high-dividend.json");

  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("Dosya okunamadı:", err);
      return res.status(500).json({ error: "Veri okunamadı" });
    }

    try {
      const json = JSON.parse(data);
      res.json(json);
    } catch (parseErr) {
      console.error("JSON parse hatası:", parseErr);
      res.status(500).json({ error: "JSON parse hatası" });
    }
  });
});

app.listen(PORT, () => {
  console.log(`✅ API çalışıyor: http://localhost:${PORT}/`);
});
