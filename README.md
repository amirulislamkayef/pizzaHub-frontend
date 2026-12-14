PizzaHub is a role-based pizza ordering and delivery platform. Customers discover pizza menu items and place delivery orders, vendors manage their restaurant menu and incoming orders, and administrators manage users, review menu submissions, and monitor vendor transactions.

The project uses a Next.js frontend, an existing Express.js backend, MongoDB, Better Auth, Stripe Checkout for Vendor Premium access, and ImgBB for image hosting.
Documentation note: This README describes the assignment requirements and the project-specific architecture instructions supplied for PizzaHub. Replace placeholders with your actual repository/deployment details. Verify each feature in the running application before claiming it is complete.

Table of Contents
- Project Overview
- User Roles
- Features
- Technology Stack
- Architecture
- Suggested Folder Structure
- Database Design
- Authentication and Authorization
- Menu Approval
- Ordering Workflow
- Vendor Premium Payment
- Image Upload
- Search Filtering and Sorting
- Environment Variables
- Installation
- Run Locally
- API Overview
- Security
- UI/UX
- Testing Checklist
- Deployment
- Submission Information
- Assignment Notes
Project Overview
PizzaHub connects customers with pizza vendors through one platform.
- Customers can browse approved and active menu items, search and filter the menu, view item details, and place orders with delivery information.
- Vendors can manage their restaurant profile, menu items, and customer orders. Vendors can upgrade to Premium to unlock the expanded menu allowance and promotional benefits.
- Administrators can manage users, review menu submissions, manage menu items, and view vendor payment transactions.
The goal is to build a functional marketplace rather than a collection of static pages.
User Roles
Role	Permissions
customer / user	Browse menu items, view details, place orders, view personal orders, and cancel eligible pending orders
vendor	Manage restaurant/profile information, create and manage own menu items, view incoming orders, update eligible order statuses, and manage Premium access
admin	Manage users, review menu items, manage inappropriate content, view platform data, and inspect payment transactions


Admin accounts must not be created through public signup. Admin access must be assigned securely by an authorized administrator.
Features
Public Website
- Responsive homepage with a pizza-focused hero section.
- Featured approved and active menu items.
- Pizza category browsing.
- Public menu browsing without requiring login.
- Search by item name; filter by category and location.
- Sort menu items by price ascending or descending.
- Loading, empty, and error states.
- Responsive navigation and footer.
Authentication
- Email/password registration and login.
- Google authentication.
- Optional profile image during registration.
- Customer and Vendor role selection.
- Password validation: at least 6 characters, including one uppercase and one lowercase letter.
- Role-aware redirects after login.
- Protected private pages and dashboard routes.
- Server-side session and role verification.
Customer
- View pizza item details.
- Place orders with delivery date, address, and optional message.
- View personal order history and status.
- Cancel eligible pending orders.
- Access a Customer Dashboard.
Vendor
- Access a Vendor Dashboard.
- Manage restaurant/profile information.
- Create, view, update, and delete own menu items.
- Upload menu item images.
- View item approval status and availability.
- View incoming customer orders.
- Accept or reject pending orders according to the order rules.
- View Premium status and payment history.
- Premium benefits include the configured expanded menu allowance, Premium badge, and featured placement.
Admin
- View dashboard statistics.
- Search users by name/email and filter by role.
- Block or unblock users if this optional feature is implemented.
- Review pending menu items.
- Approve, reject, update, or remove menu items.
- View all menu items and platform orders.
- View Vendor Premium transactions.
- Inspect payment records without editing them to falsely mark payments successful.
Optional Enhancements
The assignment asks candidates to choose at least two optional enhancements, such as dark/light mode, reviews and ratings, order status timeline, favorites/wishlist, or email notifications. List only features actually implemented in the deployed project.
Technology Stack
Frontend: Next.js App Router, React, JavaScript/JSX (or TypeScript only where the actual project uses it), Tailwind CSS, ShadCN UI, Framer Motion/Motion, Lucide React.

Backend: Node.js, Express.js, MongoDB, MongoDB Node.js Driver.

Authentication: Better Auth, MongoDB adapter, Google OAuth, session/JWT-based protected API verification.

