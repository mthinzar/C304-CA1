# SmartStore – Warehouse Storage & Inventory Management System

C304 Cloud Development – CA1 (React Frontend Prototype)

**Team No. 2:** June, Jolin, May
**GitHub repository:** https://github.com/mthinzar/C304-CA1

---

## 1. How to Run

**Requirements:** Node.js and npm

```bash
git clone https://github.com/mthinzar/C304-CA1.git
cd C304-CA1
npm install
npm start
```

The app opens at `http://localhost:3000`.

> `node_modules` is not included in the repository or the submission zip. Run `npm install` first.

### Demo accounts

All passwords are `demo1234`.

| Role | Email | What they can do |
|---|---|---|
| Customer (FreshMart SG) | freshmart@smartstore.sg | See and manage their own stock, request collections |
| Customer (Lim Hardware) | lim@smartstore.sg | Same as above, for Lim Hardware |
| Customer (HomeCraft Furniture) | homecraft@smartstore.sg | Same as above, for HomeCraft Furniture |
| Staff | staff@smartstore.sg | Manage all inventory, stock in / out, deliveries, bookings |
| Admin | admin@smartstore.sg | Same as Staff |
| Driver | driver@smartstore.sg | View and update their deliveries |

**NaviBot staff inbox login** (inside the chat, for Staff / Admin): `may@smartstore.sg` / `demo1234`

---

## 2. Business Idea

**SmartStore** is a warehouse storage business in **Woodlands, Singapore**. It rents storage space to small and medium-sized businesses (SMEs). Customers book a Small, Medium or Large storage plan, upload their inventory, and track their stock, collections and deliveries online. SmartStore staff use the same website to manage the warehouse.

---

## 3. Problem Statement

Many small businesses still manage their warehouse stock using Excel spreadsheets, WhatsApp messages and paper records. This causes:

1. **Incorrect stock records.** Quantities are not updated when goods come in or go out.
2. **Goods are hard to find.** Staff and customers don't know which zone, rack or shelf an item is on.
3. **Too many repeated questions.** Customers keep messaging staff to ask about stock levels, opening hours or deliveries.

SmartStore solves this by putting **storage booking, inventory, stock movements, deliveries and customer support in one website**.

---

## 4. Target Users and Needs

| User | Needs |
|---|---|
| **Business customers** (e.g. FreshMart SG) | Book storage, upload inventory, check stock levels and locations, request goods collection, track deliveries, get quick answers |
| **Warehouse staff / admin** | Manage all inventory, record stock in and out, assign storage locations, manage bookings and deliveries, reply to customer chats |
| **Delivery drivers** | See their assigned deliveries and update the status |
| **Guests** (not logged in) | View storage plans, warehouse location and opening hours |

### Why a web application?

Customers, staff and drivers can use it from any device with a browser, without installing anything. All information is kept in one place instead of spread across spreadsheets and chats. React lets us build reusable components, and in CA2 the same frontend will connect to a Node.js backend and database.

---

## 5. Features

