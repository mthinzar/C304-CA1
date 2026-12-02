import { useState } from 'react';
import * as XLSX from 'xlsx';
import { plans } from './smartData';
import {
  formatLocation, stockStatus, knownCategories, findFreeLocation,
  zoneInfo, zoneList, rackList, shelfList, planLimits, bookingsPerPlan
} from './storageRules';

export function productId(i) { return i.sku || i.id; }

// =====================================================================
// INVENTORY (June)
// =====================================================================

// One row in the inventory table
function ProductRow({ product, role, onEdit, onRemove }) {
  return (
    <tr>
      <td>{productId(product)}</td>
      {role !== 'Customer' && <td>{product.company}</td>}
      <td>{product.name}</td>
      <td>{product.category}</td>
      <td>{product.quantity}</td>
      <td>{formatLocation(product)}</td>
      <td>{stockStatus(product.quantity)}</td>
      <td>
        <button onClick={() => onEdit(product)}>Edit</button>{' '}
        <button onClick={() => onRemove(product.id)}>Remove</button>
      </td>
    </tr>
  );
}


// The Add / Edit product form.
// The form data lives in Inventory, so this component only shows it.
function ProductForm({ form, role, companyOptions, error, onChange, onSubmit, onCancel }) {
  const isNew = form.id === '';

  return (
    <section>
      <h3>{isNew ? 'Add product' : 'Edit product'}</h3>

      <form onSubmit={onSubmit}>
        <label>
          Product ID
          <input required name="sku" value={form.sku} onChange={onChange} />
        </label>

        <label>
          Name
          <input required name="name" value={form.name} onChange={onChange} />
        </label>

        <label>
          Category
          <input required name="category" list="category-options" value={form.category} onChange={onChange} />
        </label>
        <datalist id="category-options">
          {knownCategories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>

        <label>
          Quantity
          <input required type="number" min="0" name="quantity" value={form.quantity} onChange={onChange} />
        </label>

        {role !== 'Customer' && (
          <label>
            Company
            <select required name="company" value={form.company} onChange={onChange}>
              <option value="">Choose a company</option>
              {companyOptions.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>
        )}

        <p>
          {isNew
            ? 'The shelf is assigned automatically based on the category.'
            : 'Location: ' + formatLocation(form) + ' (move it on the Storage Map)'}
        </p>

        <button type="submit">Save product</button>
        <button type="button" onClick={onCancel}>Cancel</button>

        {error !== '' && <p>{error}</p>}
      </form>
    </section>
  );
}


const emptyProduct = { id: '', sku: '', name: '', category: '', quantity: 0, company: '' };

function Inventory({ items, company, role, companyOptions, productLimit, onSave, onRemove }) {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null = the form is closed
  const [error, setError] = useState('');
  const [removeId, setRemoveId] = useState(''); // product waiting for "Are you sure?"

  function handleSearchChange(e) {
    setSearch(e.target.value);
  }

  function handleAddClick() {
    // Customers can only add to their own company, staff choose a company
    if (role === 'Customer') {
      setForm({ ...emptyProduct, company: company });
    } else {
      setForm(emptyProduct);
    }
    setError('');
  }

  function handleEditClick(product) {
    setForm({ ...product, sku: productId(product) });
    setError('');
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    if (name === 'quantity') {
      setForm((prev) => ({ ...prev, quantity: Number(value) }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const message = onSave(form);
    if (message === '') {
      setForm(null);
    } else {
      setError(message);
    }
  }

  function handleCancel() {
    setForm(null);
  }

  function handleRemoveClick(id) {
    setRemoveId(id);
  }

  function handleConfirmRemove() {
    onRemove(removeId);
    setRemoveId('');
  }

  function handleCancelRemove() {
    setRemoveId('');
  }

  // Download the current inventory as an Excel file (same columns as the import file)
  function handleDownload() {
    const rows = items.map((i) => ({
      id: productId(i),
      company: i.company,
      name: i.name,
      category: i.category,
      quantity: i.quantity,
      zone: i.zone,
      rack: i.rack,
      shelf: i.shelf
    }));
    const sheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Inventory');
    const today = new Date().toISOString().slice(0, 10);
    const fileName = (company || 'SmartStore').replaceAll(' ', '_') + '_Inventory_' + today + '.xlsx';
    XLSX.writeFile(workbook, fileName);
  }

  // Products that match the search box
  const searchText = search.toLowerCase();
  const results = items.filter(
    (i) => i.name.toLowerCase().includes(searchText) || productId(i).toLowerCase().includes(searchText)
  );

  // The product the user wants to remove (empty array if none)
  const productToRemove = items.filter((i) => i.id === removeId);

  return (
    <>
      <div className="page-title">
        <h2>Inventory</h2>
        <div>
          <button onClick={handleDownload} disabled={items.length === 0}>Download Excel</button>{' '}
          <button onClick={handleAddClick}>+ Add product</button>
        </div>
      </div>

      {role === 'Customer' && (
        <p>{items.length} of {productLimit} products used on your storage plan.</p>
      )}

      <input placeholder="Search products or ID" value={search} onChange={handleSearchChange} />

      {form !== null && (
        <ProductForm
          form={form}
          role={role}
          companyOptions={companyOptions}
          error={error}
          onChange={handleFormChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {productToRemove.length > 0 && (
        <section>
          <p>Remove {productToRemove[0].name}? This cannot be undone.</p>
          <button onClick={handleConfirmRemove}>Yes, remove</button>{' '}
          <button onClick={handleCancelRemove}>Cancel</button>
        </section>
      )}

      {items.length === 0 && <p>No products yet. Add a product to get started.</p>}
      {items.length > 0 && results.length === 0 && <p>No products match "{search}".</p>}

      <table>
        <thead>
          <tr>
            <th>ID</th>
            {role !== 'Customer' && <th>Company</th>}
            <th>Product</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Location</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {results.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              role={role}
              onEdit={handleEditClick}
              onRemove={handleRemoveClick}
            />
          ))}
        </tbody>
      </table>
    </>
  );
}

// =====================================================================
// BOOKING (June)
// =====================================================================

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

// One rack on the warehouse floor plan (e.g. "C-R1")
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

// =====================================================================
// STOCK IN / STOCK OUT / STOCK HISTORY and DELIVERIES (Jolin)
// =====================================================================
function Movement({ items, role, history, onMove, mode }) {
    const [id, setId] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [collector, setCollector] = useState('');
    const [message, setMessage] = useState('');
    const [detail, setDetail] = useState(null);
    const type = mode === 'Stock In' ? 'In' : 'Out';
    function submit(e) { e.preventDefault(); const matches = items.filter(i => i.id === id || productId(i) === id); if (matches.length !== 1) {
        setMessage('Choose a unique product from the list.');
        return;
    } setMessage(onMove(matches[0].id, type, Number(quantity), collector) ? 'Stock updated and timestamp recorded.' : 'Invalid quantity or insufficient stock.'); setId(''); }
    return <>
<h2>{mode === 'Stock Out' ? 'Goods collection / Scan out' : mode}</h2>{role !== 'Customer' && mode !== 'Stock History' && <section>
<form onSubmit={submit}>
<label>Scan barcode or enter product ID<input autoFocus required value={id} onChange={e => setId(e.target.value)} list="products"/>
</label>
<datalist id="products">{items.map(i => <option key={i.id} value={i.id}>{productId(i)} — {i.company} — {i.name}</option>)}</datalist>
<label>Quantity<input required type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)}/>
</label>
<label>{type === 'Out' ? 'Collected by' : 'Received by'}<input required value={collector} onChange={e => setCollector(e.target.value)}/>
</label>
<button>Confirm {type === 'Out' ? 'scan out' : 'stock in'}</button>
<p>{message}</p>
</form>
</section>}<h3>Stock history and requests</h3>{!history.length && <p>No stock movements or requests yet.</p>}<table>
<thead>
<tr>{['Product', 'Activity', 'Quantity', 'Time', 'Priority', 'Status', 'Details'].map(x => <th key={x}>{x}</th>)}</tr>
</thead>
<tbody>{history.slice().reverse().map(h => <tr key={h.id}>
<td>{h.name}</td>
<td>{h.type}</td>
<td>{h.quantity || '—'}</td>
<td>{h.time}</td>
<td>{h.priority || 'Normal'}</td>
<td>{h.status || 'Completed'}</td>
<td>
<button onClick={() => setDetail(h)}>View details</button>
</td>
</tr>)}</tbody>
</table>{detail && <section>
<h3>Movement details</h3>{Object.keys(detail).map(k => <p key={k}>
<strong>{k}: </strong>{detail[k]}</p>)}<button onClick={() => setDetail(null)}>Close details</button>
</section>}</>;
}
function Deliveries({ items, role, onUpdate }) {
    return <>
<h2>Delivery tracking</h2>{!items.length && <section>No deliveries scheduled yet. Goods collections appear in Stock History.</section>}{items.map(d => <section key={d.id}>
<h3>Delivery #{d.id} — {d.company}</h3>
<p>Driver: {d.driver} · Vehicle: {d.vehicle}</p>
<p>Destination: {d.destination}</p>
<p>Current status: {d.status}</p>{role === 'Customer' ? <p>{d.status}</p> : <select value={d.status} onChange={e => onUpdate(d.id, e.target.value)}>{['Scheduled', 'In Transit', 'Arrived', 'Completed'].map(s => <option key={s}>{s}</option>)}</select>}</section>)}</>;
}
export { Inventory, Booking, StorageMap, Movement, Deliveries };
