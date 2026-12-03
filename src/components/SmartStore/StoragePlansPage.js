export default function StoragePlansPage({ plans, planLimits, bookings, setSelectedPlan, setPage }) {
    return (
<>
<h2>Storage plans</h2>
<div className="smart-cards">{plans.map(p => <section key={p.name}>
<small>STORAGE PLAN</small>
<h3>{p.name}</h3>
<strong className="smart-stat">${p.price}</strong>
<p>per month</p>
<p>{p.name === 'Small' ? 'For small inventories' : p.name === 'Medium' ? 'For growing businesses' : 'For larger stock volumes'}</p>
<p>Up to {planLimits[p.name]} products</p>
<button disabled={bookings.filter(b => b.plan === p.name && b.status !== 'Cancelled').length >= 3} onClick={() => { setSelectedPlan(p.name); setPage('Setup'); }}>Choose {p.name}</button>
</section>)}</div>
</>
    );
}
