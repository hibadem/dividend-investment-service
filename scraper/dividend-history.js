const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

async function getTable(hisse) {
  const url = `https://fintables.com/sirketler/${hisse}/sermaye-artirimlari-temettuler`;

  const browser = await puppeteer.launch({
    headless: true, // Tarayıcı görünür şekilde açılır
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-blink-features=AutomationControlled", // bot algılamasını engeller
    ],
  });

  const page = await browser.newPage();

  // Puppeteer'ın yakalanmaması için user-agent değiştirelim
  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
  );

  await page.goto(url, { waitUntil: "networkidle2" });

  // sayfanın tamamen yüklenmesini bekliyoruz
  await new Promise((resolve) => setTimeout(resolve, 5000));

  await page.waitForSelector("table");

  try {
    await page.waitForSelector("table", { timeout: 10000 });

    // const tableData = await page.$$eval("table tbody tr", (rows) => {
    //   return rows.map((row) => {
    //     const cells = row.querySelectorAll("td");
    //     return Array.from(cells).map((cell) => cell.innerText.trim());
    //   });
    // });
    const tables = await page.$$("table");

    const tableData = await page.evaluate((table) => {
      const rows = table.querySelectorAll("tbody tr");
      return Array.from(rows).map((row) => {
        const cells = row.querySelectorAll("td");
        return Array.from(cells).map((cell) => cell.innerText.trim());
      });
    }, tables[0]);

    console.log("✅ JSON verisi:", tableData);
    const jsonFileName = `${hisse}-history.json`;
    const jsonPath = path.join(
      __dirname,
      "../data/dividend-history",
      jsonFileName
    );
    fs.writeFileSync(jsonPath, JSON.stringify(tableData, null, 2), "utf8");
    return tableData;
  } catch (error) {
    console.error("Tablo bulunamadı veya veri çekilemedi:", error.message);
    return [];
  } finally {
    await browser.close();
  }
}

const stocks = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../data", "high-dividend.json"), "utf8")
);

async function processStocks() {
  for (const stock of stocks) {
    await getTable(stock.ticker);
  }
}

processStocks();