Payments: Stripe Checkout for Vendor Premium access only. Customer pizza orders do not use real Stripe payments.

Image hosting: ImgBB for menu item images as required by the assignment. Profile image upload may also use ImgBB if enabled.

Common packages: next, react, react-dom, express, mongodb, better-auth, @better-auth/mongo-adapter, stripe, cors, dotenv, multer, framer-motion, lucide-react, tailwindcss, and ShadCN dependencies. Check both actual package.json files for the definitive installed package list.
Architecture
The project uses two applications:
- Next.js Client: renders pages, layouts, forms, dashboards, and reusable components; communicates with Express over HTTP.
- Existing Express Server: hosts application backend APIs; verifies sessions and roles; handles menu items, approval, orders, admin operations, image uploads, and payment verification.
- MongoDB: stores Better Auth data and application business data.
- Better Auth: manages registration, login, Google OAuth, and sessions.
- Stripe: processes Vendor Premium payments only.
- ImgBB: hosts uploaded images and returns image URLs stored in MongoDB.
Request flow: the client sends a request to Express; Express verifies authentication/permissions, accesses MongoDB or an external service, and returns a response for the client to display.
Suggested Folder Structure
The exact folders may differ. Preserve the existing repository structure and do not create duplicate servers or unnecessary API layers.
PizzaHub/
├── pizzahub-client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── lib/
│   ├── package.json
│   └── .env.local
└── pizzahub-server/
    ├── index.js
    ├── lib/
    ├── middleware/
    ├── routes/
    ├── package.json
    └── .env
This is illustrative, not a claim that every folder already exists. Follow the actual source tree.
Database Design
Better Auth manages its own authentication collections. The application business data should use the collections below unless the current implementation has a documented equivalent.
Better Auth Users
Typical application fields include:
Field	Description
name	User's full name
email	Unique email address
image	Profile image URL, if provided
role	customer, vendor, or admin
isBlocked	Whether the account is blocked
businessName	Vendor restaurant/business name, if collected
subscriptionPlan	free or premium, if used
premium	Premium access flag, if used by the implementation


Actual field names must match the configured Better Auth model.
menuItems
Field	Description
vendorId	Reference to vendor user
itemName	Pizza/menu item name
category	Menu category
description	Item description
price	Item price
location	Restaurant area/city
images	Hosted image URL(s)
status	pending, approved, rejected, or inactive
createdAt	Creation timestamp


orders
Field	Description
itemId	Reference to a menu item
vendorId	Reference to the vendor
customerId	Reference to the customer
deliveryDate	Requested delivery date
deliveryAddress	Delivery address
message	Additional instructions
status	pending, accepted, rejected, or cancelled
createdAt	Order creation timestamp


transactions
Field	Description
vendorId	Vendor who made the payment
plan	Purchased plan
amount	Payment amount
currency	Payment currency
stripeSessionId	Stripe Checkout Session ID
stripeSubscriptionId	Subscription reference, only if applicable
status	Payment status
createdAt	Transaction timestamp


Use suitable indexes, including unique identifiers for payment sessions and indexes for frequently queried ownership/status fields.
Authentication and Authorization
- Use Better Auth for email/password and Google authentication.
- Public signup may create only Customer and Vendor accounts.
- Never accept an Admin role from public signup or trust a role supplied by the browser.
- Keep authentication secrets and OAuth credentials in server-side environment variables.
- Verify the authenticated user on Express for every protected operation.
- Check role permissions on the backend, not only by hiding frontend links.
- Verify resource ownership before updating or deleting menu items and orders.
- Blocked users must not access protected platform features.
- Return 401 Unauthorized for unauthenticated requests and 403 Forbidden for users without permission.
- A user must not access another role's dashboard by changing the URL.
Menu Approval
1. A Vendor submits a menu item.
2. The backend validates the Vendor and submitted fields.
3. The item is saved with pending status.
4. Admin reviews the item and approves or rejects it.
5. Only approved and active items appear on the public menu and homepage.
6. Pending or rejected items must not be publicly orderable.
7. Vendors can manage only their own menu items.
Free and Premium Plans
Plan	Menu item allowance	Benefits
Free	Maximum 3 active menu items	Basic Vendor Dashboard and order management
Premium	Unlimited active menu items	Premium badge, featured placement, and Free plan features


