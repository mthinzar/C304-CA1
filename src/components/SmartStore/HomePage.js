export default function HomePage({ user, setPage }) {
    return (
<>
<div className="smart-hero">
<small>SMART STORAGE FOR YOUR BUSINESS</small>
<h2>Warehouse storage made simple.</h2>
<p>Book storage, manage inventory and track deliveries.</p>
<button onClick={() => setPage(user ? 'Booking' : 'Storage Plans')}>Browse storage plans</button>
</div>
<div className="smart-cards">{['Inventory management', 'Stock movements', 'Delivery tracking', 'Warehouse map'].map(x => <section key={x}>
<h3>{x}</h3>
<p>Manage your warehouse operations in one place.</p>
</section>)}</div>
</>
    );
}
