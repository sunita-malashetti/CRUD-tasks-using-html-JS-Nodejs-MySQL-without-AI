# CRUD-tasks-using-html-JS-Nodejs-MySQL-without-AI

A small user-registration example built with HTML, JavaScript, Express, and MySQL.

## Prerequisites

- Node.js
- MySQL

Create a `crud-tasks` database and a `users` table:

```sql
CREATE DATABASE IF NOT EXISTS `crud-tasks`;

CREATE TABLE IF NOT EXISTS `crud-tasks`.`users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `firstname` VARCHAR(100) NOT NULL,
  `lastname` VARCHAR(100) NOT NULL,
  `emailID` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`emailID`)
);
```

## Run

```bash
npm install
npm start
```

Open `http://localhost:3000`.

Database settings can be overridden with `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `PORT`.
The HTTP listener is available on all network interfaces by default. Set `HOST=127.0.0.1` to listen only locally.

## Retrieve users

Click **Load users** on the registration page, or send a `GET` request to `http://localhost:3000/users`. The response is a JSON array containing each user's first name, last name, and email address. Passwords are not included.