// All the fixed data NaviBot uses (L4: arrays of objects that we display with .map)
// The 3 options shown as cards at the top
export const intents = [
    {
        id: "stock",
        label: "Check stock",
        title: "Check stock",
        desc: "See how many units of each item we have right now."
    },
    {
        id: "visit",
        label: "Plan a visit",
        title: "Plan a visit",
        desc: "Get directions and send us your visit details."
    },
    {
        id: "hours",
        label: "Opening hours",
        title: "Opening hours",
        desc: "Find out if we're open before you travel."
    }
];
// Keyword → reply. The bot uses the FIRST keyword it finds in the message,
// so specific words come first and short greetings ("hi") come last.
// (Otherwise "which" or "this" would match "hi".)
export const botResponses = [
    {
        keyword: "stock",
        reply: "Sure! Click 'Check stock' below and type the product name to see how many we have."
    },
    {
        keyword: "hour",
        reply: "Click 'Opening hours' below to see when we are open, and whether we are open right now."
    },
    {
        keyword: "open",
        reply: "Click 'Opening hours' below to see when we are open, and whether we are open right now."
    },
    {
        keyword: "visit",
        reply: "You can plan your visit with 'Plan a visit' below. Enter your name, date, time and purpose."
    },
    {
        keyword: "where",
        reply: "Our warehouse is in Woodlands, Singapore. Click 'Plan a visit' below for the Google Maps directions link."
    },
    {
        keyword: "location",
        reply: "Our warehouse is in Woodlands, Singapore. Click 'Plan a visit' below for the Google Maps directions link."
    },
    {
        keyword: "warehouse",
        reply: "Our warehouse is in Woodlands, Singapore. Click 'Plan a visit' below for location information."
    },
    {
        keyword: "thank",
        reply: "You're welcome! Let me know if you need anything else."
    },
    {
        keyword: "bye",
        reply: "Goodbye! Thank you for visiting SmartStore."
    },
    {
        keyword: "hello",
        reply: "Hi! Welcome to SmartStore. How can I help you today?"
    },
    {
        keyword: "hi",
        reply: "Hello! I'm NaviBot, your SmartStore warehouse assistant."
    }
];
export const suggestedQuestions = [
    "Where is the warehouse?",
    "What are your opening hours?",
    "Can I check stock?"
];
// Opening hours table
export const openingHours = [
    { day: "Monday - Friday", time: "9:00 AM - 6:00 PM" },
    { day: "Saturday", time: "10:00 AM - 4:00 PM" },
    { day: "Sunday", time: "Closed" }
];
// Stock list for the "Check stock" search
export const stockItems = [
    { id: 1, name: "Cardboard Boxes (Large)", quantity: 240, zone: "Zone A" },
    { id: 2, name: "Bubble Wrap Roll", quantity: 15, zone: "Zone A" },
    { id: 3, name: "Wooden Pallets", quantity: 60, zone: "Zone B" },
    { id: 4, name: "Packing Tape", quantity: 0, zone: "Zone B" },
    { id: 5, name: "Plastic Storage Bins", quantity: 85, zone: "Zone C" },
    { id: 6, name: "Foam Corner Protectors", quantity: 12, zone: "Zone C" }
];
// At or below this number, an item shows as "Low stock"
export const lowStockLevel = 20;
// Dropdown options for the visit form (shown with .map)
export const visitPurposes = [
    { value: "stock", label: "Check stock" },
    { value: "pickup", label: "Collect items" },
    { value: "other", label: "General enquiry" }
];
export const visitTimes = [
    { value: "10:00", label: "10:00 AM" },
    { value: "11:00", label: "11:00 AM" },
    { value: "14:00", label: "2:00 PM" },
    { value: "15:00", label: "3:00 PM" }
];
export const warehouseMapLink = "https://www.google.com/maps/dir/?api=1&destination=Woodlands%2C+Singapore";
// ---------------------------------------------------------------
// STAFF SIDE
// ---------------------------------------------------------------
// Demo staff accounts (simulated login for CA1 – a real login with a database comes in CA2)
export const staffAccounts = [
    { email: "may@smartstore.sg", password: "demo1234", name: "May" },
    { email: "meiling@smartstore.sg", password: "demo1234", name: "Mei Ling" }
];
// Each chat is one "ticket".
// status: "Bot" (only talking to NaviBot) → "Waiting" (asked for staff) → "Resolved"
// urgent: true = staff marked it as high priority, so it shows at the top of the inbox
// The customer's own chat (id 1) starts empty. 101 and 102 are sample chats for the staff inbox.
export const initialTickets = [
    { id: 1, customerName: "Guest", status: "Bot", urgent: false, messages: [] },
    {
        id: 101,
        customerName: "FreshMart SG",
        status: "Waiting",
        urgent: true,
        messages: [
            { id: 1, sender: "user", text: "Can we deliver 2 pallets this Saturday after 4pm?" },
            { id: 2, sender: "bot", text: "I've passed your chat to our staff. They will reply here soon." }
        ]
    },
    {
        id: 103,
        customerName: "Lim Hardware",
        status: "Waiting",
        urgent: false,
        messages: [
            { id: 1, sender: "user", text: "Is there parking for a 10-footer lorry?" },
            { id: 2, sender: "bot", text: "I've passed your chat to our staff. They will reply here soon." }
        ]
    },
    {
        id: 102,
        customerName: "HomeCraft Furniture",
        status: "Resolved",
        urgent: false,
        messages: [
            { id: 1, sender: "user", text: "Do you have foam corner protectors?" },
            { id: 2, sender: "bot", text: "I've passed your chat to our staff. They will reply here soon." },
            { id: 3, sender: "staff", staffName: "Mei Ling", text: "Yes, we have 12 left in Zone C. I've kept them for you." }
        ]
    }
];
