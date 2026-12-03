import { useState } from 'react';
import { formatLocation, findFreeLocation, zoneInfo, zoneList, rackList, shelfList } from "../../storageRules";
function productId(i) { return i.sku || i.id; }

function MapRack({ zoneName, zoneLetter, rack, rackNumber, isSelected, isHighlighted, onSelect }) {
  let rackClass = 'warehouse-rack';
  if (isSelected || isHighlighted) {
    rackClass = 'warehouse-rack rack-highlight';
  }

  return (
    <button
      className={rackClass}
      aria-pressed={isSelected}
      aria-label={zoneName + ' ' + rack}
      onClick={() => onSelect(zoneName, rack)}
    >
      <div className="rack-structure">
        {shelfList.map((shelf) => (
          <div className="rack-level" key={shelf}>
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
      <strong>{zoneLetter}-R{rackNumber}</strong>
    </button>
  );
}


// Details of the product clicked on the Storage Map.
// Staff can move it to another shelf here.
function ProductDetails({ product, role, message, onMove, onFindShelf }) {
  function handleLocationChange(e) {
    onMove(e.target.name, e.target.value);
  }

  const isStaff = role !== 'Customer';
  const isUnassigned = product.zone === 'Unassigned';

  return (
    <section>
      <h3>{product.name}</h3>
      <p>
        {productId(product)} · {formatLocation(product)} · {product.quantity} units
      </p>

      {isStaff && isUnassigned && (
        <div>
          <p>This product has no shelf yet.</p>
          <button onClick={onFindShelf}>Find a free shelf</button>
        </div>
      )}

      {isStaff && !isUnassigned && (
        <div>
          <label>
            Zone
            <select name="zone" value={product.zone} onChange={handleLocationChange}>
              {zoneList.map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          </label>
          <label>
            Rack
            <select name="rack" value={product.rack} onChange={handleLocationChange}>
              {rackList.map((rack) => (
                <option key={rack}>{rack}</option>
              ))}
            </select>
          </label>
          <label>
            Shelf
            <select name="shelf" value={product.shelf} onChange={handleLocationChange}>
              {shelfList.map((shelf) => (
                <option key={shelf}>{shelf}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      {message !== '' && <p role="status">{message}</p>}
    </section>
  );
}


function StorageMap({ items, allItems = items, role, onAssign }) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [selectedRack, setSelectedRack] = useState(null); // e.g. { zone: 'Zone C', rack: 'Rack 1' }
  const [zoomLevel, setZoomLevel] = useState(0); // 0 = normal size, 3 = biggest
  const [message, setMessage] = useState('');

  function handleSearchChange(e) {
    setSearch(e.target.value);
    setSelectedRack(null);
  }

  function handleZoomIn() {
    if (zoomLevel < 3) {
      setZoomLevel(zoomLevel + 1);
    }
  }

  function handleZoomOut() {
    if (zoomLevel > 0) {
      setZoomLevel(zoomLevel - 1);
    }
  }

  function handleReset() {
    setSearch('');
    setSelectedId('');
    setSelectedRack(null);
    setZoomLevel(0);
    setMessage('');
  }

  function handleRackSelect(zone, rack) {
    setSelectedRack({ zone: zone, rack: rack });
    setSelectedId('');
    setMessage('');
  }

  function handleShowAllRacks() {
    setSelectedRack(null);
  }

  function handleProductSelect(product) {
    setSelectedId(product.id);
    setMessage('');
    if (product.zone !== 'Unassigned') {
      setSelectedRack({ zone: product.zone, rack: product.rack });
    }
  }

  // Staff changed the zone, rack or shelf of the selected product
  function handleMove(field, value) {
    const updated = { ...selectedProduct, [field]: value };
    const moved = onAssign(updated.id, updated.zone, updated.rack, updated.shelf);
    if (moved) {
      setSelectedRack({ zone: updated.zone, rack: updated.rack });
      setMessage('Moved to ' + formatLocation(updated) + '.');
    } else {
      setMessage('That shelf is full. Please choose another shelf.');
    }
  }

  // For an Unassigned product: find the first free shelf for its category
  function handleFindShelf() {
    const location = findFreeLocation(allItems, selectedProduct.category);
    if (location.zone === 'Unassigned') {
      setMessage('The warehouse is full. Free up some space first.');
    } else {
      onAssign(selectedProduct.id, location.zone, location.rack, location.shelf);
      setSelectedRack({ zone: location.zone, rack: location.rack });
      setMessage('Placed on ' + formatLocation(location) + '.');
    }
  }

  // Products that match the search box
  const searchText = search.toLowerCase();
  const matches = items.filter(
    (i) => i.name.toLowerCase().includes(searchText) || productId(i).toLowerCase().includes(searchText)
  );

  // If a rack is selected, only show the products on that rack
  let results = matches;
  if (selectedRack !== null) {
    results = matches.filter((i) => i.zone === selectedRack.zone && i.rack === selectedRack.rack);
  }

  // The product that was clicked (null if none)
  const selectedList = items.filter((i) => i.id === selectedId);
  const selectedProduct = selectedList.length > 0 ? selectedList[0] : null;

  function isRackSelected(zone, rack) {
    return selectedRack !== null && selectedRack.zone === zone && selectedRack.rack === rack;
  }

  // Highlight racks that hold a product matching the search
  function isRackHighlighted(zone, rack) {
    if (search === '') {
      return false;
    }
    return matches.filter((i) => i.zone === zone && i.rack === rack).length > 0;
  }

  return (
    <>
      <div className="smart-heading">
        <span>WORKSPACE / STORAGE</span>
        <h2>Warehouse storage map</h2>
        <p>Select a rack or search for a product to locate your stock.</p>
      </div>

      <div className="warehouse-toolbar">
        <input aria-label="Search inventory" placeholder="Search product or SKU" value={search} onChange={handleSearchChange} />
        <button onClick={handleZoomIn}>+</button>
        <button onClick={handleZoomOut}>−</button>
        <button onClick={handleReset}>Reset map</button>
      </div>

      <div className="warehouse-scroll">
        <div className="warehouse-scene" style={{ width: 100 + zoomLevel * 20 + '%' }}>
          <div className="warehouse-back">
            <div className="dock-doors">
              <strong>Receiving dock</strong>
              <div>
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="warehouse-office">
              <strong>Warehouse office</strong>
              <div />
            </div>
          </div>

          <div className="warehouse-aisle">RECEIVING AISLE</div>

          <div className="warehouse-zones">
            {zoneInfo.map((zone, index) => (
              <div className={'warehouse-zone zone-' + index} key={zone.name}>
                <div className="zone-sign">
                  <strong>{zone.name}</strong>
                  <small>{zone.description}</small>
                </div>
                <div className="warehouse-racks">
                  {rackList.map((rack, rackIndex) => (
                    <MapRack
                      key={rack}
                      zoneName={zone.name}
                      zoneLetter={zone.letter}
                      rack={rack}
                      rackNumber={rackIndex + 1}
                      isSelected={isRackSelected(zone.name, rack)}
                      isHighlighted={isRackHighlighted(zone.name, rack)}
                      onSelect={handleRackSelect}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="warehouse-aisle">KEEP CLEAR · FORKLIFT AISLE</div>

          <div className="warehouse-front">
            <span>Entrance</span>
            <strong>Dispatch / Loading bay</strong>
            <span>Exit</span>
          </div>
        </div>
      </div>

      <p className="warehouse-note">Illustrative floor plan · Not to scale · Highlighted racks match your search or selection.</p>

      <section>
        <div className="page-title">
          <h3>{selectedRack !== null ? selectedRack.zone + ' / ' + selectedRack.rack : 'Inventory locations'}</h3>
          {selectedRack !== null && <button onClick={handleShowAllRacks}>All racks</button>}
        </div>

        {results.length === 0 && <p>No visible products in this location.</p>}

        <div className="warehouse-results">
          {results.map((product) => (
            <button
              key={product.id}
              className={product.id === selectedId ? 'chosen' : ''}
              onClick={() => handleProductSelect(product)}
            >
              <strong>{product.name}</strong>
              <small>{productId(product)} · {formatLocation(product)}</small>
              <span>{product.quantity} units</span>
            </button>
          ))}
        </div>
      </section>

      {selectedProduct !== null && (
        <ProductDetails
          product={selectedProduct}
          role={role}
          message={message}
          onMove={handleMove}
          onFindShelf={handleFindShelf}
        />
      )}
    </>
  );
}


export default StorageMap;
