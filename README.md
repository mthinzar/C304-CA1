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

Staff and Admin open the **NaviBot Support inbox** with the same login. There is no separate chat login.

---

## 2. Business Idea

**SmartStore** is a warehouse storage business in **Woodlands, Singapore**. It rents storage space to small and medium-sized businesses (SMEs). Customers book a Small, Medium or Large storage plan, upload their inventory, and track their stock, collections and deliveries online. SmartStore staff use the same website to manage the warehouse.

---

## 3. Problem Statement

Small businesses in Singapore need somewhere to keep their stock, but warehouse space is expensive, and many still track their goods with spreadsheets, paper and WhatsApp messages.

### Real-world evidence

| Problem | What the data shows | Source |
|---|---|---|
| **Warehouse space is expensive and hard to find** | Singapore industrial rents rose for the **23rd quarter in a row** in 2Q2026, reaching their **highest level since 1996**. Warehouse rents rose 0.5% that quarter, and warehouses were **89.4% occupied**. | [EdgeProp, Jul 2026 (JTC data)](https://www.edgeprop.sg/property-news/industrial-rents-climb-05-2q2026-reaching-highest-level-1996), [JLL: Singapore's logistics drought](https://www.jll.com/en-ae/insights/singapore-logistics-drought-pushes-up-rents-values) |
| **SMEs are worried about costs and faster delivery** | In a survey of **900+ Singapore SMEs**, **43%** named high logistics costs and **42%** named rising rent as top concerns. **Over 50%** said customers now expect faster delivery than last year. | [Lalamove Singapore SME Survey, Dec 2025](https://www.lalamove.com/en-sg/blog/press-release-sme-survey) |
| **Spreadsheets are still the main inventory tool, and they cause errors** | **84.8%** of inventory professionals use spreadsheets, and **74.3%** use them as their main tool. **44.8%** say inaccurate inventory data is a top challenge, and **44%** run out of stock at least once a month. *(US survey of 400 professionals.)* | [inFlow, State of Inventory Management 2026](https://inflowinventory.com/blog/state-of-inventory-management-2026) |

In short: space is **costly**, so SMEs should only pay for what they need, and manual records lead to **lost, miscounted and hard-to-find stock**.

### How SmartStore solves it

| Problem | How SmartStore helps |
|---|---|
| Warehouse space is expensive | SMEs **rent only the space they need** with Small, Medium or Large plans (up to 4, 8 or 12 products). Shelves are **shared**, and new products are **placed on free shelves automatically**, so no space is wasted. |
| Spreadsheets cause errors | Customers **import their Excel file once**. After that, stock is updated **in the app** with every Stock In / Stock Out, with a timestamped history. They can **download an up-to-date Excel copy** any time. |
| Goods are hard to find | The **Storage Map** shows every zone, rack and shelf. Searching for a product **highlights the rack** it's on. |
| Customers want faster service | Customers **request collections online**. Requests needed within 24 hours are marked **Urgent**, and deliveries can be **tracked**. |
| Staff get the same questions again and again | **NaviBot** answers common questions (stock, opening hours, location) and hands over to a staff member when needed. |

### How SmartStore compares with existing apps

Popular inventory apps such as **Zoho Inventory** and **Sortly** are built for **one business to manage its own stock**. SmartStore is built for **a warehouse that rents space to many businesses**, so it includes features those apps don't focus on.

| Feature | SmartStore | Zoho Inventory | Sortly |
|---|---|---|---|
| Track stock quantities and locations | ✅ Zones / racks / shelves | ✅ [Bin locations](https://www.zoho.com/inventory/bin-locations/) | ✅ [Folders and locations](https://www.capterra.com/p/169199/Sortly-Pro/) |
| Low stock alerts | ✅ | ✅ | ✅ |
| **Book and pay for storage space** (plans with space limits) | ✅ | Not mentioned | Not mentioned |
| **Automatic shelf assignment** for new products | ✅ | Put-away into designated bins (not described as automatic) | Not mentioned |
| **Each client company sees only its own goods** in a shared warehouse | ✅ | Not mentioned | Not mentioned |
| **Excel onboarding** that places every product on a shelf | ✅ | Not mentioned | Excel integration |
| Customer chatbot with **handover to staff** | ✅ NaviBot | Not checked | Not checked |
| Barcode scanning, mobile apps, accounting integrations | ❌ Not yet | ✅ | ✅ |

*Based on the rivals' public product pages, checked in Nov 2026. "Not mentioned" means we couldn't find it on those pages, not that it can never be done.*

**What makes SmartStore different:** it combines **renting storage space**, **automatic shelf placement**, **customer self-service** and **support chat** in one simple app for SMEs, instead of a business needing separate tools for each. Rival apps are stronger at barcode scanning and integrations, which we could add in future versions.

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
| **NaviBot** (chatbot) | Opens as an **"Ask NaviBot" pop-up** on every page, or as a **full page** from the **NaviBot** item in the left menu. Answers common questions by keyword, has suggested questions, accepts collection requests by chat (e.g. "please collect FM001 urgent") and hands over to a staff member with **Talk to staff**. Each customer company keeps **its own chat**, and logged-in customers are not asked for their name again. Includes Check stock, Plan a visit and Opening hours pages. | Everyone |
| **NaviBot Support Inbox** | Staff reply to customer chats, mark them urgent or resolved, and delete chats. Opens on the full NaviBot page or in a wide pop-up, using the staff member's SmartStore login. | Staff, Admin |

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
├── naviData.js           NaviBot data: option buttons, keyword replies, opening hours, visit options, sample chats
├── SmartStore.css        Main styles
└── components/NaviBot/
    ├── NaviBot.js        Chat state, customer and staff logic
    ├── ChatBox.js        Customer chat box
    ├── ChatParts.js      ChatMessage, Panel, MessageInput, getReply
    ├── InfoPanels.js     Check stock, Location, Visit planner, Opening hours
    ├── Staff.js          Staff Support Inbox (reply, urgent, resolve, delete)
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
└── NaviBot (pop-up on every page, or full page from the NaviBot menu item)
    ├── ChatBox
    │   ├── ChatMessage × n
    │   └── MessageInput
    └── StaffInbox (Staff / Admin)
        ├── ChatMessage × n
        └── MessageInput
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

The `raw` folder contains sample inventory files (`FreshMart_SG.xlsx`, `Lim_Hardware.xlsx`, `HomeCraft_Furniture.xlsx`) to test the Setup page. The import reads the `id`, `name`, `category` and `quantity` columns. Each product is then **automatically placed on a free shelf** in the zone for its category (e.g. Furniture → Zone C). If that zone is full, it goes to a free shelf in **another zone**. Only if the **whole warehouse** is full is it marked **Unassigned**, and staff place it later with **"Find a free shelf"** on the Storage Map. When testing, register with a **new** company name and email, because existing ones are rejected.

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
| **June** | Storage Plans and Booking, Setup (register, simulated payment, Excel import), Login, Inventory page, Storage Map, warehouse rules (`storageRules.js`), README and `index.js` |
| **Jolin** | Dashboard, Stock In / Stock Out, Stock Movement and Stock History, Delivery tracking |
| **May** | NaviBot (customer chat, Talk to staff handover, Staff Support Inbox, chat collection requests), Check stock, Plan a visit, Opening hours and Location pages, NaviBot in the left menu |

**May's files:** `src/components/NaviBot/` (`NaviBot.js`, `ChatBox.js`, `ChatParts.js`, `InfoPanels.js`, `Staff.js`, `NaviBot.css`) and `src/naviData.js`.
**May's parts of `App.js`:** NaviBot in each role's menu, `naviPage` / `openNaviPage()`, the chat collection request (`collectWords`, `urgentWords`, `request()`), the Check stock / Plan a visit / Opening hours pages, the Location page and `<NaviBot />`.

All three members worked together on testing, debugging and improving the app before submission.

---

## 12. Individual Evidence

### June
- **What I built:** The customer onboarding and stock pages. Storage Plans (Small, Medium and Large, each with a product limit). Setup: register → demo payment → Excel import, where each product is placed on a free shelf automatically by category. Login. Inventory: search, add, edit and remove products, plus Download Excel. Storage Map: zoom, rack selection, search highlighting and moving products. Booking. I also wrote the shared warehouse rules in storageRules.js.
- **Video link:** https://drive.google.com/file/d/1baNAfXZo6QLqroumrJ7PV2nGltZXBaGB/view?usp=sharing
- **Improvement made after feedback / testing:**   - The Excel import put every product in Zone A, even furniture, on shelves used by other companies. Products are now placed by category (Furniture → Zone C), with a limit of 2 products per shelf.
- When a zone was full, new products became Unassigned even though the warehouse had space, so they now go to a free shelf in another zone.
- The storage plans only changed the price, so each plan now has a product limit, which is checked when adding products and importing Excel.
- Users typed the zone, rack and shelf by hand when adding a product, so these are now assigned automatically, the same as the Excel import.
- Code that was not from our lessons was rewritten with lesson techniques (controlled forms, map(), filter(), if / else).
- **Commits / files:** src/App.js, src/Pages.js (Inventory, Booking, Storage Map), src/Setup.js, src/Login.js, src/storageRules.js and src/index.js, in commit e3b1130 on master, plus my earlier commits from 19–30 Nov (inventory table, search and filters, product form, mock data, README).

### Jolin
- **What I built:**
- **Video link:**
- **Improvement made after feedback / testing:**
- **Commits / files:**

### May
- **What I built:** NaviBot, SmartStore's support chatbot. It opens as a pop-up on every page and as a full page from the left menu. It answers common questions by keyword, offers suggested questions, accepts collection requests by chat (e.g. "please collect FM001 urgent") and hands the chat over to staff with **Talk to staff**. Staff use the **Support Inbox** to reply and to mark chats urgent, resolve or delete them. I also built the Check stock, Plan a visit, Opening hours and Location pages.
- **Video link:** https://drive.google.com/file/d/17r3h9a4IEYRxOPzQ0Lddb4hRkvjeHsCG/view?usp=sharing
- **Improvement made after feedback / testing:**
  - Staff had to log in a second time inside the chat, so the inbox now uses their SmartStore login.
  - The staff inbox was too small in the pop-up, so I added a full NaviBot page in the menu and a wider pop-up.
  - All customers shared one chat, so each company now has its own chat, and logged-in customers are not asked for their name.
  - A staff member pressing "New chat" replaced a guest's chat, so staff now have their own chat.
  - Code that was not from our lessons (e.g. regular expressions) was rewritten with lesson techniques such as `.filter()` word lists and if / else.
- **Commits / files:** `src/components/NaviBot/` (6 files) and `src/naviData.js`, added step by step in 7 commits and merged through pull request #1, plus my earlier NaviBot commits from 24–27 Nov on the Mayyy branch.

### GitHub Insights

![alt text](image.png)

---

## 13. Screenshots

1. Home Page - Storage Plan (June)
![alt text](image-1.png)

2. Home Page - Setup Excel Preview (June)
![alt text](image-2.png)

3. Home Page - Login (June)
![alt text](image-3.png)

4. Inventory Page - Product Management (June)
![alt text](image-4.png)

5. Navi Bot Popup - Client Side (May)

![alt text](image-5.png)

7. Navi Bot Support Popup - Staff / Admin Side (May)
![alt text](image-6.png)

8. DashBoard Page - Staff / Admin Side (Jolin)
![alt text](image-7.png)

9. Stock Movement Page - Staff / Admin Side (Jolin)
![alt text](image-8.png)

10. Delivery Tracking Page - Staff / Admin Side (Jolin)
![alt text](image-9.png)

---

## 14. AI Use Acknowledgement

### May

I used Claude (Anthropic's AI assistant) for:

- **Git and GitHub:** step-by-step guidance on pulling and switching branches, merging master into my branch, fixing merge conflicts, committing my work in small steps, and opening and merging a pull request into master.
- **Coding:** moving my NaviBot into the team app, adding the full NaviBot page and the bigger staff inbox, fixing bugs (the staff reply not reaching the customer, the NaviBot folder name error, the missing `xlsx` package, NaviBot missing after a restructure), and rewriting parts so they only use techniques from our lessons (for example `.filter()` word lists instead of regular expressions).
- **Understanding and testing:** explanations of how each part of the code works, and testing the app in the browser.

### June

I used Claude AI for: 

- Coding: idea on uploading the Excel file into our website while ensuring only .xlsx file is being attached. bug fixes (all imported products going to Zone A, products becoming Unassigned when a zone was full), 
- Github branch and master: guidance on pulling and pushing my code into github branch and merging into main without any conflicts with other team members code.
- Understanding and testing:  explanation of logic on excel file download and uploading in order to understand the workflow of that functionality.

### Jolin

_(To be added by Jolin.)_