Enforce the allowance on the Express backend. Never rely on a frontend-only Premium check.
Ordering Workflow
1. A customer opens an approved and active menu item.
2. The customer submits delivery date, delivery address, and optional message.
3. The backend obtains the customer, vendor, item, and price from trusted session/database data.
4. The order is saved with pending status.
5. The Vendor can accept or reject a pending order.
6. The Customer can view the latest order status.
7. The Customer can cancel only an eligible pending order.
Order rules:
- Authentication is required to place an order.
- Vendors cannot order their own menu items.
- Admins cannot place customer orders.
- Only approved and active menu items can be ordered.
- Prevent duplicate active orders for the same item and delivery date.
- Customers can access only their own orders.
- Vendors can access/manage only orders belonging to their menu items.
- Validate status transitions on the backend.
- Do not use Stripe for customer pizza orders.
Vendor Premium Payment
Stripe Checkout is used only for Vendor Premium access.

The payment process should:
1. Verify the authenticated Vendor on the backend.
2. Prevent an already-Premium Vendor from purchasing again.
3. Create a Checkout Session using the server-side Stripe Secret Key and configured Price ID.
4. Use the authenticated Vendor's email rather than an arbitrary email supplied by the frontend.
5. Redirect the Vendor to Stripe Checkout.
6. Verify the resulting payment directly with Stripe on the backend.
7. Confirm that the session belongs to the authenticated Vendor and that the expected price and payment status are correct.
8. Record the transaction and activate Premium only after successful verification.
9. Make repeated verification requests safe and prevent duplicate transaction records.
Project-specific payment decision: The custom implementation instructions supplied for this codebase explicitly prohibit Stripe webhooks and request an Express verify-payment API that retrieves and verifies the Checkout Session directly with Stripe. This differs from the assignment PDF, which asks for verified Stripe webhook events. The no-webhook approach is therefore a project-specific deviation and may not satisfy that assignment checkbox. Confirm with the evaluator if strict PDF compliance is required.

Do not expose the Stripe Secret Key in frontend code. Do not activate Premium based only on a success-page redirect or frontend message.
Image Upload
The assignment requires menu item images to be uploaded as files using ImgBB.

Recommended flow:
1. Vendor selects an image file.
2. Client sends the file to the existing Express backend.
3. Express validates file type and size.
4. Express uploads the file to ImgBB using the server-side API key.
5. Express returns the hosted image URL.
6. The application saves the URL in the menu item document.
7. The client displays the hosted image.
Keep IMGBB_API_KEY server-side. Never expose it through a NEXT_PUBLIC_ variable. Profile image upload is optional in the assignment; if enabled, use the same secure server-side upload pattern.
Search, Filtering, and Sorting
Browse Menu should support:
- Search by menu item name.
- Filter by category.
- Filter by location.
- Sort by price ascending.
- Sort by price descending.
- Pagination or another controlled loading strategy for larger datasets.
The Express API should validate query parameters and safely construct MongoDB filters/sort objects. Do not accept arbitrary MongoDB query objects from the client.
Challenge Implementation Notes
For the advanced search/sorting challenge, document the supported query parameters (for example search, category, location, sort, page, and limit), how Express validates them, how MongoDB filters/sorts are built, and what pagination metadata is returned.

For the JWT/token challenge, document where the client obtains the token/session, how it is sent with protected requests, which Express middleware verifies signature/expiration, how role middleware restricts routes, and how invalid/expired/forbidden requests are handled. Fill in the actual endpoint and middleware names from the codebase.
Environment Variables
The following are variable names, not credentials. Add values locally and configure required values in the deployment provider. Use the exact names referenced by the current source code.
Client — .env.local
NEXT_PUBLIC_SERVER_URL=
BETTER_AUTH_URL=
Server — .env
PORT=
NODE_ENV=
CLIENT_URL=

MONGODB_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
BETTER_AUTH_DB_URI=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

STRIPE_SECRET_KEY=
STRIPE_PRICE_ID=

