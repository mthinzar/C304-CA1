import { useState } from "react";
import "./LocationPage.css";
const openingHours = [
    { day: "Monday - Friday", time: "9:00 AM - 6:00 PM" },
    { day: "Saturday", time: "10:00 AM - 4:00 PM" },
    { day: "Sunday", time: "Closed" }
];
const warehouseMapLink = "https://www.google.com/maps/dir/?api=1&destination=Woodlands%2C+Singapore";
function Panel({ title, children }) { return <section className="navibot-panel"><h3>{title}</h3>{children}</section>; }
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

export default function LocationPage() { return <div className="navibot-container"><WarehouseLocation /><OpeningHours /></div>; }
