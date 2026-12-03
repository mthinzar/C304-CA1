import { useState } from 'react';
export default function StockMovement({ items, history, onRequest, role, onFulfill }) {
    const [id, setId] = useState('');
    const [qty, setQty] = useState('1');
    const [date, setDate] = useState('');
    const [collector, setCollector] = useState('');
    const [message, setMessage] = useState('');
    const pending = history.filter(h => h.status === 'Pending collection');
    const item = items.find(i => i.id === id);
    function submit(e) { e.preventDefault(); setMessage(onRequest(id, Number(qty), date, collector)); }
    return <>
<div className="smart-heading">
<span>WORKSPACE / COLLECTIONS</span>
<h2>Stock movement</h2>
<p>Request goods and track collection progress.</p>
</div>
<div className="smart-cards">{[['Pending requests', pending.length], ['Urgent requests', pending.filter(h => h.priority === 'Urgent').length], ['Completed collections', history.filter(h => h.type === 'Out').length]].map(s => <section key={s[0]}>
<p>{s[0]}</p>
<strong className="smart-stat">{s[1]}</strong>
</section>)}</div>{role === 'Customer' && <section className="collection-form">
<h3>Request a collection</h3>
<form onSubmit={submit}>
<label>Product<select required value={id} onChange={e => setId(e.target.value)}>
<option value="">Select product</option>{items.map(i => <option key={i.id} value={i.id}>{i.sku || i.id} — {i.name}</option>)}</select>
</label>{item && <p>Available stock: {item.quantity} units · {item.zone} / {item.rack} / {item.shelf}</p>}<label>Quantity<input type="number" min="1" required value={qty} onChange={e => setQty(e.target.value)}/>
</label>
<label>Required collection time<input type="datetime-local" required value={date} onChange={e => setDate(e.target.value)}/>
</label>
<label>Collector name<input required value={collector} onChange={e => setCollector(e.target.value)}/>
</label>
<button>Submit collection request</button>
<p role="status">{message}</p>
</form>
</section>}<section>
<h3>Pending collections</h3>{!pending.length && <p>No pending requests.</p>}<div className="collection-grid">{pending.map(h => <article key={h.id}>
<span className={'priority ' + (h.priority === 'Urgent' ? 'urgent' : '')}>{h.priority}</span>
<h3>{h.name}</h3>
<p>{h.productId} · {h.quantity || 'Quantity to confirm'} units</p>
<p>Required: {h.requiredAt || 'To be confirmed'}</p>
<p>Requested: {h.time}</p>
<p>Collector: {h.collector || 'To be confirmed'}</p>
<p>{h.status}</p>{role !== 'Customer' && <p>Use Stock Out to scan and confirm collection.</p>}</article>)}</div>
</section>
</>;
}
