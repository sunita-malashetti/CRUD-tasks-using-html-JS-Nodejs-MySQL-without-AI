# Full-Stack CRUD Interview Questions and Answers

This guide covers HTML, CSS, JavaScript, Node.js, Express, REST APIs, MySQL, validation, security, and the implementation in this project.

## General architecture

### 1. What does this application do?

It provides a browser-based directory for creating, reading, updating, and deleting users. HTML captures input, JavaScript calls APIs, Express processes requests, and MySQL persists data.

### 2. What is CRUD?

- **Create:** Insert a new row with `POST`.
- **Read:** Return rows with `GET`.
- **Update:** Modify a row with `PUT`.
- **Delete:** Remove a row with `DELETE`.

### 3. How do the frontend and backend communicate?

The frontend uses the browser `fetch()` API. It sends JSON to relative API paths such as `/api/users`. Express parses the JSON, validates it, executes SQL, and returns JSON.

### 4. Is this a same-origin application?

Yes. Express serves the HTML and JavaScript, and the browser calls `/api/...` on the same host and port. It normally needs no CORS configuration. CORS would be relevant if the frontend were served from a different origin.

### 5. What is a REST API?

REST is a client-server architectural style. A REST-style API uses HTTP methods and resource URLs to identify operations. This application uses `/api/users` for the collection and `/api/users/:id` for one user.

## HTML and frontend

### 6. How are frontend values captured?

JavaScript reads `userForm.elements.firstname.value`, `lastname.value`, `emailID.value`, and `passwordInput.value`. It trims names and email, creates an object, and sends it as JSON.

### 7. What does `event.preventDefault()` do?

It prevents the HTML form from performing normal navigation or a page reload. This allows JavaScript to send a `fetch()` request instead.

### 8. How does HTML validation work?

Attributes such as `required`, `type="email"`, `minlength`, `maxlength`, and `type="password"` activate native browser validation. JavaScript calls `reportValidity()` before the request.

### 9. Why is frontend validation not enough?

Browsers can be bypassed through developer tools or direct API calls. The backend repeats all important validation and must be considered the trust boundary.

### 10. What is the DOM?

The Document Object Model is the browser's object representation of HTML. JavaScript uses `getElementById()`, `createElement()`, `replaceChildren()`, and `appendChild()` or `append()` to read and update elements.

### 11. What is the difference between `textContent` and `innerHTML`?

`textContent` inserts plain text and is safer for user data. `innerHTML` parses HTML and can create security risks if untrusted data is inserted. This application uses `textContent` for API values.

### 12. How does the table update after CRUD operations?

After create, update, or delete, JavaScript calls `loadUsers()`. `GET /api/users` returns rows, and `renderUsers()` clears and rebuilds the table body.

## JavaScript

### 13. What does `fetch()` do?

`fetch()` makes an HTTP request asynchronously. It returns a `Response` promise. JavaScript reads `response.ok`, parses JSON, and handles success or errors.

### 14. What are async and await?

`async` declares a function that returns a promise. `await` pauses that function's continuation until the promise settles. It does not block the browser's entire JavaScript thread.

### 15. What is JSON?

JSON is JavaScript Object Notation. It is a text format for exchanging structured data. `JSON.stringify()` converts an object to a JSON string; `response.json()` converts an incoming JSON response to an object.

### 16. What conditions exist in the project?

Examples include checking whether `editingUserId` is null, whether an API response is successful, whether password text is empty, whether a user exists, and whether delete confirmation is accepted.

Example:

```javascript
const isEditing = editingUserId !== null;
```

This chooses create or update behavior.

### 17. What loop does the project use?

`renderUsers(users)` uses `for (const user of users)`. It iterates over the returned array and creates a table row for each user.

### 18. What is a ternary operator?

A ternary expression selects one of two values:

```javascript
const method = isEditing ? "PUT" : "POST";
```

It is equivalent to an `if`/`else` for assigning a value.

