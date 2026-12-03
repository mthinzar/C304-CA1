
export default function Dashboard({items,deliveries,bookings,role,company,onNavigate,history = []}) {

    // Dashboard statistics
    const totalProducts = items.length;

    const totalStock = items.reduce(
        (acc, cur) => acc + cur.quantity, 0
    );

    const lowStock = items.filter(
        item => item.quantity <= 20
    );

    const activeDeliveries = deliveries.filter(
        delivery => delivery.status !== 'Completed'
    );

    // Most collected products
    const collected = history.filter(
        item => item.type === 'Out'
    );

    const totals = [];

    collected.forEach(item => {

        const product = totals.find(
            product => product.name === item.name
        );

        if (product) {
            product.qty += item.quantity;
        } else {
            totals.push({
                name: item.name,
                qty: item.quantity
            });
        }
    });

    totals.sort((a, b) => b.qty - a.qty);

    // Quick actions based on user role
    let pages = [];

    if (role === 'Driver') {
        pages = ['Deliveries'];

    } else if (role === 'Customer') {
        pages = [
            'Inventory',
            'Storage Map',
            'Stock Movement',
            'Deliveries'
        ];

    } else {
        pages = [
            'Inventory',
            'Storage Map',
            'Stock In',
            'Stock Out',
            'Deliveries'
        ];
    }

    return (
        <>
            <div className="smart-heading">
                <span>WORKSPACE / OVERVIEW</span>
                <h2>{role} dashboard</h2>
                <p>
                    Welcome to {company}.
                    Here is your warehouse overview.
                </p>
            </div>

            {/* Dashboard statistics */}

            <div className="smart-cards">

                <section>
                    <p>Products</p>
                    <strong className="smart-stat">
                        {totalProducts}
                    </strong>
                </section>

                <section>
                    <p>Total stock units</p>
                    <strong className="smart-stat">
                        {totalStock}
                    </strong>
                </section>

                <section>
                    <p>Low / out of stock</p>
                    <strong className="smart-stat">
                        {lowStock.length}
                    </strong>
                </section>

                <section>
                    <p>Active deliveries</p>
                    <strong className="smart-stat">
                        {activeDeliveries.length}
                    </strong>
                </section>

            </div>

            {/* Most collected products */}

            <h3>Most collected products</h3>

            <section>

                {totals.length === 0 && (
                    <p>No completed collections yet.</p>
                )}

                {totals.map(product => (
                    <div
                        className="chart-row"
                        key={product.name}
                    >
                        <span>
                            {product.name} - {product.qty} units
                        </span>

                        <div className="chart-track">
                            <div style={{
                                width: totals[0].qty > 0
                                    ? (product.qty / totals[0].qty * 100) + '%'
                                    : '0%'
                            }} />
                        </div>
                    </div>
                ))}

            </section>

            {/* Quick actions */}

            <h3>Quick actions</h3>

            <div className="smart-cards">

                {pages.map(page => (
                    <section key={page}>
                        <h3>{page}</h3>

                        <button onClick={() => onNavigate(page)}>
                            Open {page}
                        </button>
                    </section>
                ))}

            </div>

            {/* Stock alerts */}

            <h3>Stock alerts</h3>

            <section>

                {lowStock.length === 0 && (
                    <p>No stock alerts.</p>
                )}

                {lowStock.map(item => (
                    <p key={item.id}>
                        {item.name} - {item.quantity} units
                        · {item.zone}
                    </p>
                ))}

            </section>

            {/* Bookings */}

            {role !== 'Customer' && role !== 'Driver' && (
                <>
                    <h3>Bookings</h3>

                    <section>
                        {bookings.length} booking records
                    </section>
                </>
            )}

        </>
    );
}
