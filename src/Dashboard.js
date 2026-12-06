
export default function Dashboard({items,deliveries,bookings,role,company,onNavigate,history = []}) {

    // Calculate total stock quantity
    const totalStock = items.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    // Find products with low stock
    const lowStock = items.filter(
        item => item.quantity <= 20
    );

    // Find active deliveries
    const activeDeliveries = deliveries.filter(
        delivery => delivery.status !== 'Completed'
    );

    // Find completed stock-out records
    const stockOut = history.filter(
        h => h.type === 'Out'
    );

    // Get unique product names
    const names = [...new Set(stockOut.map(h => h.name))];

    // Calculate collected quantity for each product
    const totals = names.map(name => {

        const products = stockOut.filter(
            h => h.name === name
        );

        const quantity = products.reduce(
            (sum, h) => sum + h.quantity, 0
        );

        return {
            name: name,
            qty: quantity
        };
    });

    // Sort from highest to lowest quantity
    totals.sort((a, b) => b.qty - a.qty);

    // Dashboard statistics
    const stats = [
        { label: 'Products', value: items.length },
        { label: 'Total stock units', value: totalStock },
        { label: 'Low / out of stock', value: lowStock.length },
        { label: 'Active deliveries', value: activeDeliveries.length }
    ];

    // Quick actions based on user role
    let actions = [];

    if (role === 'Driver') {

        actions = ['Deliveries'];

    } else if (role === 'Customer') {

        actions = [
            'Inventory',
            'Storage Map',
            'Stock Movement',
            'Deliveries'
        ];

    } else {

        actions = [
            'Inventory',
            'Storage Map',
            'Stock In',
            'Stock Out',
            'Deliveries'
        ];
    }

    return (
        <>
            {/* Dashboard heading */}
            <div className="smart-heading">
                <span>WORKSPACE / OVERVIEW</span>
                <h2>{role} dashboard</h2>
                <p>
                    Welcome to {company}. Here is your warehouse overview.
                </p>
            </div>

            {/* Dashboard statistics */}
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

            {/* Most collected products */}
            <h3>Most collected products</h3>

            <section>

                {totals.length === 0 && (
                    <p>
                        No completed collections yet.
                        Scan goods out to populate this chart.
                    </p>
                )}

                {totals.map(product => {

                    const percentage =
                        product.qty / totals[0].qty * 100;

                    return (
                        <div className="chart-row" key={product.name}>

                            <span>
                                {product.name} — {product.qty} units
                            </span>

                            <div className="chart-track">
                                <div style={{ width: percentage + '%' }} />
                            </div>

                        </div>
                    );
                })}

            </section>

            {/* Quick actions */}
            <h3>Quick actions</h3>

            <div className="smart-cards">

                {actions.map(action => (
                    <section key={action}>

                        <h3>{action}</h3>

                        <button onClick={() => onNavigate(action)}>
                            Open {action}
                        </button>

                    </section>
                ))}

            </div>

            {/* Stock alerts */}
            <h3>Stock alerts</h3>

            <section>

                {lowStock.map(item => (
                    <p key={item.id}>
                        {item.name} — {item.quantity} units · {item.zone}
                    </p>
                ))}

                {lowStock.length === 0 && (
                    <p>No stock alerts.</p>
                )}

            </section>

            {/* Bookings for staff and admin */}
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
