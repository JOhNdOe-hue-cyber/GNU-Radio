---
description: Test the Brand Intelligence Scraper against a live URL
---

This workflow allows you to quickly test the scraping logic against any website without running the full application.

1. Run the scraper test with a target URL:

   ```bash
   npm run skill:test-scraper <url>
   ```

   **Example:**

   ```bash
   npm run skill:test-scraper https://dental-example.com
   ```

2. The script will output:
   - Success/Failure status
   - Time taken
   - The full JSON object extracted from the site (colors, fonts, services, etc.)
