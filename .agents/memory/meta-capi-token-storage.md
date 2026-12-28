---
name: Meta CAPI token storage
description: The project's chosen way to configure and protect the Meta Conversions API token.
---

Enter the Meta CAPI token through the admin Settings page and store only authenticated ciphertext in MongoDB. Never return the token or ciphertext to the browser after saving. The encryption key is derived from `SESSION_SECRET`; rotating that secret means the token must be entered again.

**Why:** the user requested frontend entry and database persistence instead of putting the Meta access token itself in environment variables.

**How to apply:** preserve encrypted-at-rest storage when changing Meta tracking settings or APIs, and keep the CAPI token separate from ordinary public settings.
