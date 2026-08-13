import { chromium } from 'playwright';

(async () => {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    console.log("Navigating to login...");
    await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'login_page.png' });

    // Find the student demo button
    // 🧪 Development Demo — Quick Login -> Student (has text 'Student' and GraduationCap icon or something)
    console.log("Looking for Student demo button...");
    const button = page.locator('button:has-text("Student")').first();
    await button.click();

    console.log("Waiting for navigation or toast...");
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'after_student_login.png' });

    const currentUrl = page.url();
    console.log("Current URL after click:", currentUrl);

    await browser.close();
})();
