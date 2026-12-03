import { useState } from 'react';
import * as XLSX from 'xlsx';
import { plans } from "../../smartData";
import { planLimits, findFreeLocation, formatLocation } from "../../storageRules";

const emptyAccount = { company: '', email: '', password: '' };

// Turns one Excel cell into clean text ('' if the cell is missing)
function cellText(value) {
  if (value === undefined) {
    return '';
  }
  return String(value).trim();
}

// Checks one product from the Excel file. Returns a problem, or '' if the row is OK.
function checkRow(row, allRows) {
  if (row.sku === '' || row.name === '' || row.category === '') {
    return 'id, name or category is missing';
  }
  if (!Number.isInteger(row.quantity) || row.quantity < 0) {
    return 'quantity must be a whole number, 0 or more';
  }
  if (allRows.filter((r) => r.sku === row.sku).length > 1) {
    return 'the id ' + row.sku + ' is used more than once';
  }
  return '';
}

// 3 steps for a new customer: 1. Register  2. Payment  3. Import inventory
function Setup({ plan, accounts, items, onComplete }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(emptyAccount);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  const price = plans.filter((p) => p.name === plan)[0].price;
  const limit = planLimits[plan];

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  // Step 1
  function handleRegister(e) {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    const companyName = form.company.trim().toLowerCase();
    const taken = accounts.filter((a) => a.email === email || a.company.toLowerCase() === companyName);

    if (companyName === '' || form.password === '') {
      setError('Please fill in all the fields.');
    } else if (taken.length > 0) {
      setError('This company or email is already registered.');
    } else {
      setError('');
      setStep(2);
    }
  }

  // Step 2
  function handleConfirmPayment() {
    setStep(3);
  }

  // Step 3: read the Excel rows and put each product on a free shelf
  function readProducts(data) {
    const newRows = data.map((row) => ({
      id: form.email.trim().toLowerCase() + '-' + cellText(row.id),
      sku: cellText(row.id),
      company: form.company.trim(),
      name: cellText(row.name),
      category: cellText(row.category),
      quantity: cellText(row.quantity) === '' ? -1 : Number(row.quantity)
    }));

    if (newRows.length === 0) {
      setError('The Excel file has no products.');
      return;
    }
    if (newRows.length > limit) {
      setError('Your ' + plan + ' plan allows up to ' + limit + ' products, but the file has ' + newRows.length + '.');
      return;
    }

    // Check every row and show the first problem (row 1 in Excel is the heading)
    const problems = newRows
      .map((row, index) => {
        const problem = checkRow(row, newRows);
        return problem === '' ? '' : 'Row ' + (index + 2) + ': ' + problem;
      })
      .filter((problem) => problem !== '');

    if (problems.length > 0) {
      setError(problems[0] + '. Please fix the Excel file and upload it again.');
      return;
    }

    // "placed" starts with the products already in the warehouse.
    // Each new product is added to it, so two products don't take the same spot.
    const placed = [...items];
    const placedRows = newRows.map((row) => {
      const location = findFreeLocation(placed, row.category);
      const product = { ...row, ...location };
      placed.push(product);
      return product;
    });
    setRows(placedRows);
  }

  function handleFileUpload(e) {
    setRows([]);
    setError('');
    const file = e.target.files[0];
    if (!file) {
      return;
    }
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      setError('Please choose an Excel (.xlsx) file.');
      return;
    }

    // FileReader reads the file from the user's computer. When it is done, onload runs.
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const workbook = XLSX.read(reader.result, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        readProducts(data);
      } catch (err) {
        setError('Unable to read this Excel file. Please use a valid .xlsx file.');
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function handleComplete() {
    const account = {
      company: form.company.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      role: 'Customer'
    };
    onComplete(account, plan, rows);
  }

  const unassigned = rows.filter((r) => r.zone === 'Unassigned');

  return (
    <section className="setup-card">
      <p className="setup-progress">
        Step {step} of 3 · {step === 1 ? 'Register' : step === 2 ? 'Payment' : 'Inventory setup'}
      </p>
      <h2>{plan} storage · ${price}/month · up to {limit} products</h2>

      {step === 1 && (
        <form onSubmit={handleRegister}>
          <h3>Create your company account</h3>
          <label>
            Company
            <input required name="company" value={form.company} onChange={handleChange} />
          </label>
          <label>
            Email
            <input required type="email" name="email" value={form.email} onChange={handleChange} />
          </label>
          <label>
            Password
            <input required type="password" name="password" value={form.password} onChange={handleChange} />
          </label>
          <button type="submit">Continue to payment</button>
        </form>
      )}

      {step === 2 && (
        <>
          <h3>Confirm purchase</h3>
          <p>{form.company} · {plan} plan · ${price}/month</p>
          <p>Simulated payment only. No money is charged.</p>
          <button onClick={handleConfirmPayment}>Confirm demo payment</button>
        </>
      )}

      {step === 3 && (
        <>
          <h3>Import your inventory</h3>
          <p>
            Upload an Excel (.xlsx) file with the columns id, name, category and quantity.
            Each product is placed on a free shelf, in the right zone for its category if there is space.
          </p>
          <input type="file" accept=".xlsx" onChange={handleFileUpload} />

          {rows.length > 0 && (
            <>
              <p>{rows.length} of {limit} products ready to import.</p>
              {unassigned.length > 0 && (
                <p>{unassigned.length} product(s) could not be placed because the warehouse is full. Staff will assign them on the Storage Map.</p>
              )}
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Assigned location</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>{r.name}</td>
                      <td>{r.quantity}</td>
                      <td>{formatLocation(r)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <button disabled={rows.length === 0} onClick={handleComplete}>Complete setup and go to login</button>
        </>
      )}

      {error !== '' && <p role="alert">{error}</p>}
    </section>
  );
}

export default Setup;
