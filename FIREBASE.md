# Shared likes

The site uses Firebase Anonymous Authentication and Realtime Database. Without the public Firebase settings it saves likes in local storage.

## Update the allowed gradient IDs

1. Open the Gradient Vault project in [Firebase Console](https://console.firebase.google.com/). Select Realtime Database and open Rules.
2. Compare the live rules with [database.rules.json](database.rules.json). Keep a copy of the current rules. If there are additional rules in the console, preserve them and update only the ID pattern in the write condition under `gradientLikes/$gradient/$uid`.
3. In Rules Playground, simulate writes of `true` as an anonymous Firebase user at `gradientLikes/1006/<your-test-uid>`. The UID must match the simulated user. Check that ID 1007, a different UID and an unauthenticated write are denied.
4. Click Publish when ready. This changes the live database rules independently of the site deployment. Existing likes do not need migration.

The current pattern allows IDs 1 through 1006. When adding new gradient families, check the highest assigned ID and update the pattern before releasing the site.
