import { useState } from 'react';

export default function StockMovement({
    items,
    history,
    onRequest,
    onAssignDriver,
    role
}) {

    // Form state variables
    const [id, setId] = useState('');
    const [qty, setQty] = useState('1');
    const [date, setDate] = useState('');
    const [collector, setCollector] = useState('');
    const [message, setMessage] = useState('');

    // Delivery information
    const [method, setMethod] = useState('Self Collection');
    const [recipient, setRecipient] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [notes, setNotes] = useState('');

    // Driver assignment
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [driver, setDriver] = useState('');
    const [assignmentMessage, setAssignmentMessage] = useState('');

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

    // Find selected driver
    const selectedDriver = drivers.find(
        d => d.name === driver
    );

    // Check user role
    const isStaff = role === 'Staff' || role === 'Admin';

    // Find all stock movement requests
    const requests = history.filter(
        h => h.type === 'Collection request'
    );

    // Find pending requests
    const pending = requests.filter(
        h => h.status === 'Pending collection'
    );

    // Find urgent requests
    const urgent = pending.filter(
        h => h.priority === 'Urgent'
    );

    // Find delivery requests
    const deliveryRequests = requests.filter(
        h => h.method === 'Delivery'
    );

    // Find completed stock movements
    const completed = history.filter(
        h => h.type === 'Out'
    );

    // Find selected product
    const item = items.find(
        i => i.id === id
    );

    // Dashboard statistics
    const stats = [
        {
            label: 'Pending requests',
            value: pending.length
        },
        {
            label: 'Urgent requests',
            value: urgent.length
        },
        {
            label: 'Delivery requests',
            value: deliveryRequests.length
        },
        {
            label: 'Completed stock outs',
            value: completed.length
        }
    ];

    // Submit customer request
    function submit(e) {

        e.preventDefault();

        const quantity = Number(qty);

        // Validate selected product
        if (!item) {
            setMessage('Please select a product.');
            return;
        }

        // Validate quantity
        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > item.quantity
        ) {
            setMessage('Invalid quantity or insufficient stock.');
            return;
        }

        // Validate collection details
        if (
            method === 'Self Collection' &&
            collector.trim() === ''
        ) {
            setMessage('Please enter the collector name.');
            return;
        }

        // Validate delivery details
        if (method === 'Delivery') {

            if (
                recipient.trim() === '' ||
                phone.trim() === '' ||
                address.trim() === ''
            ) {
                setMessage('Please complete the delivery information.');
                return;
            }
        }

        // Send request information to App.js
        const result = onRequest(
            id,
            quantity,
            date,
            method === 'Self Collection' ? collector : '',
            method,
            method === 'Delivery' ? recipient : '',
            method === 'Delivery' ? phone : '',
            method === 'Delivery' ? address : '',
            method === 'Delivery' ? notes : ''
        );

        setMessage(result);
    }

    // Open driver assignment form
    function openAssignment(request) {

        setSelectedRequest(request);
        setDriver('');
        setAssignmentMessage('');
    }

    // Assign driver to delivery request
    function assignDriver(e) {

        e.preventDefault();

        if (!selectedRequest) {
            return;
        }

        if (!selectedDriver) {
            setAssignmentMessage('Please select a driver.');
            return;
        }

        const result = onAssignDriver(
            selectedRequest.id,
            selectedDriver.name,
            selectedDriver.vehicle
        );

        setAssignmentMessage(result);

        if (result === 'Delivery successfully scheduled.') {

            setSelectedRequest(null);
            setDriver('');
        }
    }

    return (
        <>

            {/* Page heading */}

            <div className="smart-heading">

                <span>WORKSPACE / COLLECTIONS</span>

                <h2>Stock Movement</h2>

                <p>
                    Request goods, arrange deliveries
                    and track stock movement progress.
                </p>

            </div>


            {/* Statistics cards */}

            <div className="smart-cards">

                {stats.map(stat => (

                    <section key={stat.label}>

                        <p>{stat.label}</p>

                        <strong className="smart-stat">
                            {stat.value}
                        </strong>

                    </section>

                ))}

            </div>


            {/* Customer request form */}

            {role === 'Customer' && (

                <section className="collection-form">

                    <h3>Request Stock Movement</h3>

                    <p>
                        Select the goods you need and choose
                        how you would like to receive them.
                    </p>

                    <form onSubmit={submit}>

                        {/* Product dropdown */}

                        <label>

                            Product

                            <select
                                required
                                value={id}
                                onChange={e => setId(e.target.value)}
                            >

                                <option value="">
                                    Select product
                                </option>

                                {items.map(product => (

                                    <option
                                        key={product.id}
                                        value={product.id}
                                    >

                                        {product.sku || product.id}
                                        {' — '}
                                        {product.name}

                                    </option>

                                ))}

                            </select>

                        </label>


                        {/* Selected product information */}

                        {item && (

                            <div className="delivery-description">

                                <p>
                                    Available stock: {item.quantity} units
                                </p>

                                <p>
                                    Storage location:
                                    {' '}
                                    {item.zone} /
                                    {' '}
                                    {item.rack} /
                                    {' '}
                                    {item.shelf}
                                </p>

                            </div>

                        )}


                        {/* Quantity */}

                        <label>

                            Quantity

                            <input
                                type="number"
                                min="1"
                                max={item ? item.quantity : undefined}
                                required
                                value={qty}
                                onChange={e => setQty(e.target.value)}
                            />

                        </label>


                        {/* Collection method */}

                        <label>

                            Collection method

                            <select
                                value={method}
                                onChange={e => setMethod(e.target.value)}
                            >

                                <option value="Self Collection">
                                    Self Collection
                                </option>

                                <option value="Delivery">
                                    Arrange Delivery
                                </option>

                            </select>

                        </label>


                        {/* Collection method description */}

                        {method === 'Self Collection' && (

                            <p>
                                Collect your goods directly
                                from the SmartStore warehouse.
                            </p>

                        )}

                        {method === 'Delivery' && (

                            <p>
                                SmartStore will arrange a driver
                                to deliver the goods to your
                                preferred recipient.
                            </p>

                        )}


                        {/* Required date and time */}

                        <label>

                            {method === 'Delivery'
                                ? 'Required delivery time'
                                : 'Required collection time'}

                            <input
                                type="datetime-local"
                                required
                                value={date}
                                onChange={e => setDate(e.target.value)}
                            />

                        </label>


                        {/* Self collection information */}

                        {method === 'Self Collection' && (

                            <>

                                <h3>Collector Information</h3>

                                <label>

                                    Collector name

                                    <input
                                        required
                                        value={collector}
                                        placeholder="Enter collector name"
                                        onChange={e =>
                                            setCollector(e.target.value)
                                        }
                                    />

                                </label>

                            </>

                        )}


                        {/* Delivery information */}

                        {method === 'Delivery' && (

                            <>

                                <h3>Recipient Information</h3>

                                <label>

                                    Recipient name

                                    <input
                                        required
                                        value={recipient}
                                        placeholder="Enter recipient name"
                                        onChange={e =>
                                            setRecipient(e.target.value)
                                        }
                                    />

                                </label>


                                <label>

                                    Contact number

                                    <input
                                        required
                                        type="tel"
                                        value={phone}
                                        placeholder="Enter contact number"
                                        onChange={e =>
                                            setPhone(e.target.value)
                                        }
                                    />

                                </label>


                                <label>

                                    Delivery address

                                    <input
                                        required
                                        value={address}
                                        placeholder="Enter full delivery address"
                                        onChange={e =>
                                            setAddress(e.target.value)
                                        }
                                    />

                                </label>


                                <label>

                                    Delivery instructions (optional)

                                    <textarea
                                        rows="4"
                                        value={notes}
                                        placeholder="Example: Deliver to loading bay B"
                                        onChange={e =>
                                            setNotes(e.target.value)
                                        }
                                    />

                                </label>


                                <div className="delivery-description">

                                    <strong>How delivery works</strong>

                                    <p>
                                        Warehouse staff will review your
                                        request and assign a driver.
                                        You can track your goods on the
                                        Delivery Tracking page once the
                                        delivery is scheduled.
                                    </p>

                                </div>

                            </>

                        )}


                        {/* Submit request */}

                        <button type="submit">

                            {method === 'Delivery'
                                ? 'Submit Delivery Request'
                                : 'Submit Collection Request'}

                        </button>


                        {/* Feedback message */}

                        {message && (

                            <p
                                className="delivery-message"
                                role="status"
                            >
                                {message}
                            </p>

                        )}

                    </form>

                </section>

            )}


            {/* Pending stock movement requests */}

            <section>

                <h3>Pending Requests</h3>

                {pending.length === 0 && (

                    <p>No pending requests.</p>

                )}

                <div className="collection-grid">

                    {pending.map(request => (

                        <article key={request.id}>

                            {/* Priority */}

                            <span
                                className={
                                    request.priority === 'Urgent'
                                        ? 'priority urgent'
                                        : 'priority'
                                }
                            >

                                {request.priority}

                            </span>


                            {/* Request details */}

                            <h3>{request.name}</h3>

                            <p>
                                Request ID: SM-{request.id}
                            </p>

                            <p>
                                Company: {request.company}
                            </p>

                            <p>
                                Product ID: {request.productId}
                            </p>

                            <p>
                                Quantity:
                                {' '}
                                {request.quantity || 'To be confirmed'}
                            </p>

                            <p>
                                Requested: {request.time}
                            </p>

                            <p>
                                Required:
                                {' '}
                                {request.requiredAt || 'To be confirmed'}
                            </p>

                            <p>
                                Method:
                                {' '}
                                {request.method || 'Self Collection'}
                            </p>

                            <p>
                                Status: {request.status}
                            </p>


                            {/* Delivery request details */}

                            {request.method === 'Delivery' && (

                                <>

                                    <hr />

                                    <h4>Delivery Information</h4>

                                    <p>
                                        Recipient: {request.recipient}
                                    </p>

                                    <p>
                                        Contact: {request.phone}
                                    </p>

                                    <p>
                                        Address: {request.destination}
                                    </p>

                                    <p>
                                        Instructions:
                                        {' '}
                                        {request.notes || 'None'}
                                    </p>


                                    {/* Customer message */}

                                    {role === 'Customer' && (

                                        <div className="delivery-description">

                                            Awaiting warehouse staff
                                            to assign a driver.

                                        </div>

                                    )}


                                    {/* Staff assignment button */}

                                    {isStaff && (

                                        <button
                                            onClick={() =>
                                                openAssignment(request)
                                            }
                                        >

                                            Assign Driver

                                        </button>

                                    )}

                                </>

                            )}


                            {/* Self collection request details */}

                            {request.method !== 'Delivery' && (

                                <>

                                    <p>
                                        Collector:
                                        {' '}
                                        {request.collector || 'To be confirmed'}
                                    </p>

                                    {isStaff && (

                                        <p>
                                            Use Stock Out to scan
                                            and confirm collection.
                                        </p>

                                    )}

                                </>

                            )}

                        </article>

                    ))}

                </div>

            </section>


            {/* Driver assignment form */}

            {isStaff && selectedRequest && (

                <section className="collection-form">

                    <h3>Assign Delivery Driver</h3>

                    <p>
                        Request ID: SM-{selectedRequest.id}
                    </p>

                    <p>
                        Company: {selectedRequest.company}
                    </p>

                    <p>
                        Product: {selectedRequest.name}
                    </p>

                    <p>
                        Quantity: {selectedRequest.quantity} units
                    </p>

                    <p>
                        Recipient: {selectedRequest.recipient}
                    </p>

                    <p>
                        Destination: {selectedRequest.destination}
                    </p>


                    <form onSubmit={assignDriver}>

                        {/* Select driver */}

                        <label>

                            Select driver

                            <select
                                required
                                value={driver}
                                onChange={e => setDriver(e.target.value)}
                            >

                                <option value="">
                                    Select a driver
                                </option>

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


                        {/* Automatically display vehicle */}

                        {selectedDriver && (

                            <div className="delivery-description">

                                <strong>Assigned Vehicle</strong>

                                <p>
                                    Driver: {selectedDriver.name}
                                </p>

                                <p>
                                    Vehicle: {selectedDriver.vehicle}
                                </p>

                            </div>

                        )}


                        {/* Confirm assignment */}

                        <button type="submit">

                            Approve & Schedule Delivery

                        </button>


                        {/* Cancel assignment */}

                        <button
                            type="button"
                            onClick={() => setSelectedRequest(null)}
                        >

                            Cancel

                        </button>

                    </form>

                </section>

            )}


            {/* Assignment feedback */}

            {assignmentMessage && (

                <p
                    className="delivery-message"
                    role="status"
                >

                    {assignmentMessage}

                </p>

            )}


            {/* Scheduled and ongoing deliveries */}

            <section>

                <h3>Delivery Requests & Progress</h3>

                {deliveryRequests.length === 0 && (

                    <p>No delivery requests yet.</p>

                )}

                <div className="collection-grid">

                    {deliveryRequests.map(request => (

                        <article key={request.id}>

                            <span className="priority">

                                {request.status}

                            </span>

                            <h3>{request.name}</h3>

                            <p>
                                Request ID: SM-{request.id}
                            </p>

                            <p>
                                Company: {request.company}
                            </p>

                            <p>
                                Quantity: {request.quantity} units
                            </p>

                            <p>
                                Recipient: {request.recipient}
                            </p>

                            <p>
                                Destination: {request.destination}
                            </p>

                            <p>
                                Required: {request.requiredAt}
                            </p>

                            <p>
                                Driver:
                                {' '}
                                {request.driver || 'Not assigned'}
                            </p>

                            <p>
                                Vehicle:
                                {' '}
                                {request.vehicle || 'Not assigned'}
                            </p>

                            {request.deliveryId && (

                                <p>

                                    Tracking ID: DL-{request.deliveryId}

                                </p>

                            )}

                            {request.status === 'Pending collection' && (

                                <p>
                                    Waiting for driver assignment.
                                </p>

                            )}

                            {request.status === 'Delivery scheduled' && (

                                <p>
                                    Driver assigned. Goods are
                                    being prepared for delivery.
                                </p>

                            )}

                            {request.status === 'In Transit' && (

                                <p>
                                    Your goods are on the way.
                                </p>

                            )}

                            {request.status === 'Arrived' && (

                                <p>
                                    The driver has arrived
                                    at the destination.
                                </p>

                            )}

                            {request.status === 'Completed' && (

                                <p>
                                    Goods have been delivered
                                    to the recipient.
                                </p>

                            )}

                        </article>

                    ))}

                </div>

            </section>

        </>
    );
}