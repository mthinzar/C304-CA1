import { useState } from 'react';
function productId(i) { return i.sku || i.id; }

function Movement({ items, role, history, onMove, mode }) {
    const [id, setId] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [collector, setCollector] = useState('');
    const [message, setMessage] = useState('');
    const [detail, setDetail] = useState(null);
    const type = mode === 'Stock In' ? 'In' : 'Out';
    function submit(e) { e.preventDefault(); const matches = items.filter(i => i.id === id || productId(i) === id); if (matches.length !== 1) {
        setMessage('Choose a unique product from the list.');
        return;
    } setMessage(onMove(matches[0].id, type, Number(quantity), collector) ? 'Stock updated and timestamp recorded.' : 'Invalid quantity or insufficient stock.'); setId(''); }
    return <>
<h2>{mode === 'Stock Out' ? 'Goods collection / Scan out' : mode}</h2>{role !== 'Customer' && mode !== 'Stock History' && <section>
<form onSubmit={submit}>
<label>Scan barcode or enter product ID<input autoFocus required value={id} onChange={e => setId(e.target.value)} list="products"/>
</label>
<datalist id="products">{items.map(i => <option key={i.id} value={i.id}>{productId(i)} — {i.company} — {i.name}</option>)}</datalist>
<label>Quantity<input required type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)}/>
</label>
<label>{type === 'Out' ? 'Collected by' : 'Received by'}<input required value={collector} onChange={e => setCollector(e.target.value)}/>
</label>
<button>Confirm {type === 'Out' ? 'scan out' : 'stock in'}</button>
<p>{message}</p>
</form>
</section>}<h3>Stock history and requests</h3>{!history.length && <p>No stock movements or requests yet.</p>}<table>
<thead>
<tr>{['Product', 'Activity', 'Quantity', 'Time', 'Priority', 'Status', 'Details'].map(x => <th key={x}>{x}</th>)}</tr>
</thead>
<tbody>{history.slice().reverse().map(h => <tr key={h.id}>
<td>{h.name}</td>
<td>{h.type}</td>
<td>{h.quantity || '—'}</td>
<td>{h.time}</td>
<td>{h.priority || 'Normal'}</td>
<td>{h.status || 'Completed'}</td>
<td>
<button onClick={() => setDetail(h)}>View details</button>
</td>
</tr>)}</tbody>
</table>{detail && <section>
<h3>Movement details</h3>{Object.keys(detail).map(k => <p key={k}>
<strong>{k}: </strong>{detail[k]}</p>)}<button onClick={() => setDetail(null)}>Close details</button>
</section>}</>;
}

export default Movement;
