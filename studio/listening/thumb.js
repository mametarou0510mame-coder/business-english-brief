// node thumb.js <html> <out.jpg>
const { chromium } = require("playwright"), path = require("path");
const { execFileSync } = require("child_process");
if (!execFileSync("fc-match", ["Noto Sans CJK JP"]).toString().includes("Noto Sans CJK")) throw Error("install fonts-noto-cjk first: the Japanese text would fall back to another font");
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto("file://" + path.resolve(process.argv[2])); await p.evaluate(() => document.fonts.ready); await p.locator("#t").screenshot({ path: process.argv[3], type: "jpeg", quality: 92 }); await b.close(); })();
