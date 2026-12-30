---
description: Debug Meta/Facebook Graph API integration issues
---

This workflow helps you diagnose issues with the Facebook/Instagram integration.

1. Run the debug script:

   ```bash
   npm run skill:debug-social
   ```

2. Follow the interactive prompts to:
   - Check if your `META_APP_ID` and `META_APP_SECRET` are properly loaded.
   - Generate a Login URL to test the OAuth flow manually in a browser.
   - Exchange an Authorization Code for an Access Token.
   - Inspect an existing Access Token to see what permissions and pages it has access to.
