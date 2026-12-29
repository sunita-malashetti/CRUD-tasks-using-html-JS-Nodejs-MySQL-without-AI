# Database Guide: Schema and CRUD Operations

This document explains the MySQL database used by the Peoplebook application. The database name is `crud-tasks`, and the application uses one table named `users`.

## Database setup

Connect to MySQL and create the database:

```sql
CREATE DATABASE `crud-tasks`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

`utf8mb4` supports standard text and a wide range of Unicode characters. `utf8mb4_unicode_ci` provides Unicode-aware, case-insensitive comparison behavior.

The server creates the table with `CREATE TABLE IF NOT EXISTS` during startup.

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

## Table: users

| Column | Type | Constraint | Purpose |
| --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | Primary key, auto increment | Unique user identifier |
| `firstname` | `VARCHAR(100)` | Not null | User first name |
| `lastname` | `VARCHAR(100)` | Not null | User last name |
| `emailID` | `VARCHAR(254)` | Not null, unique | Lowercase normalized email |
| `password` | `VARCHAR(255)` | Not null | Salted `scrypt` password hash |

### ID

`INT UNSIGNED` stores positive integer IDs. `AUTO_INCREMENT` generates the next value automatically. `PRIMARY KEY` makes `id` unique and indexed.

### Names

Names are limited by both application validation and `VARCHAR(100)`. The backend trims names before saving.

### Email

The backend normalizes emails to lowercase before insertion or update. The `UNIQUE` constraint prevents different users from storing the same email.

The application performs the insert or update and then catches MySQL error code `ER_DUP_ENTRY`. It returns HTTP `409 Conflict` with a JSON message instead of exposing the SQL error.

### Password

The password column does not store plaintext passwords. It stores an encoded hash with this format:

```text
scrypt$<16-byte-random-salt-in-hex>$<64-byte-derived-key-in-hex>
```

A 16-byte random salt is generated for every password operation. The hash is generated using Node.js `crypto.scrypt`.

## Queries used by the application

### 1. Create table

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

Purpose: ensure the table exists during server startup.

### 2. Create a user

```sql
INSERT INTO users (firstname, lastname, emailID, password)
VALUES (?, ?, ?, ?);
```

JavaScript:

```javascript
const [result] = await pool.execute(
    "INSERT INTO users (firstname, lastname, emailID, password) VALUES (?, ?, ?, ?)",
    [firstname, lastname, emailID, passwordHash]
);
```

`result.insertId` contains the generated primary key.

### 3. Read all users

```sql
SELECT id, firstname, lastname, emailID
FROM users
ORDER BY id DESC;
```

Purpose: return the directory newest ID first. The `password` column is deliberately not selected.

### 4. Read one user

```sql
SELECT id, firstname, lastname, emailID
FROM users
WHERE id = ?;
```

The backend passes `id` as the replacement value for `?`. This prevents normal SQL injection. If no row is returned, the API returns `404`.

### 5. Update name and email

```sql
UPDATE users
SET firstname = ?, lastname = ?, emailID = ?
WHERE id = ?;
```

JavaScript adds the password column dynamically only when the password field is non-empty:

```sql
UPDATE users
SET firstname = ?, lastname = ?, emailID = ?, password = ?
WHERE id = ?;
```

If a password is supplied, the server hashes it before creating the SQL values.

### 6. Delete a user

```sql
DELETE FROM users
WHERE id = ?;
```

If `affectedRows` is zero, the user ID does not exist or could not be deleted. The API returns `404` for a missing ID.

## Data operations

### Insert

The `INSERT` operation:

1. Receives JSON from the browser.
2. Validates and normalizes fields.
3. Hashes the password.
4. Runs a parameterized insert.
5. Returns `201` and the created public user fields.

### Select

The `SELECT` operations:

- Return public fields only.
- Never select or expose password hashes.
- Use `ORDER BY id DESC` for all records.
- Filter by `WHERE id = ?` for one record.

### Update

The `UPDATE` operation:

- Updates first name, last name, and email.
- Changes password only when a non-empty password was supplied.
- Uses the `id` as the row selector.
- Detects missing IDs and duplicate emails.

### Delete

The `DELETE` operation removes the matching row permanently.

In this application, deletion has no soft-delete column. A deleted row cannot be restored by the application; database backups or transaction rollback would be required.

## Keys and constraints

### Primary key

```sql
PRIMARY KEY (id)
```

`id` uniquely identifies each row. It is also the natural join key if the schema later gains related tables.

### Unique constraint

```sql
UNIQUE KEY users_email_unique (emailID)
```

The unique key prevents duplicate normalized email values. It is also useful for fast email lookups.

### Not-null constraints

Every application column is required. `password` stores a hash, not an empty plaintext password.

## Parameterized queries

The application uses `pool.execute(sql, values)` with question marks:

```javascript
await pool.execute(
    "SELECT id, firstname, lastname, emailID FROM users WHERE id = ?",
    [id]
);
```

The MySQL driver safely sends values separately from the SQL statement. This prevents normal SQL injection by ensuring input is not interpreted as SQL code.

Do not construct SQL by concatenating email or name values directly:

```javascript
// Unsafe example - do not use
pool.query(`SELECT * FROM users WHERE id = ${id}`);
```

## Connection pool

`server.js` uses:

```javascript
mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "crud-tasks",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
```

A pool creates and reuses database connections. `connectionLimit: 10` allows up to 10 connections in this pool.

## Environment configuration

| Variable | Default |
| --- | --- |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_USER` | `root` |
| `DB_PASSWORD` | empty |
| `DB_NAME` | `crud-tasks` |

Use an application-specific MySQL user with only the required privileges instead of `root` in a deployed environment.

## Useful manual SQL commands

Select all public user fields:

```sql
SELECT id, firstname, lastname, emailID
FROM users;
```

Find a user by email:

```sql
SELECT id, firstname, lastname, emailID
FROM users
WHERE emailID = ?;
```

Count users:

```sql
SELECT COUNT(*) AS user_count
FROM users;
```

Delete one test user:

```sql
DELETE FROM users
WHERE id = 1;
```

Reset the table in a development database:

```sql
DROP TABLE IF EXISTS users;
```

Warning: `DROP TABLE` and `DELETE FROM users` permanently remove data without an application undo option.

## Backup and restore basics

Create a MySQL dump:

```powershell
mysqldump -u root -p crud-tasks users > users.sql
```

Restore:

```powershell
mysql -u root -p crud-tasks < users.sql
```

Use backups before schema changes or large deletions.