| Page | What it does | Who can use it |
|---|---|---|
| **Home** | Introduction to SmartStore and its services | Everyone |
| **Storage Plans** | Small ($100, up to 4 products), Medium ($200, up to 8) and Large ($350, up to 12) per month. Each plan has 3 units, and a plan is disabled when fully booked. | Guests |
| **Setup** (3 steps) | 1. Register a company account → 2. Simulated payment → 3. Import inventory from an **Excel (.xlsx)** file | New customers |
| **Login** | Email and password login with an error message | Everyone |
| **Dashboard** | Summary cards (products, total units, low / out of stock, active deliveries), "Most collected products" bar chart, quick actions, stock alerts | Logged-in users |
| **Booking** | Customers book another plan (simulated payment) to get more space. Staff can cancel bookings. | Customer, Staff, Admin |
| **Inventory** | Search, **add, edit and remove** products, with stock status (In stock / Low stock / Out of stock). New products are **placed on a free shelf automatically**. Customers see how much of their plan they've used (e.g. "6 of 12 products"). **Download Excel** exports the current inventory. | Customer, Staff, Admin |
| **Storage Map** | Interactive warehouse floor plan with Zones A–C and their racks. Search highlights racks, zoom in and out, click a rack to see its products. Staff can **move a product** to another zone, rack or shelf. | Customer, Staff, Admin |
| **Stock In / Stock Out** | Scan or enter a product ID, quantity and who received / collected it. Stock updates and a timestamped record is saved. | Staff, Admin |
| **Stock Movement** | Customers request a goods collection (quantity, collection time, collector). Requests within 24 hours are marked **Urgent**. | Customer, Staff, Admin |
| **Stock History** | Full history of stock movements and requests, with a details view | Customer, Staff, Admin |
| **Deliveries** | Track deliveries. Staff and drivers update the status: Scheduled → In Transit → Arrived → Completed. | Customer, Staff, Admin, Driver |
| **Location** | Warehouse location with a Google Maps directions link, plus opening hours with "Open now / Closed now" | Guests, Staff, Admin |
| **NaviBot** (floating chat) | Answers common questions by keyword, accepts collection requests by chat, and hands over to a staff member. Includes Check stock, Plan a visit and Opening hours pages. | Everyone |
| **NaviBot Staff Inbox** | Staff reply to customer chats, mark them urgent or resolved, and delete chats | Staff, Admin |

### Role-based access

What each user sees is decided in `App.js` from their role:

- **Customers** only see **their own company's** products, history and deliveries (filtered by company name).
- **Drivers** only see their assigned deliveries.
- **Guests** cannot see inventory at all.

In CA2 this will be enforced by the backend, so other companies' data never reaches the browser.

---

## 6. User Workflows

**New customer**
Home → Storage Plans → Choose plan → Register → Simulated payment → Upload Excel inventory → Login → Dashboard

**Existing customer**
Login → Dashboard → Inventory / Storage Map → Stock Movement (request collection) → Deliveries

**Warehouse staff**
Login → Dashboard → Inventory (add / edit / remove) → Storage Map (assign location) → Stock In / Stock Out → Deliveries → NaviBot inbox (reply to customers)

**Driver**
Login → Dashboard → Deliveries (update status)

---

## 7. React Concepts Used

| Concept | Where it is used |
|---|---|
| **Function components and props** (L2, L5) | Every page, e.g. `<Inventory items={visible} role={role} onSave={saveProduct} />` |
| **Functions passed as props** (L6) | `onSave`, `onRemove`, `onMove`, `onRequest`, `onLogin`, `onNavigate` |
| **props.children** (L6) | `Panel` component in NaviBot |
| **Default prop values** (L6) | `ChatMessage({ sender = "bot" })`, `MessageInput({ placeholder = ... })` |
| **useState** (L8) | Page, user, items, history, deliveries, bookings, form inputs |
| **Controlled forms with validation** (L10) | Login, Setup, Inventory form, Stock In / Out, collection request, visit planner |
| **Lists with `.map()` and `key`** (L4) | Product table, storage map zones and racks, history table, chat messages |
| **Conditional rendering** (L4) | Role-based menus, stock status, empty states ("No products yet"), error and success messages |
| **Updating arrays in state** (L9) | Add: `[...prev, row]`, Edit: `prev.map(...)`, Remove: `prev.filter(...)` |
| **`filter()` and `reduce()`** (L9) | Customer data filtering, total stock units, "most collected" chart, new IDs |

### CRUD

| Data | Create | Read | Update | Delete |
|---|---|---|---|---|
| Products | Add product, Excel import | Inventory, Storage Map, Excel download | Edit product, move location, stock in / out | Remove product |
| Bookings | Book a plan | Booking page | Cancel booking | – |
| Collection requests | Request form, NaviBot chat | Stock Movement, History | – | – |
| Deliveries | – | Deliveries page | Update status | – |
| NaviBot chats | New chat, messages | Chat, Staff Inbox | Talk to staff, resolve, mark urgent | Delete chat |

