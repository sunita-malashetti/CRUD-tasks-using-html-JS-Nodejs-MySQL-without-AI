# Peoplebook Full-Stack CRUD Application

Peoplebook is a complete Create, Read, Update, and Delete (CRUD) application built with HTML, CSS, vanilla JavaScript, Node.js, Express, and MySQL.

- Frontend: [index.html](index.html) and [script.js](script.js)
- Backend: [server.js](server.js)
- Database: MySQL database `crud-tasks`, table `users`
- Project metadata: [package.json](package.json)
- Database documentation: [DATABASE.md](DATABASE.md)
- Interview guide: [INTERVIEW-QA.md](INTERVIEW-QA.md)

## 1. Implementation overview

The browser opens `index.html`. JavaScript captures the form values, performs browser validation, and sends JSON requests to the Node.js server. Express receives the request, validates it again, hashes passwords when needed, and executes parameterized MySQL queries through `mysql2/promise`. Express returns JSON, and `script.js` updates the HTML table without reloading the page.

```text
Browser (HTML + JavaScript)
        |
        | HTTP request with JSON
        v
Node.js + Express server
        |
        | Parameterized SQL
        v
MySQL database
```

The application uses:

- **HTML** for the form and directory table.
- **CSS** inside `index.html` for layout and states.
- **JavaScript** for capture, validation, fetch requests, loops, conditions, and DOM updates.
- **Node.js** as the JavaScript runtime.
- **Express** for static files and REST-style JSON APIs.
- **MySQL** for persistent storage.
- **mysql2** for database connections and SQL execution.
- **Node.js `crypto.scrypt`** for salted password hashing.

## 2. How data is captured in the frontend

The form in [index.html](index.html) is identified by `id="userForm"`. Each input has a `name`:

| Input | JavaScript name | HTML validation |
| --- | --- | --- |
| First name | `firstname` | Required, maximum 100 characters |
| Last name | `lastname` | Required, maximum 100 characters |
| Email | `emailID` | Required, email format, maximum 254 characters |
| Password | `password` | Required on create, 8–128 characters |

The submit listener calls `event.preventDefault()` to prevent navigation and reload. It calls `reportValidity()`, then creates a JavaScript object:

```javascript
const user = {
    firstname: userForm.elements.firstname.value.trim(),
    lastname: userForm.elements.lastname.value.trim(),
    emailID: userForm.elements.emailID.value.trim(),
    password: passwordInput.value
};
```

The object is converted to JSON in `script.js` and passed to `fetch()` as the request body.

For the edit screen, `setEditMode(user)` copies existing values from the selected row into the form. The password field becomes optional because an existing password can remain unchanged.

## 3. Frontend validation

Frontend validation is implemented in [index.html](index.html) and [script.js](script.js).

HTML validation uses attributes:

```html
<input name="firstname" type="text" maxlength="100" required>
<input name="emailID" type="email" maxlength="254" required>
<input name="password" type="password" minlength="8"
       maxlength="128" required>
```

JavaScript uses `reportValidity()` before reading and sending the form values:

```javascript
event.preventDefault();
showFormStatus("");

if (!userForm.reportValidity()) {
    return;
}
```

Frontend validation improves the user experience, but it is not secure by itself. A user or tool can bypass the browser. Therefore, [server.js](server.js) repeats validation with server-side rules.

During editing:

- The password field is not required.
- An empty password means “keep the current password.”
- A value between 8 and 128 characters means “replace the password.”

## 4. Backend validation

The `validateUser()` function in [server.js](server.js) validates all API input independently from the frontend.

Backend rules are:

- The request body must be a JSON object, not an array or null.
- First name and last name must be strings, non-empty after trimming, and at most 100 characters.
- Email must be a string, at most 254 characters, and must match a basic email pattern.
- Email is normalized with `trim().toLowerCase()`.
- Password is required on create.
- Password is optional on update.
- If supplied on update, password must contain 8–128 characters.

Only validated values are used in SQL and JSON responses. The backend never trusts browser-side validation.

## 5. Frontend-to-backend API interaction

All pages and APIs are served by the same Node.js process. The browser therefore uses same-origin relative URLs such as `/api/users`.

The frontend `apiRequest()` helper:

1. Calls `fetch()` with a URL and options.
2. Reads and parses the JSON response.
3. Throws an error when the HTTP response is not successful.
4. Returns the parsed JSON for successful operations.

```javascript
async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "The request could not be completed.");
    }

    return result;
}
```

JSON content is sent with the header `Content-Type: application/json`. Express reads it using `express.json()`:

