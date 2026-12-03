
import { useState } from 'react';

function Movement({ items, role, history, onMove, mode }) {

    const [id, setId] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [collector, setCollector] = useState('');
    const [message, setMessage] = useState('');
    const [detail, setDetail] = useState(null);

    let type = 'Out';
    let title = mode;
    let personLabel = 'Collected by';
    let buttonLabel = 'Confirm scan out';

    if (mode === 'Stock In') {
        type = 'In';
        personLabel = 'Received by';
        buttonLabel = 'Confirm stock in';
    }

    if (mode === 'Stock Out') {
        title = 'Goods collection / Scan out';
    }

    // Submit stock movement
    function submit(e) {

        e.preventDefault();

        const matches = items.filter(item =>
            item.id === id || (item.sku || item.id) === id
        );

        if (matches.length !== 1) {
            setMessage('Choose a unique product from the list.');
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
            setMessage('Stock updated and timestamp recorded.');
        } else {
            setMessage('Invalid quantity or insufficient stock.');
        }

        setId('');
    }

    return (
        <>
            <h2>{title}</h2>

            {/* Stock movement form */}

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
                                    {item.sku || item.id} -
                                    {item.company} -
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
                            {personLabel}

                            <input
                                required
                                value={collector}
                                onChange={e => setCollector(e.target.value)}
                            />
                        </label>

                        <button type="submit">
                            {buttonLabel}
                        </button>

                        <p>{message}</p>

                    </form>
                </section>
            )}

            {/* Stock history */}

            <h3>Stock history and requests</h3>

            {history.length === 0 && (
                <p>No stock movements or requests yet.</p>
            )}

            <table>
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Activity</th>
                        <th>Quantity</th>
                        <th>Time</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Details</th>
                    </tr>
                </thead>

                <tbody>
                    {history.slice().reverse().map(record => (
                        <tr key={record.id}>

                            <td>{record.name}</td>

                            <td>{record.type}</td>

                            <td>{record.quantity || '—'}</td>

                            <td>{record.time}</td>

                            <td>{record.priority || 'Normal'}</td>

                            <td>{record.status || 'Completed'}</td>

                            <td>
                                <button onClick={() => setDetail(record)}>
                                    View details
                                </button>
                            </td>

                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Movement details */}

            {detail && (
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

export default Movement;