---

## 8. Project Structure

```
src/
├── index.js              Starts the app
├── App.js                Main state (user, items, history, deliveries, bookings), roles and page switching
├── Pages.js              Inventory (+ ProductForm, ProductRow), Booking, StorageMap (+ MapRack, ProductDetails),
│                         Movement (Stock In / Out / History), Deliveries
├── Setup.js              Register → Payment → Excel import
├── Dashboard.js          Dashboard summary, chart and stock alerts
├── Login.js              Login form
├── StockMovement.js      Customer collection requests
├── smartData.js          Mock data: inventory, companies, plans, deliveries, history
├── storageRules.js       Warehouse rules: zones, racks, shelves, shelf capacity, plan limits, finding a free shelf
├── naviData.js           NaviBot data: replies, opening hours, staff accounts, sample chats
├── SmartStore.css        Main styles
└── components/NaviBot/
    ├── NaviBot.js        Chat state, customer and staff logic
    ├── ChatBox.js        Customer chat box
    ├── ChatParts.js      ChatMessage, Panel, MessageInput, getReply
    ├── InfoPanels.js     Check stock, Location, Visit planner, Opening hours
    ├── Staff.js          Staff login and Staff Inbox
    └── NaviBot.css       NaviBot styles
```

### Component tree

```
App
├── Header (company, role, Login / Log out)
├── Nav (pages depend on role)
├── Main (one page shown at a time)
│   ├── Home / Storage Plans / Location
│   ├── Setup
│   ├── Login
│   ├── Dashboard
│   ├── Booking
│   ├── Inventory
│   │   ├── ProductForm
│   │   └── ProductRow × n
│   ├── StorageMap
│   │   ├── MapRack × 9
│   │   └── ProductDetails
│   ├── StockMovement
│   ├── Movement (Stock In / Stock Out / Stock History)
│   ├── Deliveries
│   └── NaviBot pages (StockInformation, WarehouseLocation, VisitPlanner, OpeningHours)
└── NaviBot (floating chat)
    ├── ChatBox
    │   ├── ChatMessage × n
    │   └── MessageInput
    ├── StaffLogin
    └── StaffInbox
```

Navigation uses a `page` state in `App.js` and conditional rendering (React Router is optional for CA1).

---

## 9. Mock Data

All data is fictional and stored in `smartData.js` and `naviData.js`. `App.js` loads it into state, so changes (adding products, stock in / out) update every page straight away. Data resets when the page is refreshed, because there is no database until CA2.

| Data | Example fields |
|---|---|
| `initialInventory` (18 products, 3 companies) | `id`, `company`, `name`, `category`, `quantity`, `zone`, `rack`, `shelf` |
| `companies` | FreshMart SG, Lim Hardware, HomeCraft Furniture |
| `plans` | `name`, `price` |
| `initialDeliveries` | `id`, `company`, `status`, `driver`, `vehicle`, `destination` |
| `initialHistory` | `productId`, `type` (In / Out / Collection request), `quantity`, `before`, `after`, `time`, `collector`, `status`, `priority` |
| `initialTickets` (NaviBot) | `customerName`, `status` (Bot / Waiting / Resolved), `urgent`, `messages` |

**Storage layout:** Zone A (Food & packaging), Zone B (Hardware & tools), Zone C (Furniture & home). Each zone has Racks 1–3, each rack has Shelves 1–2, and each shelf holds up to **2 products**, so each zone holds 12 products and the warehouse holds 36. These rules are kept in `storageRules.js`.

**Plan limits:** a company's storage plan decides how many different products it can store: Small = 4, Medium = 8, Large = 12. Booking more plans adds them together (e.g. Large + Small = 16). The limit counts products, not stock units.

**Low stock rule:** a product is **Low stock** at 20 units or fewer, and **Out of stock** at 0.

