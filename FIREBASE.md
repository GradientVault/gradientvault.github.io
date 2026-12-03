# Firebase likes

Create a Firebase project for Gradient Vault and register a web app. Enable
Anonymous under Authentication → Sign-in method, then create a Realtime Database.

Copy the five public web configuration values into a local `.env` using
`.env.example`, and make the same variables available to the production build.
Use the Realtime Database URL, including its region-specific hostname.

Publish `database.rules.json` from the Realtime Database Rules tab or with
`firebase deploy --only database --project YOUR_PROJECT_ID`.

The database exposes anonymous vote IDs so the static site can count votes
without a server. Rules allow signed-in anonymous users to modify only their
own vote. No service account key is needed. With no Firebase configuration,
likes use browser storage. Those local votes are not imported into Firebase.
