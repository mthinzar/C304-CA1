import StockMovement from './StockMovement';
import Setup from './Setup';
import Dashboard from './Dashboard';
import { useState } from 'react';
import NaviBot from './components/NaviBot/NaviBot';
import { initialInventory, companies, plans, initialDeliveries, initialHistory } from './smartData';
import { Inventory, Movement, Deliveries, Booking, StorageMap } from './Pages';
import './SmartStore.css';
import Login from './Login';
import { isShelfFull, findFreeLocation, planLimits } from './storageRules';
import { WarehouseLocation, OpeningHours, StockInformation, VisitPlanner } from './components/NaviBot/InfoPanels';
import { intents } from './naviData';
export default function App() {
    const [page, setPage] = useState('Home');
    const [returnPage, setReturnPage] = useState('Home');
    // Which NaviBot page is open: Check stock, Plan a visit or Opening hours (empty array if none)
    // L9 .filter() on the intents array from naviData.js
    const naviPage = intents.filter((item) => page === 'Navi:' + item.id);
    const isNaviPage = naviPage.length > 0;
    // Remember the previous page before opening a NaviBot service.
    function openNaviPage(id) {
        if (!isNaviPage) {
            setReturnPage(page);
        }
        setPage('Navi:' + id);
    }
    const [user, setUser] = useState(null);
    const [accounts, setAccounts] = useState([
        { email: 'freshmart@smartstore.sg', company: companies[0], role: 'Customer', password: 'demo1234' },
        { email: 'lim@smartstore.sg', company: companies[1], role: 'Customer', password: 'demo1234' },
        { email: 'homecraft@smartstore.sg', company: companies[2], role: 'Customer', password: 'demo1234' },
        { email: 'driver@smartstore.sg', company: 'SmartStore', role: 'Driver', password: 'demo1234' },
        { email: 'staff@smartstore.sg', company: 'SmartStore', role: 'Staff', password: 'demo1234' },
        { email: 'admin@smartstore.sg', company: 'SmartStore', role: 'Admin', password: 'demo1234' }
    ]);
    const role = user ? user.role : 'Guest';
    const company = user ? user.company : '';
    function login(account) {
        setUser(account);
        setPage('Dashboard');
    }
    function completeSetup(account, plan, rows) {
        setAccounts(prev => [...prev, account]);
        setItems(prev => [...prev, ...rows]);
        setBookings(prev => [...prev, { id: prev.length + 1, company: account.company, plan, status: 'Paid (demo)' }]);
        setPage('Login');
    }
    const [selectedPlan, setSelectedPlan] = useState('Small');
    function logout() {
        setUser(null);
        setPage('Home');
    }
    const [items, setItems] = useState(initialInventory);
    const [history, setHistory] = useState(initialHistory);
    const [deliveries, setDeliveries] = useState(initialDeliveries);
    const [bookings, setBookings] = useState([{ id: 1, company: companies[0], plan: 'Large', status: 'Paid (demo)' }, { id: 2, company: companies[1], plan: 'Medium', status: 'Paid (demo)' }, { id: 3, company: companies[2], plan: 'Large', status: 'Paid (demo)' }]);
    // Decide which inventory and menu options the current user can access.
    let visible = items;
    if (role === 'Guest' || role === 'Driver') {
        visible = [];
    } else if (role === 'Customer') {
        visible = items.filter(item => item.company === company);
    }

    let pages;
    if (role === 'Guest') {
        pages = ['Home', 'Storage Plans', 'Location', 'NaviBot'];
        if (page === 'Login') pages = ['Home', 'Storage Plans'];
    } else if (role === 'Driver') {
        pages = ['Dashboard', 'Deliveries', 'NaviBot'];
    } else if (role === 'Customer') {
        pages = ['Dashboard', 'Booking', 'Inventory', 'Storage Map', 'Stock Movement', 'Stock History', 'Deliveries', 'NaviBot'];
    } else {
        pages = ['Dashboard', 'Booking', 'Inventory', 'Storage Map', 'Stock In', 'Stock Out', 'Stock Movement', 'Stock History', 'Deliveries', 'Location', 'NaviBot'];
    }
    const visibleDeliveries = deliveries.filter(d => role !== 'Customer' || d.company === company).filter(d => role !== 'Driver' || d.driver === 'Alex Tan');
    // ---------- Inventory, Storage Map and Booking (June) ----------

    // Customer companies, for the company dropdown in the product form
    const companyOptions = accounts.filter((a) => a.role === 'Customer').map((a) => a.company);

    // How many products a company can store, from all its active bookings
    // e.g. Large (12) + Small (4) = 16
    function getProductLimit(companyName) {
        const activeBookings = bookings.filter((b) => b.company === companyName && b.status !== 'Cancelled');
        return activeBookings.reduce((total, b) => total + planLimits[b.plan], 0);
    }

    // Add a new product or save changes to an existing one.
    // Returns an error message, or '' if it worked.
    function saveProduct(form) {
        let productCompany = form.company;
        if (role === 'Customer') {
            productCompany = company;
        }
        const sku = form.sku.trim();

        if (sku === '' || form.name.trim() === '' || form.category.trim() === '' || productCompany === '') {
            return 'Please fill in all the product details.';
        }
        if (!Number.isInteger(form.quantity) || form.quantity < 0) {
            return 'Quantity must be a whole number, 0 or more.';
        }
        const sameId = items.filter((i) => i.company === productCompany && (i.sku || i.id) === sku && i.id !== form.id);
        if (sameId.length > 0) {
            return 'Product ID already exists.';
        }

        if (form.id === '') {
            // New product: check the storage plan, then find a free shelf for its category
            const companyProducts = items.filter((i) => i.company === productCompany);
            const limit = getProductLimit(productCompany);
            if (companyProducts.length >= limit) {
                return 'The storage plan allows ' + limit + ' products. Please book a bigger plan to add more.';
            }
            const location = findFreeLocation(items, form.category);
            const newProduct = { ...form, ...location, sku: sku, company: productCompany, id: productCompany + '-' + sku };
            setItems((prev) => [...prev, newProduct]);
        } else {
            // Edited product: it keeps its location (staff move it on the Storage Map)
            const updatedProduct = { ...form, sku: sku, company: productCompany };
            setItems((prev) => prev.map((i) => (i.id === form.id ? updatedProduct : i)));
        }
        return '';
    }

    function removeProduct(id) {
        setItems((prev) => prev.filter((i) => i.id !== id));
    }

    // Move a product to another shelf (Storage Map). Returns false if that shelf is full.
    function assignLocation(id, zone, rack, shelf) {
        if (isShelfFull(items, zone, rack, shelf, id)) {
            return false;
        }
        setItems((prev) => prev.map((i) => (i.id === id ? { ...i, zone: zone, rack: rack, shelf: shelf } : i)));
        return true;
    }

    function addBooking(booking) {
        setBookings((prev) => [...prev, { ...booking, id: Date.now() }]);
    }

    function cancelBooking(id) {
        setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b)));
    }

    // ---------------------------------------------------------------
    // ---------- NaviBot: collection request typed in the chat (May) ----------
    // e.g. "Please collect FM001 urgently". Returns NaviBot's reply, or '' if it is not a collection request.
    // L9 .filter() checks which words from each list are in the message.
    const collectWords = ['collect', 'pick up', 'pickup', 'take out', 'urgent', 'asap'];
    const urgentWords = ['urgent', 'asap', 'now', 'today', 'immediately'];
    function request(text) {
        if (role !== 'Customer') {
            return '';
        }
        const lower = text.toLowerCase();
        const foundCollectWords = collectWords.filter((word) => lower.includes(word));
        const needToday = lower.includes('need') && lower.includes('today');
        if (foundCollectWords.length === 0 && !needToday) {
            return '';
        }
        // The customer's product whose ID or name is in the message
        const matches = visible.filter((i) => lower.includes((i.sku ? i.sku : i.id).toLowerCase()) || lower.includes(i.name.toLowerCase()));
        if (matches.length === 0) {
            return 'Please include the product ID in your collection request.';
        }
        const item = matches[0];
        const urgent = urgentWords.filter((word) => lower.includes(word)).length > 0;
        const now = new Date();
        setHistory((prev) => [...prev, {
            id: prev.length + 1,
            company,
            name: item.name,
            productId: item.sku ? item.sku : item.id,
            type: 'Collection request',
            quantity: 0,
            time: now.toLocaleString(),
            priority: urgent ? 'Urgent' : 'Normal',
            status: 'Pending collection',
            requestedBy: user.email,
            note: text
        }]);
        if (urgent) {
            return 'Collection request recorded as urgent. Stock will update when staff scan the goods out.';
        }
        return 'Collection request recorded as normal. Stock will update when staff scan the goods out.';
    }
    // Validate and record a customer collection request.
    function createCollection(id, quantity, date, collector) {
        const item = visible.find(i => i.id === id);
        const deadline = new Date(date);
        const hours = (deadline - new Date()) / 3600000;
        if (role !== 'Customer' || !item || !Number.isInteger(quantity) || quantity < 1 || quantity > item.quantity || !date || !Number.isFinite(hours) || hours < 0 || !collector.trim())
            return 'Enter a valid product, quantity, future collection time and collector.';
        setHistory(prev => [...prev, { id: prev.length + 1, company, name: item.name, productId: item.sku || item.id, type: 'Collection request', quantity, time: new Date().toLocaleString(), requiredAt: deadline.toLocaleString(), collector, priority: hours <= 24 ? 'Urgent' : 'Normal', status: 'Pending collection', requestedBy: user.email }]);
        return 'Collection request submitted. Stock updates after scan-out.';
    }
    // Update stock quantities and record the movement history.
    function move(id, type, quantity, collector) {
        const item = items.filter(i => i.id === id)[0];
        if (!item || quantity <= 0 || !Number.isInteger(quantity) || (type === 'Out' && quantity > item.quantity))
            return false;
        setItems(prev => prev.map(i => i.id === id ? { ...i, quantity: i.quantity + (type === 'In' ? quantity : -quantity) } : i));
        setHistory(prev => [...prev, { id: prev.length + 1, company: item.company, name: item.name, productId: item.sku || item.id, type, quantity, time: new Date().toLocaleString(), collector, location: item.zone + ' / ' + item.rack + ' / ' + item.shelf, status: 'Completed', before: item.quantity, after: item.quantity + (type === 'In' ? quantity : -quantity) }]);
        return true;
    }
    return <div className="smart-app">
