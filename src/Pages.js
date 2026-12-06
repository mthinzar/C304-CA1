
import { useState } from 'react';
import * as XLSX from 'xlsx';
import { plans } from './smartData';

import {
    formatLocation,
    stockStatus,
    knownCategories,
    findFreeLocation,
    zoneInfo,
    zoneList,
    rackList,
    shelfList,
    planLimits,
    bookingsPerPlan
} from './storageRules';

export function productId(item) {
    return item.sku || item.id;
}

// ========================================
// INVENTORY
// ========================================

function ProductRow({ product, role, onEdit, onRemove }) {
    return (
        <tr>
            <td>{productId(product)}</td>

            {role !== 'Customer' && (
                <td>{product.company}</td>
            )}

            <td>{product.name}</td>
            <td>{product.category}</td>
            <td>{product.quantity}</td>
            <td>{formatLocation(product)}</td>
            <td>{stockStatus(product.quantity)}</td>

            <td>
                <button onClick={() => onEdit(product)}>
                    Edit
                </button>

                <button onClick={() => onRemove(product.id)}>
                    Remove
                </button>
            </td>
        </tr>
    );
}

// Add and edit product form
function ProductForm({
    form,
    role,
    companyOptions,
    error,
    onChange,
    onSubmit,
    onCancel
}) {

    const isNew = form.id === '';

    return (
        <section>

            <h3>{isNew ? 'Add product' : 'Edit product'}</h3>

            <form onSubmit={onSubmit}>

                <label>
                    Product ID
                    <input
                        required
                        name="sku"
                        value={form.sku}
                        onChange={onChange}
                    />
                </label>

                <label>
                    Name
                    <input
                        required
                        name="name"
                        value={form.name}
                        onChange={onChange}
                    />
                </label>

                <label>
                    Category
                    <input
                        required
                        name="category"
                        list="category-options"
                        value={form.category}
                        onChange={onChange}
                    />
                </label>

                <datalist id="category-options">
                    {knownCategories.map(category => (
                        <option
                            key={category}
                            value={category}
                        />
                    ))}
                </datalist>

                <label>
                    Quantity
                    <input
                        required
                        type="number"
                        min="0"
                        name="quantity"
                        value={form.quantity}
                        onChange={onChange}
                    />
                </label>

                {role !== 'Customer' && (
                    <label>
                        Company

                        <select
                            required
                            name="company"
                            value={form.company}
                            onChange={onChange}
                        >
                            <option value="">
                                Choose a company
                            </option>

                            {companyOptions.map(name => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </label>
                )}

                {isNew && (
                    <p>
                        The shelf is assigned automatically
                        based on the category.
                    </p>
                )}

                {!isNew && (
                    <p>
                        Location: {formatLocation(form)}
                        {' (move it on the Storage Map)'}
                    </p>
                )}

                <button type="submit">
                    Save product
                </button>

                <button type="button" onClick={onCancel}>
                    Cancel
                </button>

                {error !== '' && <p>{error}</p>}

            </form>
        </section>
    );
}

const emptyProduct = {
    id: '',
    sku: '',
    name: '',
    category: '',
    quantity: 0,
    company: ''
};

function Inventory({
    items,
    company,
    role,
    companyOptions,
    productLimit,
    onSave,
    onRemove
}) {

    const [search, setSearch] = useState('');
    const [form, setForm] = useState(null);
    const [error, setError] = useState('');
    const [removeId, setRemoveId] = useState('');

    // Search products
    function handleSearchChange(e) {
        setSearch(e.target.value);
    }

    // Add new product
    function handleAddClick() {

        if (role === 'Customer') {
            setForm({
                ...emptyProduct,
                company: company
            });
        } else {
            setForm(emptyProduct);
        }

        setError('');
    }

    // Edit existing product
    function handleEditClick(product) {

        setForm({
            ...product,
            sku: productId(product)
        });

        setError('');
    }

    // Update form values
    function handleFormChange(e) {

        const name = e.target.name;
        const value = e.target.value;

        if (name === 'quantity') {

            setForm(prev => ({
                ...prev,
                quantity: Number(value)
            }));

        } else {

            setForm(prev => ({
                ...prev,
                [name]: value
            }));
        }
    }

    // Save product
    function handleSubmit(e) {

        e.preventDefault();

        const message = onSave(form);

        if (message === '') {
            setForm(null);
        } else {
            setError(message);
        }
    }

    function handleCancel() {
        setForm(null);
    }

    function handleRemoveClick(id) {
        setRemoveId(id);
    }

    function handleConfirmRemove() {
        onRemove(removeId);
        setRemoveId('');
    }

    function handleCancelRemove() {
        setRemoveId('');
    }

    // Download inventory as Excel
    function handleDownload() {

        const rows = items.map(item => ({
            id: productId(item),
            company: item.company,
            name: item.name,
            category: item.category,
            quantity: item.quantity,
            zone: item.zone,
            rack: item.rack,
            shelf: item.shelf
        }));

        const sheet = XLSX.utils.json_to_sheet(rows);

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            sheet,
            'Inventory'
        );

        const today = new Date()
            .toISOString()
            .slice(0, 10);

        const fileName =
            (company || 'SmartStore').replaceAll(' ', '_') +
            '_Inventory_' + today + '.xlsx';

        XLSX.writeFile(workbook, fileName);
    }

    // Filter search results
    const searchText = search.toLowerCase();

    const results = items.filter(item => {
        return item.name.toLowerCase().includes(searchText) ||
            productId(item).toLowerCase().includes(searchText);
    });

    // Find product to remove
    const productToRemove = items.filter(
        item => item.id === removeId
    );

    return (
        <>
            <div className="page-title">

                <h2>Inventory</h2>

                <div>
                    <button
                        onClick={handleDownload}
                        disabled={items.length === 0}
                    >
                        Download Excel
                    </button>

                    <button onClick={handleAddClick}>
                        + Add product
                    </button>
                </div>

            </div>

            {role === 'Customer' && (
                <p>
                    {items.length} of {productLimit}
                    {' products used on your storage plan.'}
                </p>
            )}

            <input
                placeholder="Search products or ID"
                value={search}
                onChange={handleSearchChange}
            />

            {form !== null && (
                <ProductForm
                    form={form}
                    role={role}
                    companyOptions={companyOptions}
                    error={error}
                    onChange={handleFormChange}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                />
            )}

            {productToRemove.length > 0 && (
                <section>

                    <p>
                        Remove {productToRemove[0].name}?
                        This cannot be undone.
                    </p>

                    <button onClick={handleConfirmRemove}>
                        Yes, remove
                    </button>

                    <button onClick={handleCancelRemove}>
                        Cancel
                    </button>

                </section>
            )}

            {items.length === 0 && (
                <p>No products yet. Add a product to get started.</p>
            )}

            {items.length > 0 && results.length === 0 && (
                <p>No products match "{search}".</p>
            )}

            <table>

                <thead>
                    <tr>
                        <th>ID</th>

                        {role !== 'Customer' && (
                            <th>Company</th>
                        )}

                        <th>Product</th>
                        <th>Category</th>
                        <th>Quantity</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {results.map(product => (
                        <ProductRow
                            key={product.id}
                            product={product}
                            role={role}
                            onEdit={handleEditClick}
                            onRemove={handleRemoveClick}
                        />
                    ))}

                </tbody>

            </table>
        </>
    );
}

// ========================================
// STORAGE BOOKING
// ========================================

function Booking({
    company,
    role,
    bookings,
    onBook,
    onCancel
}) {

    const [selectedPlan, setSelectedPlan] = useState('Small');
    const [message, setMessage] = useState('');

    // Calculate available booking spaces
    function spacesLeft(planName) {

        const booked = bookings.filter(booking => {
            return booking.plan === planName &&
                booking.status !== 'Cancelled';
        });

        return bookingsPerPlan - booked.length;
    }

    // Select storage plan
    function handlePlanChange(planName) {
        setSelectedPlan(planName);
        setMessage('');
    }

    // Submit booking
    function handleSubmit(e) {

        e.preventDefault();

        if (spacesLeft(selectedPlan) <= 0) {

            setMessage(
                'Sorry, the ' + selectedPlan +
                ' plan is fully booked.'
            );

            return;
        }

        const newBooking = {
            company: company,
            plan: selectedPlan,
            status: 'Paid (demo)'
        };

        onBook(newBooking);

        setMessage(
            'Booking confirmed (demo). You can now store ' +
            planLimits[selectedPlan] + ' more products.'
        );
    }

    // Customers only see their own bookings
    let visibleBookings = bookings;

    if (role === 'Customer') {

        visibleBookings = bookings.filter(
            booking => booking.company === company
        );
    }

    return (
        <>
            <h2>Storage booking</h2>

            {role === 'Customer' && (

                <form onSubmit={handleSubmit}>

                    <div className="smart-cards">

                        {plans.map(plan => (

                            <section key={plan.name}>

                                <h3>{plan.name}</h3>

                                <p>${plan.price}/month</p>

                                <p>
                                    Up to {planLimits[plan.name]} products
                                </p>

                                <p>
                                    Available: {spacesLeft(plan.name)}
                                </p>

                                <label>

                                    <input
                                        type="radio"
                                        checked={selectedPlan === plan.name}
                                        onChange={() => handlePlanChange(plan.name)}
                                    />

                                    Select

                                </label>

                            </section>

                        ))}

                    </div>

                    <button
                        type="submit"
                        disabled={spacesLeft(selectedPlan) <= 0}
                    >
                        Simulate payment
                    </button>

                    {message !== '' && <p>{message}</p>}

                </form>

            )}

            <h3>Bookings</h3>

            {visibleBookings.length === 0 && (
                <p>No bookings yet.</p>
            )}

            {visibleBookings.map(booking => (

                <p key={booking.id}>

                    {booking.company} — {booking.plan} — {booking.status}

                    {role !== 'Customer' &&
                        booking.status !== 'Cancelled' && (

                            <button
                                onClick={() => onCancel(booking.id)}
                            >
                                Cancel booking
                            </button>

                        )}

                </p>

            ))}
        </>
    );
}

// ========================================
// WAREHOUSE STORAGE MAP
// ========================================

function MapRack({
    zoneName,
    zoneLetter,
    rack,
    rackNumber,
    isSelected,
    isHighlighted,
    onSelect
}) {

    let rackClass = 'warehouse-rack';

    if (isSelected || isHighlighted) {
        rackClass = 'warehouse-rack rack-highlight';
    }

    return (
        <button
            className={rackClass}
            aria-pressed={isSelected}
            aria-label={zoneName + ' ' + rack}
            onClick={() => onSelect(zoneName, rack)}
        >

            <div className="rack-structure">

                {shelfList.map(shelf => (

                    <div className="rack-level" key={shelf}>
                        <i />
                        <i />
                        <i />
                    </div>

                ))}

            </div>

            <strong>
                {zoneLetter}-R{rackNumber}
            </strong>

        </button>
    );
}

// Selected product information
function ProductDetails({
    product,
    role,
    message,
    onMove,
    onFindShelf
}) {

    function handleLocationChange(e) {
        onMove(e.target.name, e.target.value);
    }

    const isStaff = role !== 'Customer';

    const isUnassigned = product.zone === 'Unassigned';

    return (
        <section>

            <h3>{product.name}</h3>

            <p>
                {productId(product)} ·
                {formatLocation(product)} ·
                {product.quantity} units
            </p>

            {isStaff && isUnassigned && (

                <div>

                    <p>This product has no shelf yet.</p>

                    <button onClick={onFindShelf}>
                        Find a free shelf
                    </button>

                </div>

            )}

            {isStaff && !isUnassigned && (

                <div>

                    <label>

                        Zone

                        <select
                            name="zone"
                            value={product.zone}
                            onChange={handleLocationChange}
                        >

                            {zoneList.map(zone => (
                                <option key={zone}>
                                    {zone}
                                </option>
                            ))}

                        </select>

                    </label>

                    <label>

                        Rack

                        <select
                            name="rack"
                            value={product.rack}
                            onChange={handleLocationChange}
                        >

                            {rackList.map(rack => (
                                <option key={rack}>
                                    {rack}
                                </option>
                            ))}

                        </select>

                    </label>

                    <label>

                        Shelf

                        <select
                            name="shelf"
                            value={product.shelf}
                            onChange={handleLocationChange}
                        >

                            {shelfList.map(shelf => (
                                <option key={shelf}>
                                    {shelf}
                                </option>
                            ))}

                        </select>

                    </label>

                </div>

            )}

            {message !== '' && (
                <p role="status">{message}</p>
            )}

        </section>
    );
}

function StorageMap({
    items,
    allItems = items,
    role,
    onAssign
}) {

    const [search, setSearch] = useState('');
    const [selectedId, setSelectedId] = useState('');
    const [selectedRack, setSelectedRack] = useState(null);
    const [zoomLevel, setZoomLevel] = useState(0);
    const [message, setMessage] = useState('');

    // Search inventory
    function handleSearchChange(e) {

        setSearch(e.target.value);
        setSelectedRack(null);
    }

    // Zoom in
    function handleZoomIn() {

        if (zoomLevel < 3) {
            setZoomLevel(zoomLevel + 1);
        }
    }

    // Zoom out
    function handleZoomOut() {

        if (zoomLevel > 0) {
            setZoomLevel(zoomLevel - 1);
        }
    }

    // Reset map
    function handleReset() {

        setSearch('');
        setSelectedId('');
        setSelectedRack(null);
        setZoomLevel(0);
        setMessage('');
    }

    // Select a rack
    function handleRackSelect(zone, rack) {

        setSelectedRack({
            zone: zone,
            rack: rack
        });

        setSelectedId('');
        setMessage('');
    }

    function handleShowAllRacks() {
        setSelectedRack(null);
    }

    // Select a product
    function handleProductSelect(product) {

        setSelectedId(product.id);
        setMessage('');

        if (product.zone !== 'Unassigned') {

            setSelectedRack({
                zone: product.zone,
                rack: product.rack
            });
        }
    }

    // Move product to another location
    function handleMove(field, value) {

        const updated = {
            ...selectedProduct,
            [field]: value
        };

        const moved = onAssign(
            updated.id,
            updated.zone,
            updated.rack,
            updated.shelf
        );

        if (moved) {

            setSelectedRack({
                zone: updated.zone,
                rack: updated.rack
            });

            setMessage(
                'Moved to ' + formatLocation(updated) + '.'
            );

        } else {

            setMessage(
                'That shelf is full. Please choose another shelf.'
            );
        }
    }

    // Find a free shelf
    function handleFindShelf() {

        const location = findFreeLocation(
            allItems,
            selectedProduct.category
        );

        if (location.zone === 'Unassigned') {

            setMessage(
                'The warehouse is full. Free up some space first.'
            );

        } else {

            onAssign(
                selectedProduct.id,
                location.zone,
                location.rack,
                location.shelf
            );

            setSelectedRack({
                zone: location.zone,
                rack: location.rack
            });

            setMessage(
                'Placed on ' + formatLocation(location) + '.'
            );
        }
    }

    // Search results
    const searchText = search.toLowerCase();

    const matches = items.filter(item => {
        return item.name.toLowerCase().includes(searchText) ||
            productId(item).toLowerCase().includes(searchText);
    });

    let results = matches;

    // Filter products by selected rack
    if (selectedRack !== null) {

        results = matches.filter(item => {
            return item.zone === selectedRack.zone &&
                item.rack === selectedRack.rack;
        });
    }

    // Find selected product
    const selectedList = items.filter(
        item => item.id === selectedId
    );

    let selectedProduct = null;

    if (selectedList.length > 0) {
        selectedProduct = selectedList[0];
    }

    // Check selected rack
    function isRackSelected(zone, rack) {

        return selectedRack !== null &&
            selectedRack.zone === zone &&
            selectedRack.rack === rack;
    }

    // Highlight matching racks
    function isRackHighlighted(zone, rack) {

        if (search === '') {
            return false;
        }

        const matchingProducts = matches.filter(item => {
            return item.zone === zone && item.rack === rack;
        });

        return matchingProducts.length > 0;
    }

    return (
        <>
            <div className="smart-heading">

                <span>WORKSPACE / STORAGE</span>

                <h2>Warehouse storage map</h2>

                <p>
                    Select a rack or search for a product
                    to locate your stock.
                </p>

            </div>

            <div className="warehouse-toolbar">

                <input
                    aria-label="Search inventory"
                    placeholder="Search product or SKU"
                    value={search}
                    onChange={handleSearchChange}
                />

                <button onClick={handleZoomIn}>+</button>

                <button onClick={handleZoomOut}>−</button>

                <button onClick={handleReset}>
                    Reset map
                </button>

            </div>

            <div className="warehouse-scroll">

                <div
                    className="warehouse-scene"
                    style={{
                        width: 100 + zoomLevel * 20 + '%'
                    }}
                >

                    <div className="warehouse-back">

                        <div className="dock-doors">

                            <strong>Receiving dock</strong>

                            <div>
                                <i />
                                <i />
                                <i />
                            </div>

                        </div>

                        <div className="warehouse-office">

                            <strong>Warehouse office</strong>

                            <div />

                        </div>

                    </div>

                    <div className="warehouse-aisle">
                        RECEIVING AISLE
                    </div>

                    <div className="warehouse-zones">

                        {zoneInfo.map((zone, index) => (

                            <div
                                className={'warehouse-zone zone-' + index}
                                key={zone.name}
                            >

                                <div className="zone-sign">

                                    <strong>{zone.name}</strong>

                                    <small>{zone.description}</small>

                                </div>

                                <div className="warehouse-racks">

                                    {rackList.map((rack, rackIndex) => (

                                        <MapRack
                                            key={rack}
                                            zoneName={zone.name}
                                            zoneLetter={zone.letter}
                                            rack={rack}
                                            rackNumber={rackIndex + 1}
                                            isSelected={isRackSelected(zone.name, rack)}
                                            isHighlighted={isRackHighlighted(zone.name, rack)}
                                            onSelect={handleRackSelect}
                                        />

                                    ))}

                                </div>

                            </div>

                        ))}

                    </div>

                    <div className="warehouse-aisle">
                        KEEP CLEAR · FORKLIFT AISLE
                    </div>

                    <div className="warehouse-front">

                        <span>Entrance</span>

                        <strong>Dispatch / Loading bay</strong>

                        <span>Exit</span>

                    </div>

                </div>

            </div>

            <p className="warehouse-note">
                Illustrative floor plan · Not to scale ·
                Highlighted racks match your search or selection.
            </p>

            <section>

                <div className="page-title">

                    {selectedRack !== null && (

                        <h3>
                            {selectedRack.zone} / {selectedRack.rack}
                        </h3>

                    )}

                    {selectedRack === null && (
                        <h3>Inventory locations</h3>
                    )}

                    {selectedRack !== null && (

                        <button onClick={handleShowAllRacks}>
                            All racks
                        </button>

                    )}

                </div>

                {results.length === 0 && (
                    <p>No visible products in this location.</p>
                )}

                <div className="warehouse-results">

                    {results.map(product => (

                        <button
                            key={product.id}
                            className={
                                product.id === selectedId ? 'chosen' : ''
                            }
                            onClick={() => handleProductSelect(product)}
                        >

                            <strong>{product.name}</strong>

                            <small>
                                {productId(product)} ·
                                {formatLocation(product)}
                            </small>

                            <span>
                                {product.quantity} units
                            </span>

                        </button>

                    ))}

                </div>

            </section>

            {selectedProduct !== null && (

                <ProductDetails
                    product={selectedProduct}
                    role={role}
                    message={message}
                    onMove={handleMove}
                    onFindShelf={handleFindShelf}
                />

            )}
        </>
    );
}

// ========================================
// STOCK IN / STOCK OUT / STOCK HISTORY
// ========================================

function Movement({
    items,
    role,
    history,
    onMove,
    mode
}) {

    const [id, setId] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [collector, setCollector] = useState('');
    const [message, setMessage] = useState('');
    const [detail, setDetail] = useState(null);

    // Default values for stock out
    let type = 'Out';
    let title = mode;
    let collectorLabel = 'Collected by';
    let buttonLabel = 'scan out';

    // Change values for stock in
    if (mode === 'Stock In') {

        type = 'In';
        collectorLabel = 'Received by';
        buttonLabel = 'stock in';
    }

    if (mode === 'Stock Out') {
        title = 'Goods collection / Scan out';
    }

    // Submit stock movement
    function submit(e) {

        e.preventDefault();

        // Find matching product
        const matches = items.filter(item => {
            return item.id === id || productId(item) === id;
        });

        // Make sure only one product matches
        if (matches.length !== 1) {

            setMessage(
                'Choose a unique product from the list.'
            );

            return;
        }

        const product = matches[0];

        const success = onMove(
            product.id,
            type,
            Number(quantity),
            collector
        );

        if (success) {

            setMessage(
                'Stock updated and timestamp recorded.'
            );

        } else {

            setMessage(
                'Invalid quantity or insufficient stock.'
            );
        }

        setId('');
    }

    // Table headings
    const headings = [
        'Product',
        'Activity',
        'Quantity',
        'Time',
        'Priority',
        'Status',
        'Details'
    ];

    // Display newest records first
    const sortedHistory = history.slice().reverse();

    return (
        <>
            <h2>{title}</h2>

            {role !== 'Customer' && mode !== 'Stock History' && (

                <section>

                    <form onSubmit={submit}>

                        <label>

                            Scan barcode or enter product ID

                            <input
                                autoFocus
                                required
                                value={id}
                                onChange={e => setId(e.target.value)}
                                list="products"
                            />

                        </label>

                        <datalist id="products">

                            {items.map(item => (

                                <option
                                    key={item.id}
                                    value={item.id}
                                >
                                    {productId(item)} —
                                    {item.company} —
                                    {item.name}
                                </option>

                            ))}

                        </datalist>

                        <label>

                            Quantity

                            <input
                                required
                                type="number"
                                min="1"
                                value={quantity}
                                onChange={e => setQuantity(e.target.value)}
                            />

                        </label>

                        <label>

                            {collectorLabel}

                            <input
                                required
                                value={collector}
                                onChange={e => setCollector(e.target.value)}
                            />

                        </label>

                        <button>
                            Confirm {buttonLabel}
                        </button>

                        <p>{message}</p>

                    </form>

                </section>

            )}

            <h3>Stock history and requests</h3>

            {history.length === 0 && (
                <p>No stock movements or requests yet.</p>
            )}

            <table>

                <thead>

                    <tr>

                        {headings.map(heading => (
                            <th key={heading}>{heading}</th>
                        ))}

                    </tr>

                </thead>

                <tbody>

                    {sortedHistory.map(record => (

                        <tr key={record.id}>

                            <td>{record.name}</td>

                            <td>{record.type}</td>

                            <td>{record.quantity || '—'}</td>

                            <td>{record.time}</td>

                            <td>{record.priority || 'Normal'}</td>

                            <td>{record.status || 'Completed'}</td>

                            <td>

                                <button
                                    onClick={() => setDetail(record)}
                                >
                                    View details
                                </button>

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

            {detail !== null && (

                <section>

                    <h3>Movement details</h3>

                    {Object.keys(detail).map(key => (

                        <p key={key}>

                            <strong>{key}: </strong>

                            {detail[key]}

                        </p>

                    ))}

                    <button onClick={() => setDetail(null)}>
                        Close details
                    </button>

                </section>

            )}
        </>
    );
}

// ========================================
// DELIVERY TRACKING
// ========================================

function Deliveries({ items, role, onUpdate }) {

    // Available delivery statuses
    const statuses = [
        'Scheduled',
        'In Transit',
        'Arrived',
        'Completed'
    ];

    // Update delivery status
    function handleStatusChange(id, status) {
        onUpdate(id, status);
    }

    return (
        <>
            <h2>Delivery tracking</h2>

            {items.length === 0 && (

                <section>
                    No deliveries scheduled yet.
                    Goods collections appear in Stock History.
                </section>

            )}

            {items.map(delivery => (

                <section key={delivery.id}>

                    <h3>
                        Delivery #{delivery.id} — {delivery.company}
                    </h3>

                    <p>Driver: {delivery.driver}</p>

                    <p>Vehicle: {delivery.vehicle}</p>

                    <p>Destination: {delivery.destination}</p>

                    <p>Current status: {delivery.status}</p>

                    {/* Customers can only view delivery status */}
                    {role === 'Customer' && (
                        <p>{delivery.status}</p>
                    )}

                    {/* Driver, staff and admin can update status */}
                    {role !== 'Customer' && (

                        <select
                            value={delivery.status}
                            onChange={e => handleStatusChange(
                                delivery.id,
                                e.target.value
                            )}
                        >

                            {statuses.map(status => (

                                <option key={status} value={status}>
                                    {status}
                                </option>

                            ))}

                        </select>

                    )}

                </section>

            ))}
        </>
    );
}

// ========================================
// EXPORT COMPONENTS - DO NOT REMOVE
// ========================================

export {
    Inventory,
    Booking,
    StorageMap,
    Movement,
    Deliveries
};
