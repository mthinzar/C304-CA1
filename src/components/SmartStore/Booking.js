import { useState } from 'react';
import { plans } from "../../smartData";
import { planLimits, bookingsPerPlan } from "../../storageRules";

function Booking({ company, role, bookings, onBook, onCancel }) {
  const [selectedPlan, setSelectedPlan] = useState('Small');
  const [message, setMessage] = useState('');

  // How many more customers can still book this plan
  function spacesLeft(planName) {
    const booked = bookings.filter((b) => b.plan === planName && b.status !== 'Cancelled');
    return bookingsPerPlan - booked.length;
  }

  function handlePlanChange(planName) {
    setSelectedPlan(planName);
    setMessage('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (spacesLeft(selectedPlan) <= 0) {
      setMessage('Sorry, the ' + selectedPlan + ' plan is fully booked.');
      return;
    }
    onBook({ company: company, plan: selectedPlan, status: 'Paid (demo)' });
    setMessage('Booking confirmed (demo). You can now store ' + planLimits[selectedPlan] + ' more products.');
  }

  // Customers only see their own bookings
  let visibleBookings = bookings;
  if (role === 'Customer') {
    visibleBookings = bookings.filter((b) => b.company === company);
  }

  return (
    <>
      <h2>Storage booking</h2>

      {role === 'Customer' && (
        <form onSubmit={handleSubmit}>
          <div className="smart-cards">
            {plans.map((plan) => (
              <section key={plan.name}>
                <h3>{plan.name}</h3>
                <p>${plan.price}/month</p>
                <p>Up to {planLimits[plan.name]} products</p>
                <p>Available: {spacesLeft(plan.name)}</p>
                <label>
                  <input
                    type="radio"
                    checked={selectedPlan === plan.name}
                    onChange={() => handlePlanChange(plan.name)}
                  />
                  Select
                </label>
              </section>
            ))}
          </div>
          <button type="submit" disabled={spacesLeft(selectedPlan) <= 0}>Simulate payment</button>
          {message !== '' && <p>{message}</p>}
        </form>
      )}

      <h3>Bookings</h3>
      {visibleBookings.length === 0 && <p>No bookings yet.</p>}
      {visibleBookings.map((b) => (
        <p key={b.id}>
          {b.company} — {b.plan} — {b.status}{' '}
          {role !== 'Customer' && b.status !== 'Cancelled' && (
            <button onClick={() => onCancel(b.id)}>Cancel booking</button>
          )}
        </p>
      ))}
    </>
  );
}

// =====================================================================
// STORAGE MAP (June)
// =====================================================================


export default Booking;
