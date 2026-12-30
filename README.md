\# PaperTrail – Order Tracking and Operations Management



PaperTrail is a web-based order tracking and operations management application designed to help teams monitor service requests, manage order progress, track deadlines, and handle customer enquiries.



\## Features



\- \*\*Operations Dashboard:\*\* View order statistics and monitor ongoing operations.

\- \*\*Order Management:\*\* Track orders through different processing stages.

\- \*\*Priority Queue:\*\* Identify orders that require attention based on urgency and deadlines.

\- \*\*Search and Filtering:\*\* Search orders by reference number, customer name, email, or service. Filter by stage and urgency.

\- \*\*Hold and Resume:\*\* Temporarily put an order on hold with a reason and resume it later.

\- \*\*Order History:\*\* View the history of changes made to an order.

\- \*\*Customer Tracking:\*\* Allow customers to check their order status using their reference number and email.

\- \*\*SLA Monitoring:\*\* Identify late and at-risk orders using working-day calculations.



\## Technology Stack



\### Frontend

\- React

\- TypeScript

\- Vite

\- CSS



\### Backend

\- Node.js

\- Express.js

\- TypeScript

\- Prisma ORM

\- SQLite



\## Project Structure



```text

papertrail/

├── frontend/

│   ├── src/

│   │   ├── components/

│   │   │   ├── dashboard/

│   │   │   ├── layout/

│   │   │   └── orders/

│   │   ├── pages/

│   │   ├── services/

│   │   ├── types/

│   │   └── utils/

│   └── package.json

│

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

