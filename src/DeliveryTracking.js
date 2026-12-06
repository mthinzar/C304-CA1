
import { useState } from 'react';
import './DeliveryTracking.css';

// Driver and vehicle information
const drivers = [
    {
        name: 'Alex Tan',
        vehicle: 'GBX 1234 A (demo)'
    },
    {
        name: 'Mei Lim',
        vehicle: 'GBX 5678 B (demo)'
    }
];

// Delivery stages
const statuses = [
    'Scheduled',
    'In Transit',
    'Arrived',
    'Completed'
];

// Common delivery locations
const locations = [
    'Mandai',
    'Woodlands',
    'Jurong',
    'Tampines',
    'Yishun',
    'Sembawang',
    'Ang Mo Kio',
    'Toa Payoh',
    'Punggol',
    'Sengkang',
    'Changi',
    'PIE Expressway',
    'SLE Expressway',
    'CTE Expressway',
    'TPE Expressway',
    'AYE Expressway'
];

export default function DeliveryTracking({
    items,
    inventory,
    role,
    companyOptions,
    onCreate,
    onUpdate,
    onUpdateLocation
}) {

    // Create delivery form
    const [showForm, setShowForm] = useState(false);
    const [company, setCompany] = useState('');
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [driver, setDriver] = useState('Alex Tan');
    const [destination, setDestination] = useState('');

    // Search and filter
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('All');

    // Location update
    const [selectedDelivery, setSelectedDelivery] = useState(null);
    const [currentLocation, setCurrentLocation] = useState('');

    // Map
    const [mapId, setMapId] = useState(null);

    // Feedback message
    const [message, setMessage] = useState('');

    // Check user permissions
    const canCreate =
        role === 'Staff' || role === 'Admin';

    const canUpdate =
        canCreate || role === 'Driver';

    // Find assigned vehicle
    const selectedDriver = drivers.find(
        d => d.name === driver
    );

    // Find products belonging to selected company
    const products = inventory.filter(
        item => item.company === company
    );

    const selectedProduct = products.find(
        item => item.id === productId
    );

    // Search and filter deliveries
    const results = items.filter(delivery => {

        const keyword = search.toLowerCase();

        const matchesSearch =
            delivery.company.toLowerCase().includes(keyword) ||
            delivery.driver.toLowerCase().includes(keyword) ||
            delivery.vehicle.toLowerCase().includes(keyword) ||
            delivery.destination.toLowerCase().includes(keyword) ||
            String(delivery.id).includes(keyword);

        const matchesStatus =
            filter === 'All' ||
            delivery.status === filter;

        return matchesSearch && matchesStatus;
    });

    // ========================================
    // CREATE DELIVERY
    // ========================================

    function submit(e) {

        e.preventDefault();

        const delivery = {
            company: company,
            productId: productId,
            quantity: Number(quantity),
            driver: driver,
            vehicle: selectedDriver.vehicle,
            destination: destination,
            currentLocation: 'SmartStore Warehouse'
        };

        const error = onCreate(delivery);

        if (error === '') {

            setMessage('Delivery scheduled successfully.');

            setShowForm(false);
            setCompany('');
            setProductId('');
            setQuantity(1);
            setDestination('');

        } else {

            setMessage(error);
        }
    }

    // ========================================
    // UPDATE DELIVERY STATUS
    // ========================================

    function nextStage(delivery) {

        const index = statuses.indexOf(delivery.status);

        const next = statuses[index + 1];

        if (next) {

            const error = onUpdate(delivery.id, next);

            if (error === '') {

                setMessage('Delivery updated to ' + next);

            } else {

                setMessage(error);
            }
        }
    }

    // ========================================
    // UPDATE DRIVER LOCATION
    // ========================================

    function openLocationForm(delivery) {

        setSelectedDelivery(delivery.id);

        setCurrentLocation(
            delivery.currentLocation || ''
        );

        setMessage('');
    }

    function saveLocation(e, id) {

        e.preventDefault();

        if (currentLocation.trim() === '') {

            setMessage('Please enter a location.');

            return;
        }

        const error = onUpdateLocation(
            id,
            currentLocation
        );

        if (error === '') {

            setMessage('Vehicle location updated successfully.');

            setSelectedDelivery(null);

        } else {

            setMessage(error);
        }
    }

    // ========================================
    // BUTTON LABEL
    // ========================================

    function buttonText(status) {

        if (status === 'Scheduled') {
            return 'Start Delivery';
        }

        if (status === 'In Transit') {
            return 'Confirm Arrival';
        }

        if (status === 'Arrived') {
            return 'Complete Delivery';
        }

        return 'Delivery Completed';
    }

    // ========================================
    // DELIVERY DESCRIPTION
    // ========================================

    function statusMessage(status) {

        if (status === 'Scheduled') {
            return 'Your delivery is being prepared at the warehouse.';
        }

        if (status === 'In Transit') {
            return 'Your driver is on the way to the destination.';
        }

        if (status === 'Arrived') {
            return 'Your driver has reached the delivery destination.';
        }

        return 'Your goods have been successfully delivered.';
    }

    // ========================================
    // GOOGLE MAPS
    // ========================================

    function getMapLocation(delivery) {

        let location = delivery.currentLocation;

        if (!location ||
            location === 'SmartStore Warehouse') {

            return '';
        }

        return encodeURIComponent(
            location + ', Singapore'
        );
    }

    // ========================================
    // WEBSITE INTERFACE
    // ========================================

    return (
        <>
            {/* Page heading */}

            <div className="smart-heading">

                <span>WORKSPACE / LOGISTICS</span>

                <h2>Delivery Tracking</h2>

                <p>
                    Schedule deliveries, track vehicles
                    and monitor delivery progress.
                </p>

            </div>

            {/* Delivery statistics */}

            <div className="smart-cards">

                {statuses.map(status => (

                    <section key={status}>

                        <p>{status}</p>

                        <strong className="smart-stat">

                            {items.filter(
                                d => d.status === status
                            ).length}

                        </strong>

                    </section>

                ))}

            </div>

            {/* Create delivery button */}

            {canCreate && (

                <button onClick={() => setShowForm(!showForm)}>

                    {showForm
                        ? 'Close Form'
                        : '+ Create Delivery'}

                </button>

            )}

            {/* Create delivery form */}

            {showForm && canCreate && (

                <section className="delivery-form">

                    <h3>Create New Delivery</h3>

                    <form onSubmit={submit}>

                        <label>

                            Customer Company

                            <select
                                required
                                value={company}
                                onChange={e => {

                                    setCompany(e.target.value);
                                    setProductId('');

                                }}
                            >

                                <option value="">
                                    Select company
                                </option>

                                {companyOptions.map(name => (

                                    <option
                                        key={name}
                                        value={name}
                                    >
                                        {name}
                                    </option>

                                ))}

                            </select>

                        </label>

                        <label>

                            Product

                            <select
                                required
                                value={productId}
                                onChange={e =>
                                    setProductId(e.target.value)
                                }
                            >

                                <option value="">
                                    Select product
                                </option>

                                {products.map(product => (

                                    <option
                                        key={product.id}
                                        value={product.id}
                                    >

                                        {product.name} —
                                        {product.quantity} available

                                    </option>

                                ))}

                            </select>

                        </label>

                        <label>

                            Quantity

                            <input
                                required
                                type="number"
                                min="1"
                                max={
                                    selectedProduct
                                        ? selectedProduct.quantity
                                        : undefined
                                }
                                value={quantity}
                                onChange={e =>
                                    setQuantity(e.target.value)
                                }
                            />

                        </label>

                        <label>

                            Assign Driver

                            <select
                                value={driver}
                                onChange={e =>
                                    setDriver(e.target.value)
                                }
                            >

                                {drivers.map(d => (

                                    <option
                                        key={d.name}
                                        value={d.name}
                                    >
                                        {d.name}
                                    </option>

                                ))}

                            </select>

                        </label>

                        <label>

                            Assigned Vehicle

                            <input
                                readOnly
                                value={selectedDriver.vehicle}
                            />

                        </label>

                        <label>

                            Delivery Destination

                            <input
                                required
                                placeholder="Enter delivery address"
                                value={destination}
                                onChange={e =>
                                    setDestination(e.target.value)
                                }
                            />

                        </label>

                        <button type="submit">

                            Schedule Delivery

                        </button>

                    </form>

                </section>

            )}

            {/* Feedback message */}

            {message !== '' && (

                <p
                    className="delivery-message"
                    role="status"
                >
                    {message}
                </p>

            )}

            {/* Search and filter */}

            <div className="delivery-toolbar">

                <input
                    placeholder="Search delivery, driver or vehicle"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                >

                    <option value="All">
                        All statuses
                    </option>

                    {statuses.map(status => (

                        <option
                            key={status}
                            value={status}
                        >
                            {status}
                        </option>

                    ))}

                </select>

            </div>

            {results.length === 0 && (

                <section>
                    No deliveries found.
                </section>

            )}

            {/* Display delivery records */}

            {results.map(delivery => {

                const currentStage =
                    statuses.indexOf(delivery.status);

                const mapLocation =
                    getMapLocation(delivery);

                return (

                    <section
                        key={delivery.id}
                        className="delivery-card"
                    >

                        {/* Delivery heading */}

                        <div className="delivery-card-header">

                            <div>

                                <small>
                                    TRACKING ID: DL-{delivery.id}
                                </small>

                                <h3>{delivery.company}</h3>

                            </div>

                            <span className={
                                'delivery-status ' +
                                delivery.status
                                    .toLowerCase()
                                    .replace(' ', '-')
                            }>

                                {delivery.status}

                            </span>

                        </div>

                        {/* Delivery progress */}

                        <div className="delivery-progress">

                            {statuses.map((status, index) => (

                                <div
                                    key={status}
                                    className={
                                        index <= currentStage
                                            ? 'delivery-step done'
                                            : 'delivery-step'
                                    }
                                >

                                    <div className="step-circle">

                                        {index < currentStage ||
                                        delivery.status === 'Completed'
                                            ? '✓'
                                            : index + 1}

                                    </div>

                                    <p>{status}</p>

                                    <small>

                                        {delivery.timestamps &&
                                        delivery.timestamps[status]
                                            ? delivery.timestamps[status]
                                            : ''}

                                    </small>

                                </div>

                            ))}

                        </div>

                        {/* Current status description */}

                        <div className="delivery-description">

                            {statusMessage(delivery.status)}

                        </div>

                        {/* Driver and vehicle information */}

                        <div className="vehicle-card">

                            <div className="vehicle-icon">
                                🚚
                            </div>

                            <div>

                                <small>ASSIGNED VEHICLE</small>

                                <h3>{delivery.vehicle}</h3>

                                <p>
                                    Driver: {delivery.driver}
                                </p>

                            </div>

                        </div>

                        {/* Delivery information */}

                        <div className="delivery-details">

                            <div>

                                <small>Product</small>

                                <p>
                                    {delivery.productName ||
                                        'Not specified'}
                                </p>

                            </div>

                            <div>

                                <small>Quantity</small>

                                <p>

                                    {delivery.quantity
                                        ? delivery.quantity + ' units'
                                        : 'Not specified'}

                                </p>

                            </div>

                            <div>

                                <small>Destination</small>

                                <p>{delivery.destination}</p>

                            </div>

                            <div>

                                <small>Last Reported Location</small>

                                <p>

                                    {delivery.currentLocation ||
                                        'Not reported'}

                                </p>

                            </div>

                            <div>

                                <small>Location Updated</small>

                                <p>

                                    {delivery.locationUpdatedAt ||
                                        'Not recorded'}

                                </p>

                            </div>

                            <div>

                                <small>Delivery Updated</small>

                                <p>

                                    {delivery.updatedAt ||
                                        'Not recorded'}

                                </p>

                            </div>

                        </div>

                        {/* Location tracking */}

                        <div className="delivery-location">

                            <h3>Vehicle Location</h3>

                            <p>

                                Last reported location:

                                {' '}

                                <strong>

                                    {delivery.currentLocation ||
                                        'Not reported'}

                                </strong>

                            </p>

                            <small>

                                Location is manually updated
                                by the driver or warehouse staff.

                            </small>

                            <div className="delivery-map-buttons">

                                <button
                                    disabled={!mapLocation}
                                    onClick={() => {

                                        if (mapId === delivery.id) {

                                            setMapId(null);

                                        } else {

                                            setMapId(delivery.id);
                                        }

                                    }}
                                >

                                    {mapId === delivery.id
                                        ? 'Hide Map'
                                        : 'View Vehicle Location'}

                                </button>

                                {mapLocation !== '' && (

                                    <a
                                        href={
                                            'https://www.google.com/maps/search/?api=1&query=' +
                                            mapLocation
                                        }
                                        target="_blank"
                                        rel="noreferrer"
                                    >

                                        Open Google Maps

                                    </a>

                                )}

                            </div>

                            {/* Display Google Maps */}

                            {mapId === delivery.id &&
                            mapLocation !== '' && (

                                <div className="delivery-map">

                                    <iframe
                                        title={
                                            'Vehicle location ' +
                                            delivery.id
                                        }
                                        src={
                                            'https://maps.google.com/maps?q=' +
                                            mapLocation +
                                            '&z=13&output=embed'
                                        }
                                        loading="lazy"
                                    />

                                    <p>

                                        Map shows the last reported
                                        location, not live GPS.

                                    </p>

                                </div>

                            )}

                        </div>

                        {/* Driver location update button */}

                        {canUpdate &&
                        delivery.status === 'In Transit' && (

                            <button
                                onClick={() =>
                                    openLocationForm(delivery)
                                }
                            >

                                Update Vehicle Location

                            </button>

                        )}

                        {/* Location update form */}

                        {canUpdate &&
                        delivery.status === 'In Transit' &&
                        selectedDelivery === delivery.id && (

                            <form
                                className="location-form"
                                onSubmit={e =>
                                    saveLocation(e, delivery.id)
                                }
                            >

                                <h3>Update Current Location</h3>

                                <label>

                                    Select a location or enter an address

                                    <input
                                        required
                                        list="delivery-locations"
                                        placeholder="Example: Mandai Road"
                                        value={currentLocation}
                                        onChange={e =>
                                            setCurrentLocation(
                                                e.target.value
                                            )
                                        }
                                    />

                                </label>

                                <button type="submit">

                                    Save Location

                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setSelectedDelivery(null)
                                    }
                                >

                                    Cancel

                                </button>

                            </form>

                        )}

                        {/* Delivery status action */}

                        {canUpdate && (

                            <button
                                className="delivery-action"
                                disabled={
                                    delivery.status === 'Completed'
                                }
                                onClick={() =>
                                    nextStage(delivery)
                                }
                            >

                                {buttonText(delivery.status)}

                            </button>

                        )}

                    </section>

                );
            })}

            {/* Location suggestions */}

            <datalist id="delivery-locations">

                {locations.map(location => (

                    <option
                        key={location}
                        value={location}
                    />

                ))}

            </datalist>

        </>
    );
}