```javascript
app.use(express.json({ limit: "10kb" }));
```

| Operation | Frontend method | API | Express route |
| --- | --- | --- | --- |
| Create | `fetch(..., { method: "POST" })` | `/api/users` | `app.post("/api/users", ...)` |
| Read all | `fetch("/api/users")` | `/api/users` | `app.get("/api/users", ...)` |
| Read one | `fetch("/api/users/:id")` | `/api/users/:id` | `app.get("/api/users/:id", ...)` |
| Update | `fetch(..., { method: "PUT" })` | `/api/users/:id` | `app.put("/api/users/:id", ...)` |
| Delete | `fetch(..., { method: "DELETE" })` | `/api/users/:id` | `app.delete("/api/users/:id", ...)` |

Create example:

```javascript
await apiRequest("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user)
});
```

Example JSON body:

```json
{
  "firstname": "Alex",
  "lastname": "Morgan",
  "emailID": "alex@example.com",
  "password": "secure-password"
}
```

## 6. Conditions and loops

The project uses JavaScript conditions and loops to control behavior.

### Conditions

Conditions are used for:

- Required and edit-mode validation.
- Choosing `POST` or `PUT` from `editingUserId`.
- Keeping or replacing a password during update.
- Reporting success or error messages.
- Handling unknown IDs and duplicate emails.
- Confirming deletion with `window.confirm()`.

Example:

```javascript
const isEditing = editingUserId !== null;
const method = isEditing ? "PUT" : "POST";
const url = isEditing
    ? `/api/users/${editingUserId}`
    : "/api/users";
```

On the backend, the ternary operator and `if` statements select API behavior. Parameterized SQL also guards against SQL injection.

### Loops

The `renderUsers(users)` function uses a `for...of` loop to create one table row for each database record:

```javascript
for (const user of users) {
    const row = document.createElement("tr");
    // Create cells and Edit/Delete buttons
    userTableBody.appendChild(row);
}
```

The loop condition is the remaining users in the array. Each iteration reads the next user object and adds its DOM elements to the table.

## 7. Important implementation snippets

### Snippet 1: Frontend form submission

```javascript
userForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!userForm.reportValidity()) return;

    const user = {
        firstname: userForm.elements.firstname.value.trim(),
        lastname: userForm.elements.lastname.value.trim(),
        emailID: userForm.elements.emailID.value.trim(),
        password: passwordInput.value
    };

    // POST for create and PUT for update
});
```

### Snippet 2: Frontend API helper

```javascript
async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "The request failed.");
    }
    return result;
}
```

### Snippet 3: Backend validation

```javascript
function validateUser(body, { requirePassword = true } = {}) {
    const firstname = typeof body?.firstname === "string"
        ? body.firstname.trim() : "";
    const lastname = typeof body?.lastname === "string"
        ? body.lastname.trim() : "";
    const emailID = typeof body?.emailID === "string"
        ? body.emailID.trim().toLowerCase() : "";

    if (!firstname || firstname.length > 100) {
        return { error: "First name is required and must be 100 characters or fewer." };
    }
    // Email and password checks follow here.
}
```

### Snippet 4: Password hashing and parameterized insert

```javascript
const salt = crypto.randomBytes(16).toString("hex");
const key = await scrypt(password, salt, 64);
const passwordHash = `scrypt$${salt}$${key.toString("hex")}`;

await pool.execute(
    "INSERT INTO users (firstname, lastname, emailID, password) VALUES (?, ?, ?, ?)",
    [firstname, lastname, emailID, passwordHash]
);
```

## 8. Database operations

The server creates the table automatically on startup if it does not exist.

```sql
CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    firstname VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NOT NULL,
    emailID VARCHAR(254) NOT NULL,
    password VARCHAR(255) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY users_email_unique (emailID)
);
```

The five main CRUD operations are:

| CRUD action | SQL |
| --- | --- |
| Create | `INSERT INTO users ...` |
| Read all | `SELECT id, firstname, lastname, emailID FROM users ORDER BY id DESC` |
| Read one | `SELECT ... WHERE id = ?` |
| Update | `UPDATE users SET ... WHERE id = ?` |
| Delete | `DELETE FROM users WHERE id = ?` |

Every data value is passed with `?` placeholders through `pool.execute()`. Password hashes are stored in the `password` column and are never returned by `SELECT` queries.

See [DATABASE.md](DATABASE.md) for complete schema, query, indexing, and data-operation details.

## 9. Running the application

### Requirements

