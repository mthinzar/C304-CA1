import { useState } from "react";
import WarehouseTabs from "./WarehouseTabs";
import { warehouses, companies, bookings } from "../data";
import "./StorageMap.css";
import WarehouseMap from "./WarehouseMap";
import MapLegend from "./MapLegend";

function StorageMapPage({ products, currentUser }) {
  const [selectedWarehouseId, setSelectedWarehouseId] = useState("W-L");

  function handleSelectWarehouse(warehouseId) {
    setSelectedWarehouseId(warehouseId);
  }

  // Admin sees all warehouses, a customer only sees the one they rent
  const isAdmin = currentUser === "admin";
  const customerBooking = bookings.find((b) => b.companyId === currentUser);

  const visibleWarehouses = isAdmin
    ? warehouses
    : warehouses.filter((w) => w.id === customerBooking.warehouseId);

  // The warehouse to show (falls back to the first one if the selected one isn't allowed)
  const activeWarehouse =
    visibleWarehouses.find((w) => w.id === selectedWarehouseId) ||
    visibleWarehouses[0];

  // Which company rents this warehouse?
  const booking = bookings.find((b) => b.warehouseId === activeWarehouse.id);
  const company = companies.find((c) => c.id === booking.companyId);

  // How many shelves are used?
  const totalShelves = activeWarehouse.zones.reduce(
    (acc, zone) => acc + zone.racks * zone.shelvesPerRack,
    0
  );
  const usedShelves = products.filter(
    (p) => p.warehouseId === activeWarehouse.id
  ).length;

  return (
    <div className="map-page">
      <h1>Warehouse Storage Map</h1>
      <p className="map-subtitle">SmartStore Woodlands Hub</p>

      <WarehouseTabs
        warehouses={visibleWarehouses}
        activeWarehouseId={activeWarehouse.id}
        onSelectWarehouse={handleSelectWarehouse}
      />

      <div className="warehouse-info">
        <div>
          <span className="info-label">Size</span>
          <span className="info-value">{activeWarehouse.size}</span>
        </div>
        <div>
          <span className="info-label">Entrance</span>
          <span className="info-value">{activeWarehouse.entrance}</span>
        </div>
        <div>
          <span className="info-label">Rented by</span>
          <span className="info-value">{company.name}</span>
        </div>
        <div>
          <span className="info-label">Shelves used</span>
          <span className="info-value">
            {usedShelves} / {totalShelves}
          </span>
        </div>
      </div>

      <MapLegend />
      <WarehouseMap warehouse={activeWarehouse} products={products} />
    </div>
  );
}

export default StorageMapPage;