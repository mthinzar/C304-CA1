import { useState } from 'react';
import * as XLSX from 'xlsx';
import { formatLocation, stockStatus, knownCategories } from "../../storageRules";
function productId(i) { return i.sku || i.id; }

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


export default Inventory;
