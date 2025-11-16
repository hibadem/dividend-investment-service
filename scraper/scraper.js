const puppeteer = require("puppeteer");
const cheerio = require("cheerio");

const fs = require("fs");

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  await page.goto(
    "https://tr.tradingview.com/markets/stocks-turkey/market-movers-high-dividend/",
    {
      waitUntil: "networkidle2",
    }
  );

  // İlgili div'i bekle
  await page.waitForSelector("div.tableWrap-SfGgNYTG");

  // Div'in outerHTML'ini al
  const tableDivHTML = await page.evaluate(() => {
    const div = document.querySelector("div.tableWrap-SfGgNYTG");
    return div ? div.outerHTML : "Div bulunamadı.";
  });

  // HTML şablonu oluştur
  const fullHtml = `
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>TradingView Table</title>
</head>
<body>
  ${tableDivHTML}
</body>
</html>
`;

  // Dosyaya yaz
  fs.writeFileSync("tradingview-table.html", fullHtml, "utf-8");

  console.log("✅ 'tradingview-table.html' dosyası oluşturuldu.");

  // HTML içeriğini bir dosyadan okuyabilirsin veya doğrudan bir string olarak da yazabilirsin
  // const html = fs.readFileSync("table.html", "utf-8");

  const $ = cheerio.load(fullHtml);

  const rows = $("tbody tr");
  const data = [];

  rows.each((i, row) => {
    const cells = $(row).find("td");

    const item = {
      ticker: $(cells[0]).find("a").text().trim(),
      dividendYieldForward: $(cells[1]).text().trim(),
      price: $(cells[2])
        .text()
        .replace(/\s*TRY\s*/, "")
        .trim(),
      changePercent: $(cells[3]).text().trim(),
      volume: $(cells[4]).text().trim(),
      relativeVolume: $(cells[5]).text().trim(),
      marketCap: $(cells[6])
        .text()
        .replace(/\s*TRY\s*/, "")
        .trim(),
      peRatio: $(cells[7]).text().trim(),
      epsDiluted: $(cells[8])
        .text()
        .replace(/\s*TRY\s*/, "")
        .trim(),
      epsGrowth: $(cells[9]).text().trim(),
      dividendYieldTTM: $(cells[10]).text().trim(),
      sector: $(cells[11]).text().trim(),
      analystRating: $(cells[12]).text().trim(),
    };

    data.push(item);
  });

  console.log(JSON.stringify(data, null, 2));
  fs.writeFileSync("../data/high-dividend.json", JSON.stringify(data, null, 2));

  await browser.close();
})();
