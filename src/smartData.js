export const initialInventory = [
    {
        "id": "FM001",
        "company": "FreshMart SG",
        "name": "Cardboard Boxes (Large)",
        "category": "Packaging",
        "quantity": 240,
        "zone": "Zone A",
        "rack": "Rack 1",
        "shelf": "Shelf 1"
    },
    {
        "id": "FM002",
        "company": "FreshMart SG",
        "name": "Bubble Wrap Roll",
        "category": "Packaging",
        "quantity": 15,
        "zone": "Zone A",
        "rack": "Rack 1",
        "shelf": "Shelf 2"
    },
    {
        "id": "FM003",
        "company": "FreshMart SG",
        "name": "Rice Packs",
        "category": "Grocery",
        "quantity": 100,
        "zone": "Zone A",
        "rack": "Rack 2",
        "shelf": "Shelf 1"
    },
    {
        "id": "FM004",
        "company": "FreshMart SG",
        "name": "Canned Beans",
        "category": "Grocery",
        "quantity": 80,
        "zone": "Zone A",
        "rack": "Rack 2",
        "shelf": "Shelf 2"
    },
    {
        "id": "FM005",
        "company": "FreshMart SG",
        "name": "Oat Milk",
        "category": "Grocery",
        "quantity": 0,
        "zone": "Zone A",
        "rack": "Rack 3",
        "shelf": "Shelf 1"
    },
    {
        "id": "FM006",
        "company": "FreshMart SG",
        "name": "Pasta",
        "category": "Grocery",
        "quantity": 45,
        "zone": "Zone A",
        "rack": "Rack 3",
        "shelf": "Shelf 2"
    },
    {
        "id": "LH001",
        "company": "Lim Hardware",
        "name": "Wooden Pallets",
        "category": "Packaging",
        "quantity": 60,
        "zone": "Zone B",
        "rack": "Rack 1",
        "shelf": "Shelf 1"
    },
    {
        "id": "LH002",
        "company": "Lim Hardware",
        "name": "Packing Tape",
        "category": "Packaging",
        "quantity": 0,
        "zone": "Zone B",
        "rack": "Rack 1",
        "shelf": "Shelf 2"
    },
    {
        "id": "LH003",
        "company": "Lim Hardware",
        "name": "Hammer",
        "category": "Hardware",
        "quantity": 35,
        "zone": "Zone B",
        "rack": "Rack 2",
        "shelf": "Shelf 1"
    },
    {
        "id": "LH004",
        "company": "Lim Hardware",
        "name": "Screwdriver",
        "category": "Hardware",
        "quantity": 18,
        "zone": "Zone B",
        "rack": "Rack 2",
        "shelf": "Shelf 2"
    },
    {
        "id": "LH005",
        "company": "Lim Hardware",
        "name": "Bolts",
        "category": "Hardware",
        "quantity": 200,
        "zone": "Zone B",
        "rack": "Rack 3",
        "shelf": "Shelf 1"
    },
    {
        "id": "LH006",
        "company": "Lim Hardware",
        "name": "Safety Gloves",
        "category": "Hardware",
        "quantity": 50,
        "zone": "Zone B",
        "rack": "Rack 3",
        "shelf": "Shelf 2"
    },
    {
        "id": "HC001",
        "company": "HomeCraft Furniture",
        "name": "Plastic Storage Bins",
        "category": "Packaging",
        "quantity": 85,
        "zone": "Zone C",
        "rack": "Rack 1",
        "shelf": "Shelf 1"
    },
    {
        "id": "HC002",
        "company": "HomeCraft Furniture",
        "name": "Foam Corner Protectors",
        "category": "Packaging",
        "quantity": 12,
        "zone": "Zone C",
        "rack": "Rack 1",
        "shelf": "Shelf 2"
    },
    {
        "id": "HC003",
        "company": "HomeCraft Furniture",
        "name": "Dining Chair",
        "category": "Furniture",
        "quantity": 30,
        "zone": "Zone C",
        "rack": "Rack 2",
        "shelf": "Shelf 1"
    },
    {
        "id": "HC004",
        "company": "HomeCraft Furniture",
        "name": "Side Table",
        "category": "Furniture",
        "quantity": 8,
        "zone": "Zone C",
        "rack": "Rack 2",
        "shelf": "Shelf 2"
    },
    {
        "id": "HC005",
        "company": "HomeCraft Furniture",
        "name": "Desk Lamp",
        "category": "Furniture",
        "quantity": 40,
        "zone": "Zone C",
        "rack": "Rack 3",
        "shelf": "Shelf 1"
    },
    {
        "id": "HC006",
        "company": "HomeCraft Furniture",
        "name": "Bookshelf",
        "category": "Furniture",
        "quantity": 0,
        "zone": "Zone C",
        "rack": "Rack 3",
        "shelf": "Shelf 2"
    }
];
export const companies = ["FreshMart SG", "Lim Hardware", "HomeCraft Furniture"];
export const plans = [{ name: "Small", price: 100 }, { name: "Medium", price: 200 }, { name: "Large", price: 350 }];