<header>
<div>
<h1>SmartStore<span>.</span>
</h1>
<small>Warehouse management</small>
</div>{user ? <div>{company} · {role} <button onClick={logout}>Log out</button>
</div> : <button onClick={() => setPage('Login')}>Login</button>}</header>
<div className="smart-layout">
<nav>
<small>{user ? 'WORKSPACE' : 'EXPLORE'}</small>{pages.map(p => <button className={page === p ? 'active' : ''} key={p} onClick={() => setPage(p)}>{p}</button>)}</nav>
{page !== 'NaviBot' && <main>
  {isNaviPage && <div className="navibot-container navi-detail-page">
<button className="navi-back" onClick={() => setPage(returnPage)}>← Back to previous page</button>
<div className="smart-heading">
<h2>{naviPage[0].title}</h2>
</div>
<div className="navi-page-tabs">{intents.map((item) => <button key={item.id} className={page === 'Navi:' + item.id ? 'active' : ''} onClick={() => openNaviPage(item.id)}>{item.label}</button>)}</div>{page === 'Navi:stock' && (role === 'Guest' || role === 'Driver' ? <section>Please sign in with an authorised inventory account to check stock.</section> : <StockInformation items={visible}/>)}{page === 'Navi:visit' && <>
<WarehouseLocation />
<VisitPlanner />
</>}{page === 'Navi:hours' && <OpeningHours />}</div>}
  {page === 'Home' && <>
<div className="smart-hero">
<small>SMART STORAGE FOR YOUR BUSINESS</small>
<h2>Warehouse storage made simple.</h2>
<p>Book storage, manage inventory and track deliveries.</p>
<button onClick={() => setPage(user ? 'Booking' : 'Storage Plans')}>Browse storage plans</button>
</div>
<div className="smart-cards">{['Inventory management', 'Stock movements', 'Delivery tracking', 'Warehouse map'].map(x => <section key={x}>
<h3>{x}</h3>
<p>Manage your warehouse operations in one place.</p>
</section>)}</div>
</>}
  {page === 'Login' && <Login accounts={accounts} onLogin={login}/>}
  {page === 'Location' && <div className="navibot-container">
<WarehouseLocation />
<OpeningHours />
</div>}
  {page === 'Storage Plans' && <>
<h2>Storage plans</h2>
<div className="smart-cards">{plans.map(p => <section key={p.name}>
<small>STORAGE PLAN</small>
<h3>{p.name}</h3>
<strong className="smart-stat">${p.price}</strong>
<p>per month</p>
<p>{p.name === 'Small' ? 'For small inventories' : p.name === 'Medium' ? 'For growing businesses' : 'For larger stock volumes'}</p>
<p>Up to {planLimits[p.name]} products</p>
<button disabled={bookings.filter(b => b.plan === p.name && b.status !== 'Cancelled').length >= 3} onClick={() => { setSelectedPlan(p.name); setPage('Setup'); }}>Choose {p.name}</button>
</section>)}</div>
</>}
  {page === 'Setup' && !user && <Setup plan={selectedPlan} accounts={accounts} items={items} onComplete={completeSetup}/>}
  {page === 'Dashboard' && <Dashboard items={visible} deliveries={visibleDeliveries} bookings={bookings.filter(b => role !== 'Customer' || b.company === company)} role={role} company={company} onNavigate={setPage} history={history.filter(h => role !== 'Customer' || h.company === company)}/>}
  {page === 'Booking' && <Booking company={company} role={role} bookings={bookings} onBook={addBooking} onCancel={cancelBooking}/>}
  {page === 'Inventory' && <Inventory items={visible} company={company} role={role} companyOptions={companyOptions} productLimit={getProductLimit(company)} onSave={saveProduct} onRemove={removeProduct}/>}
  {page === 'Storage Map' && <StorageMap items={visible} allItems={items} role={role} onAssign={assignLocation}/>}
  {page === 'Stock Movement' && <StockMovement items={visible} role={role} history={history.filter(h => role !== 'Customer' || h.company === company)} onRequest={createCollection}/>}
  {(page === 'Stock In' || page === 'Stock Out' || page === 'Stock History') && <Movement key={page} mode={page} items={visible} role={role} history={history.filter(h => role !== 'Customer' || h.company === company)} onMove={move}/>}
  {page === 'Deliveries' && <Deliveries role={role} items={visibleDeliveries} onUpdate={(id, status) => setDeliveries(prev => prev.map(d => d.id === id ? { ...d, status } : d))}/>}
  </main>}
{/* NaviBot: the corner pop-up on every page, or the full page when "NaviBot" is chosen in the menu */}
<NaviBot role={role} company={company} fullPage={page === 'NaviBot'} onRequest={request} onNavigate={openNaviPage} onOpenPage={() => setPage('NaviBot')}/>
</div>
</div>;
}
