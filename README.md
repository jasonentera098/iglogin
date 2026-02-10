Summary
- Simple Node.js backend to receive login form and store identifier + hashed password into MySQL.

Setup MySQL with XAMPP

1. **Start XAMPP**
   - Open XAMPP Control Panel
   - Click "Start" next to Apache and MySQL

2. **Create Database**
   - Open browser and go to `http://localhost/phpmyadmin`
   - Click "New" (on left sidebar)
   - Enter database name: `ig_login`
   - Click "Create"

3. **Create User (optional but recommended)**
   - Click "User accounts" tab at top
   - Click "Add user account"
   - Username: `ig_user`
   - Host: `localhost`
   - Password: (set a password, e.g., `password123`)
   - Under "Database for user account", select `ig_login`
   - Check "Grant all privileges"
   - Click "Go"

Quick start

1. Install deps:

```bash
npm install
```

2. Set up MySQL database (see **Setup MySQL with XAMPP** above).

3. Copy `.env.example` to `.env` and update with your credentials:

```
DB_HOST=localhost
DB_USER=ig_user
DB_PASSWORD=password123
DB_NAME=ig_login
PORT=3000
```

(If you prefer using `root`, leave password blank or use your root password.)

4. Start server:

```bash
npm start
```

5. Open `login.html` in the browser and submit the form. Server will create the `logins` table automatically and insert records.

DB table schema (auto-created)

logins(id INT PK AUTO_INCREMENT, identifier VARCHAR(255), password_hash VARCHAR(255), created_at TIMESTAMP)

Security note
- Passwords are stored in plaintext in the database by design in this setup (not hashed). THIS IS VERY INSECURE and should never be used in production or for real user accounts. If this is for testing only, proceed with caution.
- To switch back to hashing, update `server.js` to use `bcrypt.hash()` before inserting and change the `logins` table column to `password_hash` (or keep `password` and store the hash there).
