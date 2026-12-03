
function Deliveries({ items, role, onUpdate }) {

    const statuses = [
        'Scheduled',
        'In Transit',
        'Arrived',
        'Completed'
    ];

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
                        Delivery #{delivery.id} - {delivery.company}
                    </h3>

                    <p>Driver: {delivery.driver}</p>

                    <p>Vehicle: {delivery.vehicle}</p>

                    <p>Destination: {delivery.destination}</p>

                    <p>Current status: {delivery.status}</p>

                    {role !== 'Customer' && (
                        <select
                            value={delivery.status}
                            onChange={e => onUpdate(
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

export default Deliveries;