IMGBB_API_KEY=
Some variables may not be needed in both applications depending on the final Better Auth hosting arrangement. Keep the README synchronized with the actual client/server .env usage.
Environment Variable Safety
- Never commit .env, .env.local, or other secret files.
- Keep .env.example files with variable names and empty values only.
- Never expose MONGODB_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_SECRET, STRIPE_SECRET_KEY, or IMGBB_API_KEY to the browser.
- Rotate any secret that has accidentally been committed or shared publicly.
Installation
Requirements
- Node.js version supported by the installed Next.js/backend packages.
- npm.
- MongoDB database/Atlas access.
- Google OAuth credentials if Google login is enabled.
- Stripe account and test-mode API keys.
- ImgBB API key.
Clone the Repositories
The assignment asks for separate client and server repositories.
git clone <CLIENT_REPOSITORY_URL>
git clone <SERVER_REPOSITORY_URL>
Install Client Dependencies
cd pizzahub-client
npm install
Install Server Dependencies
In another terminal:
cd pizzahub-server
npm install
Create the client .env.local and server .env files and configure valid local credentials. Configure MongoDB, Google OAuth callback URLs, Stripe test keys/Price ID, ImgBB, and the trusted client origin in Express CORS settings.
Run Locally
Run the backend and frontend in separate terminals.
Express Server
cd pizzahub-server
npm run dev
If no dev script exists, use the script defined in the server package.json (for example npm start or node index.js).
Next.js Client
cd pizzahub-client
npm run dev
Open the local URL printed by Next.js, commonly http://localhost:3000. Configure NEXT_PUBLIC_SERVER_URL to point to the Express API base URL.
API Overview
All application business APIs should be implemented in the existing Express server under the project's Express-only backend architecture. The following are API groups, not claims about exact implemented route paths. Replace them with the actual paths from the server.
API Group	Responsibilities
Authentication	Better Auth endpoints and session/user lookup
Users/Profile	Profile information and editable profile fields
Menu Items	Create, list, search, filter, sort, update, and delete menu items
Menu Approval	Admin pending list, approve, reject, and manage items
Orders	Create orders, customer history/cancellation, vendor incoming orders and status updates
Premium/Stripe	Create Checkout Session, verify payment, retrieve payment status/history
ImgBB	Validate/upload image files and return hosted image URLs
Admin	User management, menu management, transactions, dashboard statistics
Dashboard	Role-specific overview statistics and recent activity