- Node.js 18 or newer
- npm
- MySQL 8 or a compatible MySQL server

### Step 1: Create the database

Connect to MySQL and run:

```sql
CREATE DATABASE `crud-tasks`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### Step 2: Install dependencies

Run this in the project directory:

```powershell
npm install
```

This reads [package.json](package.json) and installs Express and mysql2. It may also generate or update `package-lock.json`.

### Step 3: Configure MySQL

The default server settings are:

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `root` | MySQL username |
| `DB_PASSWORD` | empty | MySQL password |
| `DB_NAME` | `crud-tasks` | Database name |
| `HOST` | `127.0.0.1` | Node.js listen address |
| `PORT` | `3000` | HTTP port |

PowerShell example:

```powershell
$env:DB_USER = "app_user"
$env:DB_PASSWORD = "your-local-password"
$env:DB_NAME = "crud-tasks"
```

Do not commit real passwords or production credentials.

### Step 4: Start the Node.js server

```powershell
npm start
```

This runs `node server.js`, as configured by the `start` script in `package.json`.

Alternatively:

```powershell
node server.js
```

Keep the terminal open while using the application. The server must remain running.

### Step 5: Open the application

Open:

```text
http://localhost:3000
```

- The application uses **HTTP**, not HTTPS, in this local development setup.
- The protocol is `http`.
- The host is `localhost`.
- The Node.js server listens on port `3000` by default.
- MySQL listens on port `3306` by default and is separate from the web server.

Changing `PORT` changes the HTTP port. Changing `DB_PORT` changes the MySQL connection port.

## 10. How Express serves the application

The server registers Express static-file middleware:

```javascript
app.use(express.static(__dirname));
```

This serves files directly from the project directory. For example:

- `http://localhost:3000/index.html`
- `http://localhost:3000/script.js`
- `http://localhost:3000/display.html`

Opening `http://localhost:3000` generally serves `index.html` as the directory index.

Express middleware has an execution order:

1. JSON body parser
2. Static file middleware
3. CRUD API routes
4. Unknown API route handler
5. Central error handler

## 11. package.json

[package.json](package.json) is Node.js/npm's project manifest. It describes the application and provides repeatable commands.

Important fields in this project:

| Field | Purpose |
| --- | --- |
| `name` | npm package/project name |
| `version` | Project version |
| `main` | Default entry file for the package (the application actually starts through the npm script) |
| `scripts.start` | Runs `node server.js` with `npm start` |
| `scripts.test` | Checks JavaScript syntax with `node --check` |
| `dependencies` | Runtime packages required by the application |
| `express` | Web and API server framework |
| `mysql2` | Promise-based MySQL client |
| `cors` | Declared CORS dependency; not currently required because frontend/API use the same origin |
| `repository` | Source repository location |
| `license` | Package license identifier |
| `type: "commonjs"` | Uses `require()` and `module.exports` rather than ES module syntax |

`package-lock.json` records the exact dependency tree for reproducible installs. Commit both `package.json` and `package-lock.json` when dependencies change.

Useful package scripts:

```powershell
npm start
npm test
npm install
npm install express mysql2
```

## 12. HTTP status and response behavior

| Status | Meaning in this application |
| --- | --- |
| `201` | User created |
| `400` | Invalid JSON or invalid request field |
| `404` | User or API endpoint not found |
| `409` | Duplicate email due to the unique database key |
| `413` | Request body larger than 10 KB |
| `500` | Unexpected database or server error |

Success and error messages use JSON. Passwords are not included in API list or detail responses.

## 13. Security and data handling

- Passwords are salted and hashed with `scrypt`; plaintext password values are not stored.
- SQL values are supplied as `?` placeholders to prevent normal SQL injection.
- Browser validation and server validation both exist.
- API responses exclude the password column.
- Request bodies are limited to 10 KB.
- User IDs are checked as positive safe integers.
- Email addresses are lowercased and stored as unique values.
- Database error details are logged on the server and not returned to clients.

## 14. Testing checklist

Run syntax checks:

```powershell
npm test
```

Then manually verify:

1. Start MySQL and the Node.js server.
2. Open `http://localhost:3000`.
3. Submit empty and invalid form values.
4. Create a user.
5. Confirm the directory refreshes with a new row.
6. Edit the user with a new password.
7. Edit the user with an empty password and confirm the password remains usable/unchanged.
8. Try a duplicate email and confirm a `409` response.
9. Delete the user and confirm the row disappears.
10. Reload the page and confirm existing records remain in MySQL.
