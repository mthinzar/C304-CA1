// The panels that open when the customer clicks Check stock, Plan a visit or Opening hours.
import { useState } from "react";
import { openingHours, stockItems, lowStockLevel, visitPurposes, visitTimes, warehouseMapLink } from "../../naviData";
import { Panel } from "./ChatParts";
// ---------------------------------------------------------------
// StockInformation: search the stock list by product name
// L10 controlled input, L9 .filter(), L4 .map() + ternary
// ---------------------------------------------------------------
function StockInformation({ items = stockItems }) {
    const [productName, setProductName] = useState("");
    const [searchedProduct, setSearchedProduct] = useState("");
    const [error, setError] = useState("");
    function handleChange(event) {
        setProductName(event.target.value);
        setError("");
    }
    function handleCheckStock(event) {
        event.preventDefault();
        if (productName === "") {
            setError("Please enter a product name.");
            setSearchedProduct("");
        }
        else {
            setSearchedProduct(productName);
            setError("");
        }
    }
    function handleResetStock() {
        setProductName("");
        setSearchedProduct("");
        setError("");
    }
    // Products whose name contains what the customer searched
    const results = items.filter((item) => item.name.toLowerCase().includes(searchedProduct.toLowerCase()));
    // Pick the badge for one product (L4: if/else outside JSX)
    function getBadge(quantity) {
        if (quantity === 0) {
            return <span className="navibot-badge out">Out of stock</span>;
        }
        else if (quantity <= lowStockLevel) {
            return <span className="navibot-badge low">Low stock</span>;
        }
        else {
            return <span className="navibot-badge in">In stock</span>;
        }
    }
    return (<Panel title="Check stock availability">
      <p className="navibot-muted">Type a product name, e.g. "box" or "tape".</p>

      <form className="navibot-stock-form" onSubmit={handleCheckStock}>
        <input value={productName} onChange={handleChange} placeholder="Enter product name"/>
        <div className="navibot-buttons">
          <button type="submit" className="navibot-btn">Check stock</button>
          <button type="button" className="navibot-btn-outline" onClick={handleResetStock}>
            Reset search
          </button>
        </div>
      </form>

      {error !== "" && <p className="navibot-error">{error}</p>}

      {searchedProduct !== "" && results.length === 0 && (<p className="navibot-error">No products found for "{searchedProduct}".</p>)}

      {searchedProduct !== "" && results.length > 0 && (<table className="navibot-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity</th>
              <th>Location</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {results.map((item) => (<tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.quantity}</td>
                <td>{item.zone}</td>
                <td>{getBadge(item.quantity)}</td>
              </tr>))}
          </tbody>
        </table>)}
    </Panel>);
}
// ---------------------------------------------------------------
// WarehouseLocation: directions link + show/hide details
// L8 boolean state, L4 && and ternary
// ---------------------------------------------------------------
function WarehouseLocation() {
    const [showLocation, setShowLocation] = useState(false);
    function handleShowLocation() {
        setShowLocation(!showLocation);
    }
    return (<Panel title="SmartStore Warehouse">
      <p>Location: Woodlands, Singapore</p>
      <p className="navibot-muted">Plan your journey before visiting our warehouse.</p>

      <div className="navibot-buttons">
        <a className="navibot-btn" href={warehouseMapLink} target="_blank" rel="noopener noreferrer">
          Get directions
        </a>
        <button className="navibot-btn-outline" onClick={handleShowLocation}>
          {showLocation ? "Hide location details" : "Show location details"}
        </button>
      </div>

      {showLocation && (<div className="navibot-info-box">
          <h4>Before your visit</h4>
          <p>Check our opening hours before travelling.</p>
          <p>Use Google Maps to plan your journey.</p>
          <p>Contact the warehouse for its exact address before visiting.</p>
        </div>)}
    </Panel>);
}
// ---------------------------------------------------------------
// VisitPlanner: the visit request form
// L10 one object in state + handleChange with ...prev (Activity 2)
// L10 <form onSubmit> + preventDefault, L4 .map() for <option>
// ---------------------------------------------------------------
const emptyVisit = { name: "", date: "", purpose: "stock", time: "10:00" };
function VisitPlanner() {
    const [visit, setVisit] = useState(emptyVisit);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");
    function handleChange(event) {
        setVisit((prev) => ({ ...prev, [event.target.name]: event.target.value }));
        setSubmitted(false);
    }
    function handleSubmit(event) {
        event.preventDefault();
        if (visit.name === "" || visit.date === "") {
            setError("Please fill in your name and visit date.");
            setSubmitted(false);
        }
        else if (new Date(visit.date).getDay() === 0) {
            // getDay() works like getHours() from L5: 0 = Sunday
            setError("We are closed on Sundays. Please choose another day.");
            setSubmitted(false);
        }
        else {
            setError("");
            setSubmitted(true);
        }
    }
    function handleReset() {
        setVisit(emptyVisit);
        setSubmitted(false);
        setError("");
    }
    // Get the words to show for the chosen purpose and time
    const purposeLabel = visitPurposes.filter((p) => p.value === visit.purpose)[0].label;
    const timeLabel = visitTimes.filter((t) => t.value === visit.time)[0].label;
    return (<Panel title="Plan your warehouse visit">
      <form className="navibot-visit-form" onSubmit={handleSubmit}>
        <label htmlFor="name">Your name</label>
        <input id="name" name="name" value={visit.name} onChange={handleChange} placeholder="Enter your name"/>

        <label htmlFor="date">Preferred visit date</label>
        <input id="date" name="date" type="date" value={visit.date} onChange={handleChange}/>

        <label htmlFor="purpose">Purpose of visit</label>
        <select id="purpose" name="purpose" value={visit.purpose} onChange={handleChange}>
          {visitPurposes.map((p) => (<option key={p.value} value={p.value}>{p.label}</option>))}
        </select>

        <label htmlFor="time">Preferred time</label>
        <select id="time" name="time" value={visit.time} onChange={handleChange}>
          {visitTimes.map((t) => (<option key={t.value} value={t.value}>{t.label}</option>))}
        </select>

        {error !== "" && <p className="navibot-error">{error}</p>}

        <div className="navibot-buttons">
          <button type="submit" className="navibot-btn">Submit visit request</button>
          <button type="button" className="navibot-btn-outline" onClick={handleReset}>
            Reset form
          </button>
        </div>
      </form>

      {submitted && (<div className="navibot-confirmation">
          <h4>Visit request details</h4>
          <p>Name: {visit.name}</p>
          <p>Date: {visit.date}</p>
          <p>Purpose: {purposeLabel}</p>
          <p>Time: {timeLabel}</p>
          <p className="navibot-muted">
            Your visit request details have been entered. This is not a confirmed booking yet.
          </p>
        </div>)}
    </Panel>);
}
// ---------------------------------------------------------------
// OpeningHours: the hours table + "Open now / Closed now"
// L5 Activity 7: new Date().getHours(), L4 if/else and .map()
// ---------------------------------------------------------------
function OpeningHours() {
    const today = new Date().getDay(); // 0 = Sunday, 6 = Saturday
    const hour = new Date().getHours(); // 0 to 23
    let isOpen = false;
    if (today >= 1 && today <= 5) {
        isOpen = hour >= 9 && hour < 18; // Mon-Fri 9 AM - 6 PM
    }
    else if (today === 6) {
        isOpen = hour >= 10 && hour < 16; // Sat 10 AM - 4 PM
    }
    return (<Panel title="SmartStore opening hours">
      <p className={isOpen ? "navibot-status open" : "navibot-status closed"}>
        {isOpen ? "We are open now" : "We are closed now"}
      </p>

      <div className="navibot-hours">
        {openingHours.map((item, index) => (<div key={index} className="navibot-hours-row">
            <strong>{item.day}</strong>
            <span>{item.time}</span>
          </div>))}
      </div>

      <p className="navibot-muted">Please check our hours before planning your visit.</p>
    </Panel>);
}
export { StockInformation, WarehouseLocation, VisitPlanner, OpeningHours };