### 19. What is `window.confirm()`?

It asks the user to confirm or cancel an action. The delete function continues only if it returns `true`.

### 20. How are API errors shown?

The frontend helper reads `result.message` and throws an `Error` when `response.ok` is false. Form or directory status elements display the error message.

## Node.js and Express

### 21. What is Node.js?

Node.js is a JavaScript runtime for servers and command-line tools. It provides modules, asynchronous APIs, the file system, networking, and the process environment.

### 22. What is Express?

Express is a Node.js web framework. It simplifies routes, middleware, HTTP responses, static file serving, and JSON parsing.

### 23. What is middleware?

Middleware is a function in the request/response pipeline. The project uses `express.json()` to parse JSON and `express.static()` to serve frontend files.

### 24. Why does `express.json()` use a 10 KB limit?

The limit reduces abuse and prevents unexpectedly large JSON request bodies. Oversized bodies reach the central error handler and receive HTTP `413`.

### 25. What is a route parameter?

In `/api/users/:id`, `:id` is a route parameter. Express exposes it through `request.params.id`.

### 26. How does Express handle unknown API routes?

The application adds a fallback route under `/api` that returns `404` and a JSON message.

### 27. How are central errors handled?

The final middleware receives an error. It maps known errors to statuses and returns a generic `500` response for unexpected database errors. It logs the real server message to the console.

### 28. What does `app.listen()` do?

`app.listen(port, host, callback)` starts the HTTP server. It listens for browser requests on the configured host and port.

### 29. What is the default local URL?

The server defaults to `127.0.0.1:3000`, so the browser commonly opens `http://localhost:3000`.

### 30. What is the difference between HTTP and HTTPS?

HTTP is plain text and should not carry sensitive production data. HTTPS encrypts transport using TLS. This local project uses HTTP. Production should use HTTPS and secure environment configuration.

## package.json

### 31. What is `package.json`?

It is the npm manifest for the project. It stores metadata, scripts, dependencies, repository details, and module type.

### 32. What does `npm start` do here?

It executes the `start` script:

```json
"start": "node server.js"
```

### 33. What does `npm test` do here?

It runs Node syntax checks for `server.js` and `script.js`:

```json
"test": "node --check server.js && node --check script.js"
```

### 34. What is `package-lock.json`?

It records exact dependency versions and the dependency tree. It supports reproducible `npm install` behavior. It should be committed.

### 35. What is the difference between dependencies and devDependencies?

Dependencies are required by the application at runtime. DevDependencies are mainly for development tools and tests. This project uses `express` and `mysql2` as runtime dependencies.

### 36. Why is `"type": "commonjs"` important?

It tells Node.js to treat JavaScript files as CommonJS modules. The project uses `require()` rather than `import`.

## Database and SQL

### 37. What is MySQL?

MySQL is a relational database that stores data in tables with rows and columns. SQL is used to define and manipulate the data.

### 38. What is a table?

A table is a structured collection of rows. This project uses `users` with ID, name, email, and password columns.

### 39. What is a primary key?

A primary key uniquely identifies each table row. `users.id` is `INT UNSIGNED`, `AUTO_INCREMENT`, and the primary key.

### 40. What is a foreign key?

A foreign key is a constraint that references a primary key in another table. This single-table project does not currently use foreign keys.

### 41. What is an index?

An index is a database structure that speeds searches and constraint checks. Primary and unique keys create indexes. The project has indexes through `PRIMARY KEY (id)` and `UNIQUE KEY users_email_unique (emailID)`.

### 42. Why is email unique?

The application wants one account per email address. The database constraint prevents duplicate values even if application code is bypassed.

### 43. What is `VARCHAR`?

`VARCHAR(n)` stores variable-length text up to `n` characters. The project uses `VARCHAR(100)` for names, `VARCHAR(254)` for email, and `VARCHAR(255)` for password hashes.

### 44. What does `NOT NULL` mean?

