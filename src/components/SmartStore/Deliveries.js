
function Deliveries({ items, role, onUpdate }) {
    return <>
<h2>Delivery tracking</h2>{!items.length && <section>No deliveries scheduled yet. Goods collections appear in Stock History.</section>}{items.map(d => <section key={d.id}>
<h3>Delivery #{d.id} — {d.company}</h3>
<p>Driver: {d.driver} · Vehicle: {d.vehicle}</p>
<p>Destination: {d.destination}</p>
<p>Current status: {d.status}</p>{role === 'Customer' ? <p>{d.status}</p> : <select value={d.status} onChange={e => onUpdate(d.id, e.target.value)}>{['Scheduled', 'In Transit', 'Arrived', 'Completed'].map(s => <option key={s}>{s}</option>)}</select>}</section>)}</>;
}

export default Deliveries;
