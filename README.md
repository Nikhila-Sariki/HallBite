# HallBite — Complete Frontend Prototype

A vanilla HTML, CSS and JavaScript implementation for the SNVH HallBite task.

## Run locally
1. Extract this folder.
2. Open the `HallBite-Complete` folder in VS Code.
3. Open `index.html` with VS Code Live Server, or open it directly in a browser.
4. Use the top navigation to explore the student portal.
5. Open **Admin Portal** and sign in with the demo PIN `2468`.

## Included functionality
- Student home dashboard and navigation
- Weekly menu with dish search and day/meal/type filters
- Food ratings (1–5 stars), averages and highest-rated dish
- Poll voting with one vote per browser per poll
- Anonymous feedback submission and feedback board
- Admin PIN gate (demo only)
- Admin add/edit/delete menu items
- Admin create/update poll
- Admin feedback status management (Pending / Reviewed / Resolved)
- Dashboard statistics
- Responsive layout for desktop and mobile

## Data and security limitations
This is a frontend-only prototype. Data is stored in the current browser's `localStorage`.
It does not synchronise across different devices or browsers. The demo PIN is client-side
and is not secure authentication. Change `ADMIN_PIN` in `js/app.js` for a private demo,
but use a real backend/authentication system before production deployment.
Sample menu items are illustrative, not an official SNVH menu.

## Reset sample data
Open browser developer tools → Application/Storage → Local Storage and delete
`hallbite_data_v1`, then refresh the page.