The column is required and cannot contain SQL `NULL`. The application also validates the values before insert or update.

### 45. What does `AUTO_INCREMENT` do?

It automatically chooses the next integer for `id` when a row is inserted.

### 46. What is a transaction?

A transaction groups SQL operations so they are committed together or rolled back if an operation fails. This project does not explicitly begin multi-query transactions because each CRUD operation is one SQL statement.

### 47. What is a parameterized SQL query?

It separates SQL text from values:

```sql
SELECT * FROM users WHERE id = ?;
```

The MySQL driver replaces `?` with a separate value from the values array. This prevents normal SQL injection.

### 48. What is `pool.query()` versus `pool.execute()`?

This project uses `execute()` for parameterized SQL and `pool.query()` for table creation. A pool reuses connections and supports concurrent requests.

### 49. What data is returned on reads?

The API returns `id`, `firstname`, `lastname`, and `emailID`. It never returns the password hash.

### 50. What happens on an update with an empty password?

The SQL update excludes `password`, leaving the existing hash unchanged.

### 51. What happens on an update with a password?

The server generates a new random salt and hash, then includes `password = ?` in the update statement.

### 52. What is `affectedRows`?

`affectedRows` indicates how many rows a data-changing statement modified. The delete route and update route use it to detect missing users.

### 53. What is `insertId`?

MySQL returns `insertId` for the ID generated by an `INSERT` with `AUTO_INCREMENT`.

### 54. How does duplicate-email handling work?

The unique database key causes MySQL error `ER_DUP_ENTRY`. The central error handler maps it to HTTP `409`.

## HTTP and API

### 55. Which HTTP methods does the API use?

- `POST /api/users`
- `GET /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

### 56. What is a status code?

A status code describes the HTTP response. Common codes include `200`, `201`, `400`, `404`, `409`, `413`, and `500`.

### 57. Which statuses does this application use?

- `201`: create success
- `400`: invalid input or ID
- `404`: missing user or route
- `409`: duplicate email
- `413`: body too large
- `500`: unexpected server error

### 58. Why does create return `201` instead of `200`?

`201 Created` specifically communicates that the request created a new resource.

### 59. What is the response format?

Successful reads return JSON arrays or objects. Mutating operations return JSON with a message and public user data where appropriate. Errors return `{ "message": "..." }`.

### 60. What is the difference between HTTP 400 and 500?

`400` is a client/request problem. `500` means the server could not complete the operation because of an unexpected server or database issue.

## Security

### 61. How are passwords secured?

The server creates a random salt and derives a hash with `crypto.scrypt`. The salt and hash are combined into one stored string.

### 62. Does hashing provide encryption?

No. Encryption is reversible with a key. Password hashing is designed to be difficult to reverse. The application does not have a password decryption operation.

### 63. How does SQL injection prevention work here?

Request values are passed as parameter values rather than interpolated SQL. Also, IDs are parsed as positive integers.

### 64. What is XSS?

Cross-Site Scripting occurs when untrusted data is inserted as executable HTML or JavaScript. This app uses `textContent` for API values rather than placing record values in `innerHTML`.

### 65. What security controls are missing for production?

This educational project does not implement login sessions, authentication, authorization, CSRF protection, HTTPS/TLS, rate limiting, audit logs, or a dedicated database account. These are required or recommended for production.

## Testing and debugging

### 66. How should CRUD be manually tested?

Test create, list, retrieve, update, delete, invalid input, duplicate email, missing ID, and page reload persistence.

### 67. How can API responses be tested without the browser UI?

Use PowerShell with `Invoke-RestMethod` or a tool such as Postman. Example:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/users"
```

### 68. How can SQL errors be debugged?

Check the Node.js terminal. The central error handler logs `error.message` for unexpected errors. Use MySQL clients and `SHOW CREATE TABLE users` to inspect the database.

### 69. What syntax check is available?

Run:

```powershell
npm test
```

It checks both JavaScript entry files for syntax errors.