Required API behavior:
- Validate request bodies and query parameters.
- Verify sessions and roles on protected routes.
- Verify ownership before updates/deletes.
- Calculate order prices/totals from database values, not frontend values.
- Never trust frontend role, Premium, approval, or payment status.
- Use consistent response/error formats and appropriate HTTP status codes.
- Avoid duplicate or overlapping endpoints.
Security
- Keep secrets in server-side environment variables.
- Use Better Auth session verification and secure cookie settings.
- Verify role permissions in Express middleware.
- Validate every incoming request.
- Prevent IDOR by checking ownership for every protected resource.
- Never trust user IDs, roles, prices, order totals, approval status, or Premium status from the client.
- Verify payments directly with Stripe on the backend.
- Prevent duplicate payment processing.
- Restrict Vendors to their own menu items and orders.
- Restrict Customers to their own orders.
- Restrict Admin APIs to Admin users.
- Do not expose passwords, tokens, or sensitive authentication fields in Admin responses.
- Configure CORS for trusted frontend origins only.
- Use HTTPS in production.
- Keep .env files out of Git.
UI/UX
- Pizza-themed palette using warm reds, oranges, and cream backgrounds.
- Consistent typography, spacing, buttons, and heading styles.
- Responsive layouts for mobile, tablet, and desktop.
- Consistent menu card sizes and image ratios.
- Role-based dashboard sidebar and main content area.
- Clear status badges and readable tables.
- Loading skeletons, empty states, and error states.
- Toast notifications for success/failure; do not use browser alert().
- Confirmation dialogs for destructive actions.
- Subtle animations that do not interfere with usability.
- ShadCN components and reusable UI patterns.
- Dark/light mode if implemented.
Testing Checklist
Authentication
- [ ] Customer signup works.
- [ ] Vendor signup works.
- [ ] Admin cannot register publicly.
- [ ] Email/password login works.
- [ ] Google login works.
- [ ] Session persists after refreshing a private route.
- [ ] Role-based redirects work.
- [ ] Blocked users cannot access protected features.
Menu Items
- [ ] Public users can browse approved and active items.
- [ ] Search, category/location filters, and price sorting work.
- [ ] Vendor can create/manage only their own items.
- [ ] Free plan item limit is enforced by the backend.
- [ ] New items start as pending.
- [ ] Admin can approve/reject items.
- [ ] Pending/rejected/inactive items are not publicly orderable.
- [ ] ImgBB upload validation and error handling work.
Orders
- [ ] Customer can order an eligible item.
- [ ] Delivery date and address are saved.
- [ ] Vendor cannot order their own item.
- [ ] Duplicate active orders are prevented.
- [ ] Customer sees only their own orders.
- [ ] Vendor sees only orders for their own items.
- [ ] Vendor can accept/reject only pending orders.
- [ ] Customer can cancel only eligible pending orders.
- [ ] Admin can view all orders.
Premium Payments
- [ ] Only Vendors can create Premium Checkout Sessions.
- [ ] Checkout uses configured Price ID and authenticated Vendor identity.
- [ ] Stripe Secret Key is server-only.
- [ ] Unpaid/cancelled sessions do not activate Premium.
- [ ] Backend verifies the actual Stripe payment.
- [ ] Repeated verification does not create duplicate transactions.
- [ ] Already-Premium Vendors cannot purchase again.
- [ ] Premium access is reflected after refreshing user/session data.
Admin and Deployment
- [ ] Admin can manage users and menu items.
- [ ] Admin can inspect transactions but cannot falsify payment status.
- [ ] Dashboard statistics use real database data.
- [ ] Unauthorized API requests return the correct status.
- [ ] Production routes work after direct navigation and refresh.
- [ ] CORS, cookies, and session persistence work in production.
- [ ] No secrets are committed to Git.
- [ ] Client production build succeeds.
- [ ] Server starts and handles production requests without errors.
Do not mark a checklist item complete until it has been tested.
Deployment
1. Deploy the Express server and configure its production environment variables.
2. Deploy the Next.js client and set NEXT_PUBLIC_SERVER_URL to the deployed Express API base URL.
3. Configure the production client origin in Express CORS settings.
4. Configure Better Auth production URL, trusted origins, cookie settings, and Google OAuth callback URL.
5. Configure MongoDB network access and credentials for the production server.
6. Configure Stripe keys and the correct Premium Price ID.
7. Configure the ImgBB API key on the server only.
8. Test signup, login, Google OAuth, private route refresh, menu APIs, orders, image uploads, and Premium payment verification on the deployed site.
9. Confirm the live website loads without errors and private routes remain accessible after refresh.
Never publish environment files or secrets in either repository.
Submission Information
Update these placeholders before submitting.
Item	Link
Live Website	<YOUR_LIVE_WEBSITE_URL>
Client GitHub Repository	<YOUR_CLIENT_REPOSITORY_URL>
Server GitHub Repository	<YOUR_SERVER_REPOSITORY_URL>


Provide authorized Admin test credentials through the course's required secure submission method. Do not publish real passwords or secrets in this README.
- Admin Email: <PROVIDE_SECURELY>
- Admin Password: <PROVIDE_SECURELY>
The assignment asks for at least 20 meaningful client-side commits and 12 meaningful server-side commits, with separate GitHub repositories and descriptive commit messages. Do not create meaningless commits just to increase the count.
Assignment Notes
- The assignment PDF asks for Stripe webhook verification for Premium activation. The custom project instructions supplied for this codebase explicitly prohibit webhooks and request an Express verify-payment API that retrieves and verifies the Checkout Session directly with Stripe. This is a deliberate difference; confirm with the evaluator if strict PDF compliance is required.
- The assignment specifies ImgBB file upload for menu item images. A manually pasted image URL alone does not satisfy that file-upload requirement unless the evaluator permits it.
- Customer pizza orders do not require Stripe payment. Stripe is for Vendor Premium access only.
- Blocking users from the Admin panel is marked optional in the assignment update.
- The assignment asks for at least two optional enhancements. Document only those that are actually implemented.
- Exact installed packages, API paths, repository URLs, environment variables, and deployed features must be checked against the current source code before final submission.