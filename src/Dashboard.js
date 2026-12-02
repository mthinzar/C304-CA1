export default function Dashboard({ items, deliveries, bookings, role, company, onNavigate, history = [] }) {
    const names = [...new Set(history.filter(h => h.type === 'Out').map(h => h.name))];
    const totals = names.map(name => ({ name, qty: history.filter(h => h.type === 'Out' && h.name === name).reduce((sum, h) => sum + h.quantity, 0) })).sort((a, b) => b.qty - a.qty);
    return <>
<div className="smart-heading">
<span>WORKSPACE / OVERVIEW</span>
<h2>{role} dashboard</h2>
<p>Welcome to {company}. Here is your warehouse overview.</p>
</div>
<div className="smart-cards">{[{ label: 'Products', value: items.length }, { label: 'Total stock units', value: items.reduce((sum, i) => sum + i.quantity, 0) }, { label: 'Low / out of stock', value: items.filter(i => i.quantity <= 20).length }, { label: 'Active deliveries', value: deliveries.filter(d => d.status !== 'Completed').length }].map(s => <section key={s.label}>
<p>{s.label}</p>
<strong className="smart-stat">{s.value}</strong>
</section>)}</div>
<h3>Most collected products</h3>
<section>{!totals.length && <p>No completed collections yet. Scan goods out to populate this chart.</p>}{totals.map(t => <div className="chart-row" key={t.name}>
<span>{t.name} — {t.qty} units</span>
<div className="chart-track">
<div style={{ width: (t.qty / totals[0].qty * 100) + '%' }}/>
</div>
</div>)}</section>
<h3>Quick actions</h3>
<div className="smart-cards">{(role === 'Driver' ? ['Deliveries'] : ['Inventory', 'Storage Map', role === 'Customer' ? 'Stock Movement' : 'Stock In', ...(role === 'Customer' ? [] : ['Stock Out']), 'Deliveries']).map(p => <section key={p}>
<h3>{p}</h3>
<button onClick={() => onNavigate(p)}>Open {p}</button>
</section>)}</div>
<h3>Stock alerts</h3>
<section>{items.filter(i => i.quantity <= 20).map(i => <p key={i.id}>{i.name} — {i.quantity} units · {i.zone}</p>)}{items.filter(i => i.quantity <= 20).length === 0 && <p>No stock alerts.</p>}</section>{role !== 'Customer' && role !== 'Driver' && <>
<h3>Bookings</h3>
<section>{bookings.length} booking records</section>
</>}</>;
}
