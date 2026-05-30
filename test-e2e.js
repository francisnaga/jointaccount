const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  console.log("Starting Puppeteer...");
  const browser = await puppeteer.launch({ headless: 'new', defaultViewport: { width: 390, height: 844 } }); // iPhone size
  const page = await browser.newPage();
  
  try {
    console.log("Navigating to login...");
    await page.goto('http://localhost:3000/login');
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
    
    console.log("Filling credentials...");
    // Our login page uses standard Next.js form. Let's find the inputs.
    // Wait, the login page has "Email or Phone" and "Password"
    const inputs = await page.$$('input');
    if (inputs.length >= 2) {
      await inputs[0].type('efobifrancis53@gmail.com');
      await inputs[1].type('naga');
    } else {
      throw new Error("Could not find login inputs");
    }

    console.log("Clicking Login...");
    const buttons = await page.$$('button');
    let loginBtn = null;
    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text.includes('Log In') || text.includes('Log in')) {
        loginBtn = btn;
        break;
      }
    }
    
    if (loginBtn) {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 15000 }),
        loginBtn.click()
      ]);
    } else {
      // Maybe the button is a submit type
      await page.keyboard.press('Enter');
      await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 15000 });
    }

    const url = page.url();
    console.log("Current URL after login:", url);

    if (url.includes('/dashboard')) {
      console.log("✅ Successfully logged into Dashboard!");
      await page.screenshot({ path: path.join(__dirname, 'dashboard-screenshot.png') });
      console.log("Dashboard screenshot saved.");
    } else {
      console.log("❌ Failed to reach dashboard.");
      await page.screenshot({ path: path.join(__dirname, 'error-screenshot.png') });
    }

  } catch (err) {
    console.error("Test failed:", err);
  } finally {
    await browser.close();
  }
})();
