import StockMovement from './StockMovement';
import Setup from './Setup';
import Dashboard from './Dashboard';
import { useState } from 'react';
import NaviBot from './components/NaviBot/NaviBot';
import DeliveryTracking from './DeliveryTracking';

import {
    initialInventory,
    companies,
    plans,
    initialDeliveries,
    initialHistory
} from './smartData';

import {
    Inventory,
    Movement,
    Booking,
    StorageMap
} from './Pages';

import './SmartStore.css';
import Login from './Login';

import {
    isShelfFull,
    findFreeLocation,
    planLimits
} from './storageRules';

import {
    WarehouseLocation,
    OpeningHours,
    StockInformation,
    VisitPlanner
} from './components/NaviBot/InfoPanels';

import { intents } from './naviData';

export default function App() {

    // ========================================
    // STATE VARIABLES
    // ========================================

    const [page, setPage] = useState('Home');
    const [returnPage, setReturnPage] = useState('Home');
    const [user, setUser] = useState(null);
    const [selectedPlan, setSelectedPlan] = useState('Small');

    const [items, setItems] = useState(initialInventory);
    const [history, setHistory] = useState(initialHistory);
    const [deliveries, setDeliveries] = useState(initialDeliveries);

    // ========================================
    // USER ACCOUNTS
    // ========================================

    const [accounts, setAccounts] = useState([
        {
            email: 'freshmart@smartstore.sg',
            company: companies[0],
            role: 'Customer',
            password: 'demo1234'
        },
        {
            email: 'lim@smartstore.sg',
            company: companies[1],
            role: 'Customer',
            password: 'demo1234'
        },
        {
            email: 'homecraft@smartstore.sg',
            company: companies[2],
            role: 'Customer',
            password: 'demo1234'
        },
        {
            email: 'driver@smartstore.sg',
            company: 'SmartStore',
            name: 'Alex Tan',
            role: 'Driver',
            password: 'demo1234'
        },
        {
            email: 'mei@smartstore.sg',
            company: 'SmartStore',
            name: 'Mei Lim',
            role: 'Driver',
            password: 'demo1234'
        },
        {
            email: 'staff@smartstore.sg',
            company: 'SmartStore',
            role: 'Staff',
            password: 'demo1234'
        },
        {
            email: 'admin@smartstore.sg',
            company: 'SmartStore',
            role: 'Admin',
            password: 'demo1234'
        }
    ]);

    // ========================================
    // STORAGE BOOKINGS
    // ========================================

    const [bookings, setBookings] = useState([
        {
            id: 1,
            company: companies[0],
            plan: 'Large',
            status: 'Paid (demo)'
        },
        {
            id: 2,
            company: companies[1],
            plan: 'Medium',
            status: 'Paid (demo)'
        },
        {
            id: 3,
            company: companies[2],
            plan: 'Large',
            status: 'Paid (demo)'
        }
    ]);

    // ========================================
    // USER ROLE
    // ========================================

    let role = 'Guest';
    let company = '';

    if (user) {
        role = user.role;
        company = user.company;
    }

    // ========================================
    // LOGIN AND LOGOUT
    // ========================================

    function login(account) {
        setUser(account);
        setPage('Dashboard');
    }

    function logout() {
        setUser(null);
        setPage('Home');
    }

    // ========================================
    // CREATE CUSTOMER ACCOUNT
    // ========================================

    function completeSetup(account, plan, rows) {

        setAccounts(prev => [...prev, account]);

        setItems(prev => [...prev, ...rows]);

        const newBooking = {
            id: Date.now(),
            company: account.company,
            plan: plan,
            status: 'Paid (demo)'
        };

        setBookings(prev => [...prev, newBooking]);

        setPage('Login');
    }

    // ========================================
    // NAVIGATION MENU
    // ========================================

    let pages = [];

    if (role === 'Guest') {

        pages = [
            'Home',
            'Storage Plans',
            'Location',
            'NaviBot'
        ];

        if (page === 'Login') {
            pages = ['Home', 'Storage Plans'];
        }

    } else if (role === 'Driver') {

        pages = [
            'Dashboard',
            'Deliveries',
            'NaviBot'
        ];

    } else if (role === 'Customer') {

        pages = [
            'Dashboard',
            'Booking',
            'Inventory',
            'Storage Map',
            'Stock Movement',
            'Stock History',
            'Deliveries',
            'NaviBot'
        ];

    } else {

        pages = [
            'Dashboard',
            'Booking',
            'Inventory',
            'Storage Map',
            'Stock In',
            'Stock Out',
            'Stock Movement',
            'Stock History',
            'Deliveries',
            'Location',
            'NaviBot'
        ];
    }

    // ========================================
    // FILTER DATA BASED ON USER ROLE
    // ========================================

    let visible = items;
    let visibleDeliveries = deliveries;
    let visibleHistory = history;
    let visibleBookings = bookings;

    // Guests cannot view private data

    if (role === 'Guest') {

        visible = [];
        visibleDeliveries = [];
        visibleHistory = [];
        visibleBookings = [];
    }

    // Customers only see their company data

    if (role === 'Customer') {

        visible = items.filter(
            item => item.company === company
        );

        visibleDeliveries = deliveries.filter(
            delivery => delivery.company === company
        );

        visibleHistory = history.filter(
            record => record.company === company
        );

        visibleBookings = bookings.filter(
            booking => booking.company === company
        );
    }

    // Drivers only see their assigned deliveries

    if (role === 'Driver') {

        visible = [];
        visibleHistory = [];
        visibleBookings = [];

        visibleDeliveries = deliveries.filter(
            delivery => delivery.driver === user.name
        );
    }

    // Get customer company names

    const customerAccounts = accounts.filter(
        account => account.role === 'Customer'
    );

    const companyOptions = customerAccounts.map(
        account => account.company
    );

    // ========================================
    // STORAGE PLAN LIMIT
    // ========================================

    function getProductLimit(companyName) {

        const activeBookings = bookings.filter(
            booking =>
                booking.company === companyName &&
                booking.status !== 'Cancelled'
        );

        const total = activeBookings.reduce(
            (acc, cur) => acc + planLimits[cur.plan],
            0
        );

        return total;
    }

    // ========================================
    // ADD OR EDIT PRODUCT
    // ========================================

    function saveProduct(form) {

        let productCompany = form.company;

        if (role === 'Customer') {
            productCompany = company;
        }

        const sku = form.sku.trim();

        // Validate product details

        if (
            sku === '' ||
            form.name.trim() === '' ||
            form.category.trim() === '' ||
            productCompany === ''
        ) {
            return 'Please fill in all the product details.';
        }

        // Validate quantity

        if (
            !Number.isInteger(form.quantity) ||
            form.quantity < 0
        ) {
            return 'Quantity must be a whole number, 0 or more.';
        }

        // Check duplicate product ID

        const duplicate = items.filter(item => {

            const productId = item.sku || item.id;

            return (
                item.company === productCompany &&
                productId === sku &&
                item.id !== form.id
            );
        });

        if (duplicate.length > 0) {
            return 'Product ID already exists.';
        }

        // Add new product

        if (form.id === '') {

            const companyProducts = items.filter(
                item => item.company === productCompany
            );

            const limit = getProductLimit(productCompany);

            if (companyProducts.length >= limit) {

                return (
                    'The storage plan allows ' +
                    limit +
                    ' products. Please book more storage.'
                );
            }

            const location = findFreeLocation(
                items,
                form.category
            );

            const newProduct = {
                ...form,
                ...location,
                sku: sku,
                company: productCompany,
                id: productCompany + '-' + sku
            };

            setItems(prev => [...prev, newProduct]);

        } else {

            // Edit existing product

            const updatedProduct = {
                ...form,
                sku: sku,
                company: productCompany
            };

            setItems(prev => prev.map(item => {

                if (item.id === form.id) {
                    return updatedProduct;
                }

                return item;
            }));
        }

        return '';
    }

    // ========================================
    // REMOVE PRODUCT
    // ========================================

    function removeProduct(id) {

        setItems(prev => prev.filter(
            item => item.id !== id
        ));
    }

    // ========================================
    // ASSIGN STORAGE LOCATION
    // ========================================

    function assignLocation(id, zone, rack, shelf) {

        if (isShelfFull(items, zone, rack, shelf, id)) {
            return false;
        }

        setItems(prev => prev.map(item => {

            if (item.id === id) {

                return {
                    ...item,
                    zone: zone,
                    rack: rack,
                    shelf: shelf
                };
            }

            return item;
        }));

        return true;
    }

    // ========================================
    // STORAGE BOOKING
    // ========================================

    function addBooking(booking) {

        const newBooking = {
            ...booking,
            id: Date.now()
        };

        setBookings(prev => [...prev, newBooking]);
    }

    function cancelBooking(id) {

        setBookings(prev => prev.map(booking => {

            if (booking.id === id) {

                return {
                    ...booking,
                    status: 'Cancelled'
                };
            }

            return booking;
        }));
    }

    // Check whether a plan is fully booked

    function isPlanFull(planName) {

        const activeBookings = bookings.filter(
            booking =>
                booking.plan === planName &&
                booking.status !== 'Cancelled'
        );

        return activeBookings.length >= 3;
    }

    function choosePlan(planName) {

        setSelectedPlan(planName);
        setPage('Setup');
    }

    function getPlanDescription(planName) {

        if (planName === 'Small') {
            return 'For small inventories';
        }

        if (planName === 'Medium') {
            return 'For growing businesses';
        }

        return 'For larger stock volumes';
    }

    // ========================================
    // NAVIBOT NAVIGATION
    // ========================================

    const naviPage = intents.filter(
        item => page === 'Navi:' + item.id
    );

    const isNaviPage = naviPage.length > 0;

    function openNaviPage(id) {

        if (!isNaviPage) {
            setReturnPage(page);
        }

        setPage('Navi:' + id);
    }

    // ========================================
    // NAVIBOT COLLECTION REQUEST
    // ========================================

    const collectWords = [
        'collect',
        'pick up',
        'pickup',
        'take out',
        'urgent',
        'asap'
    ];

    const urgentWords = [
        'urgent',
        'asap',
        'now',
        'today',
        'immediately'
    ];

    function request(text) {

        if (role !== 'Customer') {
            return '';
        }

        const lower = text.toLowerCase();

        const foundCollectWords = collectWords.filter(
            word => lower.includes(word)
        );

        const needToday =
            lower.includes('need') &&
            lower.includes('today');

        if (foundCollectWords.length === 0 && !needToday) {
            return '';
        }

        // Find requested product

        const matches = visible.filter(item => {

            const productId = item.sku || item.id;

            return (
                lower.includes(productId.toLowerCase()) ||
                lower.includes(item.name.toLowerCase())
            );
        });

        if (matches.length === 0) {
            return 'Please include the product ID in your collection request.';
        }

        const item = matches[0];

        // Check urgency

        const foundUrgentWords = urgentWords.filter(
            word => lower.includes(word)
        );

        let priority = 'Normal';

        if (foundUrgentWords.length > 0) {
            priority = 'Urgent';
        }

        // Create request

        const newRequest = {
            id: Date.now(),
            company: company,
            name: item.name,
            productId: item.sku || item.id,
            type: 'Collection request',
            quantity: 0,
            time: new Date().toLocaleString(),
            priority: priority,
            status: 'Pending collection',
            requestedBy: user.email,
            note: text
        };

        setHistory(prev => [...prev, newRequest]);

        if (priority === 'Urgent') {

            return (
                'Collection request recorded as urgent. ' +
                'Stock will update when staff scan the goods out.'
            );
        }

        return (
            'Collection request recorded as normal. ' +
            'Stock will update when staff scan the goods out.'
        );
    }

    // ========================================
    // CUSTOMER COLLECTION FORM
    // ========================================

    function createCollection(id, quantity, date, collector) {

        const item = visible.find(
            item => item.id === id
        );

        const deadline = new Date(date);

        const hours =
            (deadline - new Date()) / 3600000;

        if (role !== 'Customer' || !item) {
            return 'Please select a valid product.';
        }

        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > item.quantity
        ) {
            return 'Invalid quantity or insufficient stock.';
        }

        if (
            !date ||
            !Number.isFinite(hours) ||
            hours < 0 ||
            !collector.trim()
        ) {
            return 'Enter a future collection time and collector.';
        }

        let priority = 'Normal';

        if (hours <= 24) {
            priority = 'Urgent';
        }

        const newRequest = {
            id: Date.now(),
            company: company,
            name: item.name,
            productId: item.sku || item.id,
            type: 'Collection request',
            quantity: quantity,
            time: new Date().toLocaleString(),
            requiredAt: deadline.toLocaleString(),
            collector: collector,
            priority: priority,
            status: 'Pending collection',
            requestedBy: user.email
        };

        setHistory(prev => [...prev, newRequest]);

        return 'Collection request submitted. Stock updates after scan-out.';
    }

    // ========================================
    // STOCK IN AND STOCK OUT
    // ========================================

    function move(id, type, quantity, collector) {

        const item = items.find(
            item => item.id === id
        );

        // Check product

        if (!item) {
            return false;
        }

        // Check movement type

        if (type !== 'In' && type !== 'Out') {
            return false;
        }

        // Check quantity

        if (quantity <= 0 || !Number.isInteger(quantity)) {
            return false;
        }

        // Check available stock

        if (type === 'Out' && quantity > item.quantity) {
            return false;
        }

        // Calculate new stock quantity

        let newQuantity = item.quantity;

        if (type === 'In') {

            newQuantity = item.quantity + quantity;

        } else {

            newQuantity = item.quantity - quantity;
        }

        // Update inventory

        setItems(prev => prev.map(product => {

            if (product.id === id) {

                return {
                    ...product,
                    quantity: newQuantity
                };
            }

            return product;
        }));

        // Record stock movement

        const newHistory = {
            id: Date.now(),
            company: item.company,
            name: item.name,
            productId: item.sku || item.id,
            type: type,
            quantity: quantity,
            time: new Date().toLocaleString(),
            collector: collector,
            location:
                item.zone + ' / ' +
                item.rack + ' / ' +
                item.shelf,
            status: 'Completed',
            before: item.quantity,
            after: newQuantity
        };

        setHistory(prev => [...prev, newHistory]);

        return true;
    }

    // ========================================
    // CREATE NEW DELIVERY
    // ========================================

    function createDelivery(form) {

        // Only staff and admin can create deliveries

        if (role !== 'Staff' && role !== 'Admin') {
            return 'You cannot create deliveries.';
        }

        // Find selected product

        const product = items.find(
            item =>
                item.id === form.productId &&
                item.company === form.company
        );

        const quantity = Number(form.quantity);

        // Validate product and quantity

        if (!product) {
            return 'Please select a product.';
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return 'Please enter a valid quantity.';
        }

        if (quantity > product.quantity) {
            return 'Insufficient stock.';
        }

        if (!form.destination.trim()) {
            return 'Please enter a destination.';
        }

        // Check assigned driver

        const assignedDriver = accounts.find(
            account =>
                account.role === 'Driver' &&
                account.name === form.driver
        );

        if (!assignedDriver) {
            return 'Please select a valid driver.';
        }

        // Generate new delivery ID

        const deliveryId = deliveries.reduce(
            (highest, delivery) =>
                Math.max(highest, delivery.id),
            0
        ) + 1;

        // Get current date and time

        const time = new Date().toLocaleString();

        // Create delivery record

        const newDelivery = {

            id: deliveryId,

            company: form.company,

            productId: product.id,

            productName: product.name,

            quantity: quantity,

            driver: form.driver,

            vehicle: form.vehicle,

            destination: form.destination.trim(),

            currentLocation: 'SmartStore Warehouse',

            locationUpdatedAt: time,

            status: 'Scheduled',

            createdAt: time,

            updatedAt: time,

            stockDeducted: false,

            timestamps: {
                Scheduled: time
            }
        };

        // Save new delivery

        setDeliveries(prev => [...prev, newDelivery]);

        return '';
    }

    // ========================================
    // UPDATE DELIVERY STATUS
    // ========================================

    function updateDelivery(id, status) {

        // Find delivery

        const delivery = deliveries.find(
            d => d.id === id
        );

        if (!delivery) {
            return 'Delivery not found.';
        }

        // Check user permission

        if (
            role !== 'Driver' &&
            role !== 'Staff' &&
            role !== 'Admin'
        ) {
            return 'You cannot update deliveries.';
        }

        // Drivers can only update assigned deliveries

        if (
            role === 'Driver' &&
            delivery.driver !== user.name
        ) {
            return 'This delivery is not assigned to you.';
        }

        // Delivery stages

        const statuses = [
            'Scheduled',
            'In Transit',
            'Arrived',
            'Completed'
        ];

        const currentIndex =
            statuses.indexOf(delivery.status);

        const nextIndex =
            statuses.indexOf(status);

        // Prevent skipping delivery stages

        if (
            currentIndex === -1 ||
            nextIndex === -1 ||
            nextIndex !== currentIndex + 1
        ) {
            return 'Invalid delivery stage.';
        }

        let stockDeducted = delivery.stockDeducted;

        // Deduct stock when delivery starts

        if (
            status === 'In Transit' &&
            delivery.productId &&
            !stockDeducted
        ) {

            const product = items.find(
                item =>
                    item.id === delivery.productId &&
                    item.company === delivery.company
            );

            if (!product) {
                return 'Product is no longer available.';
            }

            const success = move(
                delivery.productId,
                'Out',
                delivery.quantity,
                delivery.driver
            );

            if (!success) {
                return 'Insufficient stock to start delivery.';
            }

            stockDeducted = true;
        }

        // Get current date and time

        const time = new Date().toLocaleString();

        let location = delivery.currentLocation;

        let locationTime = delivery.locationUpdatedAt;

        // Update location when driver confirms arrival

        if (status === 'Arrived') {

            location = delivery.destination;

            locationTime = time;
        }

        // Save updated delivery

        setDeliveries(prev => prev.map(d => {

            if (d.id === id) {

                return {

                    ...d,

                    status: status,

                    currentLocation: location,

                    locationUpdatedAt: locationTime,

                    stockDeducted: stockDeducted,

                    updatedAt: time,

                    timestamps: {
                        ...d.timestamps,
                        [status]: time
                    }
                };
            }

            return d;
        }));

        return '';
    }

    // ========================================
    // UPDATE VEHICLE LOCATION
    // ========================================

    function updateLocation(id, location) {

        // Find delivery

        const delivery = deliveries.find(
            d => d.id === id
        );

        if (!delivery) {
            return 'Delivery not found.';
        }

        // Check user permission

        if (
            role !== 'Driver' &&
            role !== 'Staff' &&
            role !== 'Admin'
        ) {
            return 'You cannot update vehicle locations.';
        }

        // Drivers can only update assigned deliveries

        if (
            role === 'Driver' &&
            delivery.driver !== user.name
        ) {
            return 'This delivery is not assigned to you.';
        }

        // Delivery must be in transit

        if (delivery.status !== 'In Transit') {
            return 'The delivery must be in transit.';
        }

        // Validate location

        if (location.trim() === '') {
            return 'Please enter a valid location.';
        }

        // Record current date and time

        const time = new Date().toLocaleString();

        // Save new vehicle location

        setDeliveries(prev => prev.map(d => {

            if (d.id === id) {

                return {

                    ...d,

                    currentLocation: location.trim(),

                    locationUpdatedAt: time,

                    updatedAt: time
                };
            }

            return d;
        }));

        return '';
    }

    // ========================================
    // HOME PAGE NAVIGATION
    // ========================================

    function browsePlans() {

        if (user) {

            setPage('Booking');

        } else {

            setPage('Storage Plans');
        }
    }

    const features = [
        'Inventory management',
        'Stock movements',
        'Delivery tracking',
        'Warehouse map'
    ];

    // ========================================
    // WEBSITE INTERFACE
    // ========================================

    return (

        <div className="smart-app">

            {/* HEADER */}

            <header>

                <div>

                    <h1>
                        SmartStore<span>.</span>
                    </h1>

                    <small>
                        Warehouse management
                    </small>

                </div>

                {user ? (

                    <div>

                        {role === 'Driver'
                            ? user.name
                            : company}

                        {' · '}

                        {role}

                        <button onClick={logout}>
                            Log out
                        </button>

                    </div>

                ) : (

                    <button onClick={() => setPage('Login')}>
                        Login
                    </button>

                )}

            </header>

            <div className="smart-layout">

                {/* NAVIGATION MENU */}

                <nav>

                    <small>
                        {user ? 'WORKSPACE' : 'EXPLORE'}
                    </small>

                    {pages.map(p => (

                        <button
                            key={p}
                            className={page === p ? 'active' : ''}
                            onClick={() => setPage(p)}
                        >

                            {p}

                        </button>

                    ))}

                </nav>

                {page !== 'NaviBot' && (

                    <main>

                        {/* NAVIBOT DETAIL PAGE */}

                        {isNaviPage && (

                            <div className="navibot-container navi-detail-page">

                                <button
                                    className="navi-back"
                                    onClick={() => setPage(returnPage)}
                                >
                                    ← Back to previous page
                                </button>

                                <div className="smart-heading">

                                    <h2>{naviPage[0].title}</h2>

                                </div>

                                <div className="navi-page-tabs">

                                    {intents.map(item => (

                                        <button
                                            key={item.id}
                                            className={
                                                page === 'Navi:' + item.id
                                                    ? 'active'
                                                    : ''
                                            }
                                            onClick={() =>
                                                openNaviPage(item.id)
                                            }
                                        >

                                            {item.label}

                                        </button>

                                    ))}

                                </div>

                                {/* CHECK STOCK */}

                                {page === 'Navi:stock' && (

                                    role === 'Guest' || role === 'Driver'

                                        ? <section>
                                            Please sign in with an authorised
                                            inventory account to check stock.
                                        </section>

                                        : <StockInformation
                                            items={visible}
                                        />

                                )}

                                {/* PLAN A VISIT */}

                                {page === 'Navi:visit' && (

                                    <>
                                        <WarehouseLocation />
                                        <VisitPlanner />
                                    </>

                                )}

                                {/* OPENING HOURS */}

                                {page === 'Navi:hours' && (

                                    <OpeningHours />

                                )}

                            </div>

                        )}

                        {/* HOME PAGE */}

                        {page === 'Home' && (

                            <>

                                <div className="smart-hero">

                                    <small>
                                        SMART STORAGE FOR YOUR BUSINESS
                                    </small>

                                    <h2>
                                        Warehouse storage made simple.
                                    </h2>

                                    <p>
                                        Book storage, manage inventory
                                        and track deliveries.
                                    </p>

                                    <button onClick={browsePlans}>
                                        Browse storage plans
                                    </button>

                                </div>

                                <div className="smart-cards">

                                    {features.map(feature => (

                                        <section key={feature}>

                                            <h3>{feature}</h3>

                                            <p>
                                                Manage your warehouse
                                                operations in one place.
                                            </p>

                                        </section>

                                    ))}

                                </div>

                            </>

                        )}

                        {/* LOGIN PAGE */}

                        {page === 'Login' && (

                            <Login
                                accounts={accounts}
                                onLogin={login}
                            />

                        )}

                        {/* LOCATION PAGE */}

                        {page === 'Location' && (

                            <div className="navibot-container">

                                <WarehouseLocation />
                                <OpeningHours />

                            </div>

                        )}

                        {/* STORAGE PLANS PAGE */}

                        {page === 'Storage Plans' && (

                            <>

                                <h2>Storage plans</h2>

                                <div className="smart-cards">

                                    {plans.map(plan => (

                                        <section key={plan.name}>

                                            <small>
                                                STORAGE PLAN
                                            </small>

                                            <h3>{plan.name}</h3>

                                            <strong className="smart-stat">
                                                ${plan.price}
                                            </strong>

                                            <p>per month</p>

                                            <p>
                                                {getPlanDescription(plan.name)}
                                            </p>

                                            <p>
                                                Up to {planLimits[plan.name]}
                                                {' products'}
                                            </p>

                                            <button
                                                disabled={isPlanFull(plan.name)}
                                                onClick={() =>
                                                    choosePlan(plan.name)
                                                }
                                            >

                                                Choose {plan.name}

                                            </button>

                                        </section>

                                    ))}

                                </div>

                            </>

                        )}

                        {/* ACCOUNT SETUP PAGE */}

                        {page === 'Setup' && !user && (

                            <Setup
                                plan={selectedPlan}
                                accounts={accounts}
                                items={items}
                                onComplete={completeSetup}
                            />

                        )}

                        {/* DASHBOARD PAGE */}

                        {page === 'Dashboard' && user && (

                            <Dashboard
                                items={visible}
                                deliveries={visibleDeliveries}
                                bookings={visibleBookings}
                                role={role}
                                company={company}
                                onNavigate={setPage}
                                history={visibleHistory}
                            />

                        )}

                        {/* BOOKING PAGE */}

                        {page === 'Booking' && (

                            <Booking
                                company={company}
                                role={role}
                                bookings={bookings}
                                onBook={addBooking}
                                onCancel={cancelBooking}
                            />

                        )}

                        {/* INVENTORY PAGE */}

                        {page === 'Inventory' && (

                            <Inventory
                                items={visible}
                                company={company}
                                role={role}
                                companyOptions={companyOptions}
                                productLimit={getProductLimit(company)}
                                onSave={saveProduct}
                                onRemove={removeProduct}
                            />

                        )}

                        {/* STORAGE MAP PAGE */}

                        {page === 'Storage Map' && (

                            <StorageMap
                                items={visible}
                                allItems={items}
                                role={role}
                                onAssign={assignLocation}
                            />

                        )}

                        {/* STOCK MOVEMENT PAGE */}

                        {page === 'Stock Movement' && (

                            <StockMovement
                                items={visible}
                                role={role}
                                history={visibleHistory}
                                onRequest={createCollection}
                            />

                        )}

                        {/* STOCK IN, STOCK OUT AND HISTORY */}

                        {(
                            page === 'Stock In' ||
                            page === 'Stock Out' ||
                            page === 'Stock History'
                        ) && (

                            <Movement
                                key={page}
                                mode={page}
                                items={visible}
                                role={role}
                                history={visibleHistory}
                                onMove={move}
                            />

                        )}

                        {/* DELIVERY TRACKING PAGE */}

                        {page === 'Deliveries' && user && (

                            <DeliveryTracking
                                items={visibleDeliveries}
                                inventory={visible}
                                role={role}
                                companyOptions={companyOptions}
                                onCreate={createDelivery}
                                onUpdate={updateDelivery}
                                onUpdateLocation={updateLocation}
                            />

                        )}

                    </main>

                )}

                {/* NAVIBOT CHATBOT */}

                <NaviBot
                    role={role}
                    company={company}
                    fullPage={page === 'NaviBot'}
                    onRequest={request}
                    onNavigate={openNaviPage}
                    onOpenPage={() => setPage('NaviBot')}
                />

            </div>

        </div>

    );
}