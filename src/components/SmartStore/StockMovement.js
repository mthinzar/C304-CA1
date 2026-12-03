
import { useState } from 'react';

export default function StockMovement({
    items,
    history,
    onRequest,
    role
}) {

    const [id, setId] = useState('');
    const [qty, setQty] = useState('1');
    const [date, setDate] = useState('');
    const [collector, setCollector] = useState('');
    const [message, setMessage] = useState('');

    // Collection statistics
    const pending = history.filter(
        item => item.status === 'Pending collection'
    );

    const urgent = pending.filter(
        item => item.priority === 'Urgent'
    );

    const completed = history.filter(
        item => item.type === 'Out'
    );

    // Find selected product
    const selectedProduct = items.find(
        item => item.id === id
    );

    // Submit collection request
    function submit(e) {

        e.preventDefault();

        const result = onRequest(
            id,
            Number(qty),
            date,
            collector
        );

        setMessage(result);
    }

    return (
        <>
            <div className="smart-heading">
                <span>WORKSPACE / COLLECTIONS</span>
                <h2>Stock movement</h2>
                <p>Request goods and track collection progress.</p>
            </div>

            {/* Collection statistics */}

            <div className="smart-cards">

                <section>
                    <p>Pending requests</p>
                    <strong className="smart-stat">
                        {pending.length}
                    </strong>
                </section>

                <section>
                    <p>Urgent requests</p>
                    <strong className="smart-stat">
                        {urgent.length}
                    </strong>
                </section>

                <section>
                    <p>Completed collections</p>
                    <strong className="smart-stat">
                        {completed.length}
                    </strong>
                </section>

            </div>

            {/* Customer collection form */}

            {role === 'Customer' && (
                <section className="collection-form">

                    <h3>Request a collection</h3>

                    <form onSubmit={submit}>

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

                                {items.map(item => (
                                    <option
                                        key={item.id}
                                        value={item.id}
                                    >
                                        {item.sku || item.id} - {item.name}
                                    </option>
                                ))}

                            </select>
                        </label>

                        {selectedProduct && (
                            <p>
                                Available stock: {selectedProduct.quantity} units
                                · {selectedProduct.zone} /
                                {selectedProduct.rack} /
                                {selectedProduct.shelf}
                            </p>
                        )}

                        <label>
                            Quantity

                            <input
                                type="number"
                                min="1"
                                required
                                value={qty}
                                onChange={e => setQty(e.target.value)}
                            />
                        </label>

                        <label>
                            Required collection time

                            <input
                                type="datetime-local"
                                required
                                value={date}
                                onChange={e => setDate(e.target.value)}
                            />
                        </label>

                        <label>
                            Collector name

                            <input
                                required
                                value={collector}
                                onChange={e => setCollector(e.target.value)}
                            />
                        </label>

                        <button type="submit">
                            Submit collection request
                        </button>

                        <p role="status">{message}</p>

                    </form>

                </section>
            )}

            {/* Pending collections */}

            <section>

                <h3>Pending collections</h3>

                {pending.length === 0 && (
                    <p>No pending requests.</p>
                )}

                <div className="collection-grid">

                    {pending.map(request => {

                        let priorityClass = 'priority';

                        if (request.priority === 'Urgent') {
                            priorityClass = 'priority urgent';
                        }

                        return (
                            <article key={request.id}>

                                <span className={priorityClass}>
                                    {request.priority}
                                </span>

                                <h3>{request.name}</h3>

                                <p>Product ID: {request.productId}</p>

                                <p>
                                    Quantity: {request.quantity || 'To be confirmed'}
                                </p>

                                <p>
                                    Required: {request.requiredAt || 'To be confirmed'}
                                </p>

                                <p>Requested: {request.time}</p>

                                <p>
                                    Collector: {request.collector || 'To be confirmed'}
                                </p>

                                <p>Status: {request.status}</p>

                                {role !== 'Customer' && (
                                    <p>
                                        Use Stock Out to scan and confirm collection.
                                    </p>
                                )}

                            </article>
                        );
                    })}

                </div>

            </section>

        </>
    );
}
