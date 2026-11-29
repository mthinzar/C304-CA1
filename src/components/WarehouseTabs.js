function WarehouseTabs({ warehouses, activeWarehouseId, onSelectWarehouse }) {
  return (
    <div className="warehouse-tabs">
      {warehouses.map((warehouse) => (
        <button
          key={warehouse.id}
          className={warehouse.id === activeWarehouseId ? "tab active" : "tab"}
          onClick={() => onSelectWarehouse(warehouse.id)}
        >
          {warehouse.name} ({warehouse.size})
        </button>
      ))}
    </div>
  );
}

export default WarehouseTabs;