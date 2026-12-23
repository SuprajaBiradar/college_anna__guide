# College Anna Guide — Firebase-connected website

The existing Home, Admission Services, About Us, Contact Us pages and their assets/styles are retained. Reviews & Questions now use Firebase Authentication and Cloud Firestore with live updates. The legacy PHP/SQLite backend has been removed from this package.

## Localhost setup (XAMPP)

1. Extract this ZIP into `C:\xampp1\htdocs\`.
2. Confirm the resulting file exists: `C:\xampp1\htdocs\college-anna-guide\index.html`.
3. Start **Apache** in XAMPP. MySQL is not needed.
4. Open the homepage: `http://localhost/college-anna-guide/`
5. Open Reviews & Questions: `http://localhost/college-anna-guide/reviews.html`
6. Open admin moderation: `http://localhost/college-anna-guide/admin.html`

If you extract into a different folder name, change `college-anna-guide` in the URLs to match that folder name.

## Firebase setup required

The Firebase web app config for project `college-anna-guide-56e88` is in `js/firebase.js`.

1. In Firebase Console → Authentication → Sign-in method, enable **Email/Password**.
2. In Authentication → Users, create the administrator account.
3. Open `firestore.rules`, replace `YOUR_ADMIN_EMAIL` with the exact admin email address, and publish the entire file in Firebase Console → Firestore Database → Rules.
4. Ensure Firestore Database is created in the same project.
5. Test by submitting a review and a question on `reviews.html`. Both are saved as `pending`.
6. Sign in at `admin.html`. Approve reviews; for questions, write an optional team response and choose **Save response & publish**. You can delete submissions.
7. Keep the Reviews & Questions page open while moderating: approved reviews/questions update live using Firestore listeners (no 12-second polling).

## Collections and behaviour

- `reviews`: name, course, message, rating, status, createdAt
- `questions`: name, course, message, status, createdAt; admin may add `response`
- Public visitors can read approved entries and submit pending entries.
- Only the authenticated admin email configured in Firestore Rules can read all submissions, approve, update, or delete.
- Admin login uses Firebase Authentication. Never put an admin password or service-account private key in website files.

## Security notes

The Firebase browser configuration is expected to be present in client-side JavaScript; it is not an admin secret. Firestore Rules enforce permissions. Before public launch, restrict the Firebase API key to the website domains in Google Cloud Console and consider enabling Firebase App Check and abuse monitoring. Firestore rules do not provide per-IP rate limiting.

## Remaining page preservation

The following original pages and assets were not edited: `index.html`, `services.html`, `about.html`, `contact.html`, `css/style.css`, `js/main.js`, images and video assets. Only `reviews.html`, `admin.html`, the review/admin JavaScript modules, Firebase setup, rules, and this README were updated.