export const initialDeliveries = [
    {
        id: 1,
        company: "FreshMart SG",
        productId: "FM003",
        productName: "Rice Packs",
        quantity: 20,
        status: "Scheduled",
        driver: "Alex Tan",
        vehicle: "GBX 1234 A (demo)",
        destination: "Woodlands",
        currentLocation: "Mandai",
        locationUpdatedAt: "Demo location",
        updatedAt: "Demo record",
        stockDeducted: false
    },
    {
        id: 2,
        company: "Lim Hardware",
        productId: "LH003",
        productName: "Hammer",
        quantity: 10,
        status: "In Transit",
        driver: "Alex Tan",
        vehicle: "GBX 1234 A (demo)",
        destination: "Jurong",
        currentLocation: "Bukit Batok",
        locationUpdatedAt: "Demo location",
        updatedAt: "Demo record",
        stockDeducted: true
    },
    {
        id: 3,
        company: "HomeCraft Furniture",
        productId: "HC003",
        productName: "Dining Chair",
        quantity: 5,
        status: "Arrived",
        driver: "Mei Lim",
        vehicle: "GBX 5678 B (demo)",
        destination: "Tampines",
        currentLocation: "Tampines",
        locationUpdatedAt: "Demo location",
        updatedAt: "Demo record",
        stockDeducted: true
    },
    {
        id: 4,
        company: "FreshMart SG",
        productId: "FM001",
        productName: "Cardboard Boxes (Large)",
        quantity: 120,
        status: "Completed",
        driver: "Alex Tan",
        vehicle: "GBX 1234 A (demo)",
        destination: "Woodlands",
        currentLocation: "Woodlands",
        locationUpdatedAt: "Demo location",
        updatedAt: "Demo record",
        stockDeducted: true
    }
];

export const initialHistory = [
    ...[[1, 'FM001', 'Cardboard Boxes (Large)', 'In', 300, 60, 360, '2026-11-20 09:15', 'Mei Lim'], [2, 'FM001', 'Cardboard Boxes (Large)', 'Out', 120, 360, 240, '2026-11-21 11:30', 'Alex Tan'], [3, 'FM003', 'Rice Packs', 'In', 185, 0, 185, '2026-11-21 09:00', 'Mei Lim'], [4, 'FM003', 'Rice Packs', 'Out', 85, 185, 100, '2026-11-22 14:20', 'Daniel Lee'], [5, 'FM002', 'Bubble Wrap Roll', 'Out', 60, 75, 15, '2026-11-23 10:10', 'Alex Tan'], [6, 'FM004', 'Canned Beans', 'Out', 35, 115, 80, '2026-11-24 15:00', 'Daniel Lee'], [7, 'FM006', 'Pasta', 'Out', 20, 65, 45, '2026-11-25 12:10', 'Alex Tan']].map(([id, productId, name, type, quantity, before, after, time, collector]) => ({ id, productId, name, type, quantity, before, after, time, collector, company: 'FreshMart SG', status: 'Completed', priority: 'Normal', location: initialInventory.find(i => i.id === productId).zone + ' / ' + initialInventory.find(i => i.id === productId).rack + ' / ' + initialInventory.find(i => i.id === productId).shelf })),
    { id: 8, company: 'FreshMart SG', productId: 'FM001', name: 'Cardboard Boxes (Large)', type: 'Collection request', quantity: 20, time: '2026-11-27 10:00', requiredAt: '2026-11-27 15:00', collector: 'Alex Tan', priority: 'Urgent', status: 'Pending collection', note: 'Demo NaviBot request' }
];
initialDeliveries.push({ id: 4, company: "FreshMart SG", status: "Completed", driver: "Alex Tan", vehicle: "GBX 1234 A (demo)", destination: "Woodlands" });
