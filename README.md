PaperTrail – Order Tracking and Operations Management

PaperTrail is a web-based order tracking and operations management application designed to help teams monitor service requests, manage order progress, track deadlines, and handle customer enquiries through a centralized dashboard.

The application provides visibility into order status, priorities, service-level deadlines, and order history, helping teams manage daily operations more efficiently.

Features

1. Operations Dashboard

- View overall order statistics.
- Monitor orders across different processing stages.
- Get an overview of pending, active, and completed orders.
- Identify orders that need attention.

2. Order Management

- View and manage customer orders.
- Track orders through different processing stages.
- Update order status as work progresses.
- Put orders on hold with a reason.
- Resume orders when the issue is resolved.

3. Priority Queue

- Identify high-priority orders.
- Rank orders based on urgency and operational requirements.
- Highlight orders that need immediate attention.

4. Customer Order Tracking

- Allow customers to track their orders using their order reference and registered email address.
- Display the current order status and progress.

5. Order History

- Maintain a history of order status changes.
- Record important order updates.
- Track hold and resume activities for better transparency.

6. Search and Filtering

- Search orders by reference, customer name, email, or service.
- Filter orders by processing stage and urgency.

7. SLA and Working-Day Calculations

- Calculate deadlines using working days.
- Monitor service-level timelines.
- Identify orders approaching or exceeding their deadlines.

Technology Stack

Frontend

- React
- TypeScript
- Vite

Backend

- Node.js
- Express.js
- TypeScript

Database

- SQLite
- Prisma ORM

Project Structure

papertrail_project/
│
├── frontend/
│   ├── src/
│   └── package.json
│
├── server/
│   ├── prisma/
│   ├── src/
│   └── package.json
│
├── orders.json
├── .gitignore
└── README.md

Application Workflow

1. Orders are available in the system.
2. The operations team views and monitors orders through the dashboard.
3. Orders are searched, filtered, and prioritized.
4. The team updates the processing stage as work progresses.
5. Orders can be put on hold with a reason and resumed later.
6. Order updates are maintained in the order history.
7. Customers can track their orders using their reference number and registered email.

Running the Project Locally

Prerequisites

- Node.js
- npm

Backend Setup

cd server
npm install

Configure the required environment variables if applicable, then run the backend using the available project scripts.

Frontend Setup

cd frontend
npm install
npm run dev

Open the local URL displayed by Vite in your browser.

Testing

The backend includes automated tests for application functionality and business logic.

Run backend tests:

cd server
npm test

Run backend type checking:

npm run typecheck

Build the frontend:

cd frontend
npm run build

Demo Video

Watch the project demonstration to see PaperTrail's dashboard, order management, priority queue, customer tracking, and order history in action.

"Watch PaperTrail Demo Video" (https://drive.google.com/file/d/1Ldv96BztL5IwadaTH1sgobroH7wuxGMf/view?usp=drive_link)

Author

Aisha Singh

GitHub: "Aishasingh02" (https://github.com/Aishasingh02)

---

PaperTrail – Making order tracking and operational management simpler, more transparent, and more efficient.

├── server/

│   ├── prisma/

│   │   ├── migrations/

│   │   └── schema.prisma

│   ├── src/

│   │   ├── lib/

│   │   ├── routes/

│   │   ├── utils/

│   │   ├── app.ts

│   │   ├── index.ts

│   │   └── seed.ts

│   └── package.json

│

├── orders.json

└── README.md

```



\## Getting Started



\### Prerequisites



\- Node.js

\- npm

\- Git



\### 1. Clone the repository



```bash

git clone https://github.com/Aishasingh02/papertrail\_project.git

cd papertrail\_project

```



\### 2. Install frontend dependencies



```bash

cd frontend

npm install

```



\### 3. Start the frontend



```bash

npm run dev

```



\### 4. Install backend dependencies



Open another terminal:



```bash

cd server

npm install

```



\### 5. Set up the database



Generate the Prisma client and apply the database migrations:



```bash

npx prisma generate

npx prisma migrate deploy

```



\### 6. Seed sample orders



```bash

npx tsx src/seed.ts

```



\### 7. Start the backend



Use the development script configured in `server/package.json`:



```bash

npm run dev

```



\## Order Processing Stages



Orders move through the following stages:



1\. RECEIVED

2\. DOCS\_CHECKED

3\. SUBMITTED

4\. ISSUED

5\. DELIVERED



Orders can also be temporarily moved to ON\_HOLD and resumed later.



\## API Overview



| Method | Endpoint | Description |

|---|---|---|

| GET | `/api/health` | Backend health check |

| GET | `/api/orders` | Retrieve orders |

| POST | `/api/orders/:id/advance` | Advance order stage |

| POST | `/api/orders/:id/hold` | Put order on hold |

| POST | `/api/orders/:id/resume` | Resume held order |

| GET | `/api/orders/:id/history` | Retrieve order history |

| POST | `/api/customer/track` | Track customer order |



\## Testing



Run backend tests:



```bash

npm test

```



Run backend TypeScript checks:



```bash

npm run typecheck

```



Build the frontend:



```bash

cd frontend

npm run build

```



\## Database



PaperTrail uses SQLite with Prisma ORM. The database schema maintains order information and order history records.



\## Repository



GitHub: https://github.com/Aishasingh02/papertrail\_project



\---



\*\*PaperTrail\*\* – Making order tracking and operations management simpler.

