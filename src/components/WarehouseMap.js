import ZoneBlock from "./ZoneBlock";

function WarehouseMap({ warehouse, products }) {
  return (
    <div className="warehouse-floor">
      <div className="zones">
        {warehouse.zones.map((zone) => (
          <ZoneBlock
            key={zone.id}
            zone={zone}
            warehouseId={warehouse.id}
            products={products}
          />
        ))}
      </div>

      <div className="entrance">▲ {warehouse.entrance}</div>
    </div>
  );
}

export default WarehouseMap;