import ShelfCell from "./ShelfCell";

// Turns a number into a list, e.g. 3 → [1, 2, 3]
function makeNumberList(count) {
  const numbers = [];
  for (let i = 1; i <= count; i++) {
    numbers.push(i);
  }
  return numbers;
}

function ZoneBlock({ zone, warehouseId, products }) {
  const rackNumbers = makeNumberList(zone.racks);
  const shelfNumbers = makeNumberList(zone.shelvesPerRack);

  // Find the product on a shelf (or undefined if the shelf is empty)
  function findProduct(rack, shelf) {
    return products.find(
      (p) =>
        p.warehouseId === warehouseId &&
        p.location.zone === zone.id &&
        p.location.rack === rack &&
        p.location.shelf === shelf
    );
  }

  return (
    <div className="zone">
      <div className="zone-header">
        <span className="zone-name">Zone {zone.id}</span>
        <span className="zone-type">
          {zone.type} · Aisle {zone.aisle}
        </span>
      </div>

      {rackNumbers.map((rack) => (
        <div className="rack-row" key={rack}>
          <span className="rack-label">Rack {rack}</span>
          {shelfNumbers.map((shelf) => (
            <ShelfCell
              key={shelf}
              shelfNumber={shelf}
              product={findProduct(rack, shelf)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default ZoneBlock;