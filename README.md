\# MailFlow Orbit — Email Scheduler



A full-stack email scheduling application developed for the OutBox Labs Software Development Intern assignment.



\## Overview



MailFlow Orbit allows users to compose, schedule, track and preview emails through an interactive dashboard. It uses Redis and BullMQ for persistent background job scheduling and Ethereal Email for safe SMTP testing.



\## Features



\- User registration and login

\- JWT authentication

\- Email composition and scheduling

\- Scheduled, sent and failed email views

\- Live countdown for upcoming emails

\- Interactive delivery calendar

\- Email search and filtering

\- Delivery delay calculation

\- Ethereal email previews

\- Automatic dashboard refresh

\- Persistent background email processing

\- Configurable rate limiting and concurrency

\- Automatic retry and recovery mechanisms

\- Responsive dark-themed interface



\## Technology Stack



\*\*Frontend:\*\* React, TypeScript, Vite, CSS, Axios, Lucide React, React Hot Toast.



\*\*Backend:\*\* Node.js, Express.js, TypeScript, JWT, bcryptjs.



\*\*Database:\*\* MySQL.



\*\*Queue and Scheduling:\*\* Redis, BullMQ.



\*\*Email Service:\*\* Nodemailer and Ethereal Email.



\## Project Structure



```text

MailFlow/

├── backend/

│   ├── src/

│   │   ├── config/

│   │   ├── middleware/

│   │   ├── queues/

│   │   ├── routes/

│   │   ├── services/

│   │   ├── workers/

│   │   └── server.ts

│   ├── database.sql

│   ├── .env.example

│   ├── package.json

│   └── tsconfig.json

├── frontend/

│   ├── src/

│   │   ├── assets/

│   │   ├── components/

│   │   ├── pages/

│   │   ├── services/

│   │   ├── types/

│   │   ├── App.tsx

│   │   ├── index.css

│   │   └── main.tsx

│   ├── .env.example

│   └── package.json

├── .gitignore

└── README.md

```



\## Prerequisites



\- Node.js compatible with the installed Vite version

\- npm

\- MySQL Server

\- Docker Desktop or Redis Server

\- Ethereal Email account



\## Installation and Setup



\### 1. Database Setup



Open MySQL Workbench and execute `backend/database.sql`.



This creates the `mailflow` database and the required `users` and `emails` tables.



\### 2. Start Redis



For a new Redis installation using Docker:



```bash

docker run -d --name mailflow-redis -p 127.0.0.1:6379:6379 -v mailflow-redis-data:/data --restart unless-stopped redis:7-alpine redis-server --appendonly yes --maxmemory-policy noeviction

```



If the container already exists:



```bash

docker start mailflow-redis

```



Verify Redis:



```bash

docker exec mailflow-redis redis-cli ping

```



Expected response: `PONG`.



\### 3. Backend Setup



```bash

cd backend

npm install

```



Copy `.env.example` to `.env` and configure the MySQL credentials, JWT secret, Redis connection and SMTP credentials.



Start the backend:



```bash

npm run dev

```



Backend URL: http://localhost:5000



\### 4. Start the Email Worker



Open another terminal:



```bash

cd backend

npm run worker

```



The worker processes scheduled email jobs independently of the frontend.



\### 5. Frontend Setup



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



Frontend URL: http://localhost:5173



The frontend defaults to the local backend API. Copy `.env.example` to `.env` if a custom API URL is required.



\## Ethereal Email Configuration



1\. Visit https://ethereal.email/

2\. Create a test email account.

3\. Copy the SMTP username and password.

4\. Configure the backend `.env` file.



```env

SMTP\_HOST=smtp.ethereal.email

SMTP\_PORT=587

SMTP\_USER=your\_ethereal\_email

SMTP\_PASS=your\_ethereal\_password

```



Ethereal captures test messages without delivering them to real recipient inboxes.



\## System Architecture



```text

React Dashboard

&#x20;      |

&#x20;      v

Express REST API

&#x20;      |

&#x20;      v

MySQL Database

&#x20;      |

&#x20;      v

Redis / BullMQ Delayed Queue

&#x20;      |

&#x20;      v

Background Email Worker

&#x20;      |

&#x20;      v

Nodemailer / Ethereal SMTP

&#x20;      |

&#x20;      v

Update Email Status in MySQL

```



\## Scheduling and Persistence



Email requests are stored in MySQL and added to a BullMQ delayed queue.



BullMQ manages execution based on the scheduled time without using cron jobs for email delivery.



Redis append-only persistence preserves queued jobs across normal Redis restarts.



A recovery service checks pending database records and recreates missing queue jobs when necessary.



The email worker updates each email's status and stores its delivery timestamp and Ethereal preview URL.



\## Rate Limiting and Concurrency



The worker supports configurable limits:



```env

EMAIL\_CONCURRENCY=5

EMAIL\_RATE\_LIMIT=10

EMAIL\_RATE\_DURATION=60000

```



\- Up to five concurrent jobs per worker.

\- Up to ten job starts per 60-second rate-limit window.

\- Failed jobs support up to three attempts with exponential backoff.



These settings help control processing load and SMTP usage.



\## API Endpoints



| Method | Endpoint | Description |

|---|---|---|

| POST | /api/auth/register | Register user |

| POST | /api/auth/login | Authenticate user |

| POST | /api/emails | Schedule email |

| GET | /api/emails | Retrieve user emails |

| GET | /api/emails/scheduled | Retrieve pending emails |

| GET | /api/emails/sent | Retrieve sent emails |

| GET | /api/database-test | Test database connection |

| GET | /api/redis-test | Test Redis connection |



Protected email endpoints require a JWT bearer token.



\## Testing Results



| Test | Result |

|---|---|

| Frontend production build | Passed |

| Backend TypeScript build | Passed |

| Email scheduling | Passed |

| Ethereal SMTP processing | Passed |

| Worker restart test | Passed |

| Delivery timestamp calculation | Passed |

| Full service restart test | Pending verification |

| Rate limiting under load | Pending verification |

| Concurrency under load | Pending verification |



\### Observed Email Delivery Delays



| Test Email | Status | Delay |

|---|---|---|

| MailFlow Orbit Test | Sent | 4.3 seconds |

| Restart Persistence Test | Sent | 1.6 seconds |

| MailFlow Test Email | Sent | 1.9 seconds |



Average observed delay: 2.6 seconds.



These results represent local testing and are not production performance guarantees.



\## Production Build



Backend:



```bash

cd backend

npm run build

```



Frontend:



```bash

cd frontend

npm run build

```



\## Security



\- Password hashing using bcryptjs

\- JWT-based authentication

\- Parameterized database queries

\- User-specific email records

\- Environment-based credential configuration

\- Private credentials excluded from Git version control



\## Assumptions and Limitations



\- Ethereal SMTP is used for testing rather than real email delivery.

\- Authentication uses email and password.

\- Rate limits and concurrency are configurable.

\- Email execution time may vary depending on queue load and SMTP response time.

\- Job processing is designed for at-least-once execution. A crash after SMTP acceptance but before the database update may cause duplicate delivery.

\- The dashboard uses periodic polling for status updates.

\- The workspace name and profile photo are currently fixed for demonstration purposes.

\- Additional production security and load testing are recommended.



\## Future Enhancements



\- Dynamic user profile management

\- Email cancellation and rescheduling

\- Bulk email scheduling

\- Email templates

\- Real-time WebSocket notifications

\- Advanced delivery analytics



\## Project



\*\*MailFlow Orbit\*\*



Workspace: Nikitha M Wale



Software Development Intern Assignment



OutBox Labs