### Excel import templates

The `raw` folder contains sample inventory files (`FreshMart_SG.xlsx`, `Lim_Hardware.xlsx`, `HomeCraft_Furniture.xlsx`) to test the Setup page. The import reads the `id`, `name`, `category` and `quantity` columns. Each product is then **automatically placed on a free shelf** in the zone for its category (e.g. Furniture → Zone C). If that zone is full, the product is marked **Unassigned**, and staff can place it later with **"Find a free shelf"** on the Storage Map. When testing, register with a **new** company name and email, because existing ones are rejected.

---

## 10. Planned Backend for CA2

### Data entities

| Entity | Fields |
|---|---|
| **User** | id, email, password (hashed), role (Customer / Staff / Admin / Driver), companyId |
| **Company** | id, name |
| **Plan** | id, name, price, totalUnits |
| **Booking** | id, companyId, planId, status, createdAt |
| **Product** | id, sku, companyId, name, category, quantity, zone, rack, shelf |
| **StockMovement** | id, productId, type (In / Out / Collection request), quantity, before, after, collector, priority, status, requiredAt, createdAt |
| **Delivery** | id, companyId, driverId, vehicle, destination, status |
| **Ticket** | id, customerName, status (Bot / Waiting / Resolved), urgent |
| **Message** | id, ticketId, sender (user / bot / staff), staffName, text, createdAt |

### Planned API endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create a company account |
| POST | `/api/auth/login` | Log in and receive a token |
| GET | `/api/plans` | List storage plans and availability |
| GET | `/api/bookings` | List bookings (customers only get their own) |
| POST | `/api/bookings` | Book a plan |
| PATCH | `/api/bookings/:id` | Cancel a booking |
| GET | `/api/products` | List products (customers only get their own company's) |
| POST | `/api/products` | Add a product |
| POST | `/api/products/import` | Import products from an Excel file |
| PUT | `/api/products/:id` | Edit a product or change its location |
| DELETE | `/api/products/:id` | Remove a product |
| GET | `/api/movements` | Stock history |
| POST | `/api/movements` | Stock in / stock out (updates quantity) |
| POST | `/api/collections` | Customer collection request |
| GET | `/api/deliveries` | List deliveries |
| PATCH | `/api/deliveries/:id` | Update delivery status |
| GET | `/api/tickets` | Staff inbox chats |
| POST | `/api/tickets/:id/messages` | Send a chat message |
| PATCH | `/api/tickets/:id` | Talk to staff, resolve, mark urgent |
| DELETE | `/api/tickets/:id` | Delete a chat |

---

## 11. Team Contribution

| Member | Responsible for |
|---|---|
| **June** | Storage Plans and Booking, Setup (register, simulated payment, Excel import), Inventory page, Storage Map, warehouse rules (`storageRules.js`), README and `index.js` |
| **Jolin** | Dashboard, Stock In / Stock Out, Stock Movement and Stock History, Delivery tracking |
| **May** | NaviBot (customer chat, staff handover, Staff Inbox), Check stock, Plan a visit, Opening hours and Location pages, Login and navigation |

All three members worked together on testing, debugging and improving the app before submission.

---

## 12. Individual Evidence

### June
- **What I built:**
- **Video link:**
- **Improvement made after feedback / testing:**
- **Commits / files:**

### Jolin
- **What I built:**
- **Video link:**
- **Improvement made after feedback / testing:**
- **Commits / files:**

### May
- **What I built:**
- **Video link:**
- **Improvement made after feedback / testing:**
- **Commits / files:**

### GitHub Insights

_(Insert a screenshot of GitHub → Insights → Contributors here.)_

---

## 13. Screenshots

_(Add screenshots of the main pages here.)_

---

## 14. AI Use Acknowledgement

_(State which parts used AI assistance, for example: "AI was used to help plan the README structure and explain React concepts. All code was reviewed, tested and understood by the team.")_
