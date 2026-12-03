// Warehouse storage rules, shared by Inventory, Storage Map, Booking and Setup.

// The 3 zones and what is stored in each one
export const zoneInfo = [
    { name: 'Zone A', letter: 'A', description: 'Food & packaging' },
    { name: 'Zone B', letter: 'B', description: 'Hardware & tools' },
    { name: 'Zone C', letter: 'C', description: 'Furniture & home' }
];

export const zoneList = ['Zone A', 'Zone B', 'Zone C'];
export const rackList = ['Rack 1', 'Rack 2', 'Rack 3'];
export const shelfList = ['Shelf 1', 'Shelf 2'];

// Every shelf in the warehouse: 3 zones × 3 racks × 2 shelves = 18 shelves
export const allShelves = [
    { zone: 'Zone A', rack: 'Rack 1', shelf: 'Shelf 1' },
    { zone: 'Zone A', rack: 'Rack 1', shelf: 'Shelf 2' },
    { zone: 'Zone A', rack: 'Rack 2', shelf: 'Shelf 1' },
    { zone: 'Zone A', rack: 'Rack 2', shelf: 'Shelf 2' },
    { zone: 'Zone A', rack: 'Rack 3', shelf: 'Shelf 1' },
    { zone: 'Zone A', rack: 'Rack 3', shelf: 'Shelf 2' },
    { zone: 'Zone B', rack: 'Rack 1', shelf: 'Shelf 1' },
    { zone: 'Zone B', rack: 'Rack 1', shelf: 'Shelf 2' },
    { zone: 'Zone B', rack: 'Rack 2', shelf: 'Shelf 1' },
    { zone: 'Zone B', rack: 'Rack 2', shelf: 'Shelf 2' },
    { zone: 'Zone B', rack: 'Rack 3', shelf: 'Shelf 1' },
    { zone: 'Zone B', rack: 'Rack 3', shelf: 'Shelf 2' },
    { zone: 'Zone C', rack: 'Rack 1', shelf: 'Shelf 1' },
    { zone: 'Zone C', rack: 'Rack 1', shelf: 'Shelf 2' },
    { zone: 'Zone C', rack: 'Rack 2', shelf: 'Shelf 1' },
    { zone: 'Zone C', rack: 'Rack 2', shelf: 'Shelf 2' },
    { zone: 'Zone C', rack: 'Rack 3', shelf: 'Shelf 1' },
    { zone: 'Zone C', rack: 'Rack 3', shelf: 'Shelf 2' }
];

// How many different products one shelf can hold
export const shelfCapacity = 2;

// How many different products each storage plan allows
// (Small = 1 rack, Medium = 2 racks, Large = 3 racks)
export const planLimits = { Small: 4, Medium: 8, Large: 12 };

// How many customers can book each plan
export const bookingsPerPlan = 3;

// Which zone each category goes to
const categoryZones = [
    { zone: 'Zone A', categories: ['packaging', 'grocery', 'food', 'beverage'] },
    { zone: 'Zone B', categories: ['hardware', 'tools'] },
    { zone: 'Zone C', categories: ['furniture', 'lighting', 'decor', 'home', 'bedding'] }
];

// Categories shown as suggestions in the product form
export const knownCategories = ['Packaging', 'Grocery', 'Food', 'Beverage', 'Hardware', 'Tools', 'Furniture', 'Lighting', 'Decor', 'Home', 'Bedding'];

// e.g. "Furniture" → "Zone C" (returns '' if the category is not known)
export function zoneForCategory(category) {
    const lowerCategory = category.trim().toLowerCase();
    const matches = categoryZones.filter((c) => c.categories.includes(lowerCategory));
    if (matches.length > 0) {
        return matches[0].zone;
    }
    return '';
}

// Is this shelf already full? (ignoreId = a product that should not count, e.g. the one being moved)
export function isShelfFull(items, zone, rack, shelf, ignoreId) {
    const onThisShelf = items.filter((i) => i.id !== ignoreId && i.zone === zone && i.rack === rack && i.shelf === shelf);
    return onThisShelf.length >= shelfCapacity;
}

// Find a free shelf for a product:
// 1. First choice: a shelf in the right zone for its category
// 2. If that zone is full (or the category is not known): a shelf in any other zone
// 3. If the whole warehouse is full: "Unassigned" until staff make space
export function findFreeLocation(items, category) {
    const zone = zoneForCategory(category);

    // All shelves that still have space
    const freeShelves = allShelves.filter((s) => !isShelfFull(items, s.zone, s.rack, s.shelf, ''));

    const freeInZone = freeShelves.filter((s) => s.zone === zone);
    if (freeInZone.length > 0) {
        return freeInZone[0];
    }
    if (freeShelves.length > 0) {
        return freeShelves[0];
    }
    return { zone: 'Unassigned', rack: '-', shelf: '-' };
}

// Text to show for a product's location
export function formatLocation(item) {
    if (item.zone === 'Unassigned') {
        return 'Unassigned (waiting for staff)';
    }
    return item.zone + ' / ' + item.rack + ' / ' + item.shelf;
}

// "In stock", "Low stock" or "Out of stock"
export function stockStatus(quantity) {
    if (quantity === 0) {
        return 'Out of stock';
    } else if (quantity <= 20) {
        return 'Low stock';
    }
    return 'In stock';
}
