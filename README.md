# Happy Paws

Happy Paws is a web app I built for my SE204.3 assignment. The idea is simple: pet owners in Sri Lanka can ask questions about their pets (vaccines, illnesses, food, behaviour and so on) and registered vet clinics answer them. Owners can also message a clinic privately if they need to share more details.

Before a clinic can answer anything, it has to send a registration request, and the admin approves it. I didn't want just anyone answering pet health questions.

The backend is Spring Boot and the frontend is Next.js. They live in two folders in this repo:

- `backend` - Spring Boot API, runs on port 8080
- `frontend` - Next.js app, runs on port 3000

## What it does

**Pet owners** can sign up, add their pets, and ask questions either to all clinics or to one specific clinic. They get an email when a clinic answers. They can mark answers as helpful, reply to them, and mark the question as resolved once their problem is sorted. There's also a clinic directory where you can search by district or service, and a private chat with clinics.

**Clinics** have two kinds of accounts. The clinic admin is the person who registered the clinic. They can invite the rest of their team by email and pick a job title for each person: veterinary surgeon, vet nurse or clinic assistant. The title shows next to every answer, so owners know who they're getting advice from. Clinic staff answer questions and reply to chats on behalf of the clinic.

**System staff** look through new clinic registration requests and leave notes for the admin. They also moderate the site, which means hiding spam or bad answers (and restoring them if it was a mistake).

**The admin** approves or rejects clinics, can edit or delete them, manages all user accounts and adds system staff.

Some other things worth mentioning:

- Emails go out through Gmail SMTP: invites, clinic approval or rejection, new answers and password resets
- The chat is real time, using WebSockets with STOMP. It shows unread counts and "seen" ticks
- Logins use JWT tokens, and passwords are hashed with BCrypt
- Swagger UI is set up, so you can try every endpoint from the browser
- There's a demo data seeder that fills the database with sample clinics, owners, pets, questions and chats, so the app isn't empty the first time you run it

## Tech used

- Backend: Spring Boot 4, Java 25, Spring Security, Spring Data JPA, MySQL 8, Spring WebSocket, Spring Mail, springdoc-openapi
- Frontend: Next.js 16, TypeScript, Tailwind CSS 4, Motion (for animations), lucide-react icons, @stomp/stompjs

## How to run it

You'll need Java 25, Node.js (20.9 or newer) and MySQL 8 installed. To send emails, you also need a Gmail account with an app password. You can create one in your Google account under Security, then App passwords.

**1. Make a MySQL user**

You don't need to create the database yourself, because the app does that on startup. You just need a user for it:

```sql
CREATE USER 'happypaws'@'localhost' IDENTIFIED BY 'your-password';
GRANT ALL PRIVILEGES ON happypaws_db.* TO 'happypaws'@'localhost';
FLUSH PRIVILEGES;
```

**2. Add your local settings**

I kept passwords and keys out of Git. There's an example file you can copy:

```bash
cd backend/src/main/resources
cp application-local.properties.example application-local.properties
```

Then open `application-local.properties` and fill in:

- `spring.datasource.password` - the MySQL password from step 1
- `app.jwt.secret` - any long random string (`openssl rand -base64 64` works)
- `app.admin.password` - the password you want for the admin account
- `spring.mail.username` and `spring.mail.password` - your Gmail address and its app password

**3. Start the backend**

```bash
cd backend
./mvnw spring-boot:run
```

The first time it runs, it creates the tables, the admin account and the demo data. Swagger is at http://localhost:8080/swagger-ui/index.html

**4. Start the frontend**

In a second terminal:

```bash
cd frontend
echo "NEXT_PUBLIC_API_URL=http://localhost:8080" > .env.local
npm install
npm run dev
```

Then open http://localhost:3000

## Accounts for testing

The admin is `admin@happypaws.lk`, with whatever password you set in step 2.

All the demo accounts use the password `Demo1234`:

- `dinithi@demo.happypaws.lk` - pet owner (has two pets and an unread chat message)
- `tharindu@demo.happypaws.lk` - pet owner
- `ruwan@demo.happypaws.lk` - clinic admin for the Colombo clinic
- `kasun@demo.happypaws.lk` - veterinary surgeon at the Kandy clinic
- `ishara@demo.happypaws.lk` - clinic assistant at the Kandy clinic

If you log in as the admin, there's a clinic from Jaffna waiting for approval and a spam post that has already been hidden, so you can try both features straight away.

If you don't want the demo data, set `app.demo.enabled=false` in `application.properties` before the first run.

## Main API routes

The full list is in Swagger. These are the main groups:

- `/api/auth/...` - register, login, clinic registration request, forgot password, set password
- `/api/questions` and `/api/clinics` - public, no login needed to read
- `/api/pets`, `/api/owner/...` - pet owner features
- `/api/clinic/...` - clinic inbox, answering and managing staff
- `/api/conversations` - private chat (and `/ws` for the WebSocket connection)
- `/api/staff/...` - clinic request reviews and moderation
- `/api/admin/...` - approving clinics and managing users

## Author

Kavindu Ayesh - SE204.3 Software Engineering
