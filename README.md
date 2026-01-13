# Tasks (Linear-lite)

A small but production-minded task management app built to demonstrate real-world frontend and product engineering patterns.

> **Note:** Screenshots for demo will be added below.

---

## 📸 Screenshots

Below are screenshots captured from the running application.

### Tasks Table

<img src="./docs/images/tasks-page.png" width="700" style="max-width: 100%;" />

### Create Task Dialog

<img src="./docs/images/create-task.png" width="700" style="max-width: 100%;" />

### Optimistic Locking / Conflict Handling

<img src="./docs/images/rollback-simul.png" width="700" style="max-width: 100%;" />


---

## ✨ Features

* Create and manage tasks
* Filter by status (Open / In Progress / Done)
* Search by title
* **URL-synced filters** (`?q=&status=`) for deep linking and refresh safety
* **Optimistic UI updates with rollback**
* **Version-based optimistic locking (409 Conflict handling)**
* Responsive, product-style layout

---

## 🧠 Why This Project

This project intentionally includes patterns commonly required in real SaaS products:

* Server + Client Components (Next.js App Router)
* Optimistic UI with server-side validation
* Race-condition safe updates using version checks
* Clean separation between table state and row-level actions
* Type-safe data flow from API → UI

Rather than focusing on a large feature set, the goal was to build a **small but realistic system** that reflects real engineering trade-offs.

---

## 🛠 Tech Stack

* **Next.js (App Router)**
* **React + TypeScript**
* **Tailwind CSS + shadcn/ui**
* **TanStack Table**
* **Node.js (Next.js API routes)**

---

## ⚙️ Architecture Notes

* Backend logic is implemented using **Next.js API routes** (Node.js runtime)
* Data is stored **in-memory** for simplicity
* Tasks include a `version` field to prevent stale updates
* The structure allows easy migration to:

  * PostgreSQL / Prisma
  * FastAPI or other external backends

---

## 🚀 Getting Started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔁 Optimistic Locking Example

If two users update the same task at the same time:

1. The first update succeeds and increments the task version
2. The second update receives a **409 Conflict**
3. The UI rolls back and refreshes the affected row

This prevents silent data corruption while keeping the UI fast and responsive.

---

## 🧩 Project Structure

```
src/
  app/
    tasks/
    api/
  components/
    tasks/
```

---

## 📌 What This Demonstrates

* Practical frontend architecture
* Understanding of concurrency and data consistency
* Product-oriented UX decisions
* Code that scales beyond a demo
