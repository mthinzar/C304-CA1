// NaviBot main component: keeps all the shared state (chats, which view is open).
import { useState } from "react";
import { intents, initialTickets } from "../../naviData";
import { getReply } from "./ChatParts";
import { ChatBox } from "./ChatBox";
import { StaffInbox } from "./Staff";
import "./NaviBot.css";
// ---------------------------------------------------------------
// NaviBot: the main component.
// It keeps ALL the chats (tickets) in state, so the customer's chat
// and the Staff Inbox share the same data (lifting state up).
//
// It shows in two ways:
// - the "Ask NaviBot" pop-up in the corner (every page)
// - a full page, when "NaviBot" is chosen in the left menu (fullPage = true)
// It is ONE component, so both ways show the same chats.
// ---------------------------------------------------------------
function NaviBot({ role, company, fullPage, onRequest, onNavigate, onOpenPage }) {
    const [popupView, setPopupView] = useState("customer"); // pop-up tab: "customer" | "inbox"
    const [pageView, setPageView] = useState("inbox"); // full page tab (staff): "customer" | "inbox"
    const [tickets, setTickets] = useState(initialTickets);
    // Each customer company has its own current chat: { "Guest": 1, "FreshMart SG": 5, ... }
    // so a different customer logging in does not see the last customer's chat.
    const [myTicketIds, setMyTicketIds] = useState({ Guest: 1 });
    const [widgetOpen, setWidgetOpen] = useState(false); // is the corner pop-up open?

    const isStaff = role === "Staff" || role === "Admin";
    // Who is chatting: a logged-in customer uses their company name.
    // Staff, Admin and Driver each get their own chat too ("Staff", "Admin", "Driver"),
    // so they never open or replace a guest's chat. Not logged in = "Guest".
    const owner = role === "Customer" ? company : role;
    // Staff are already logged in to SmartStore, so the inbox uses that login (no second login)
    const staffUser = { name: role };

    // The current chat of this customer (a new empty chat if they don't have one yet)
    const savedId = myTicketIds[owner];
    const found = tickets.filter((t) => t.id === savedId);
    const myTicketId = found.length > 0 ? savedId : 0; // 0 = no chat yet
    const myTicket = found.length > 0
        ? found[0]
        : { id: 0, customerName: owner, status: "Bot", urgent: false, messages: [] };

    // number of chats waiting for staff (shown on the Support inbox button)
    const waitingCount = tickets.filter((t) => t.status === "Waiting").length;

    // new id = biggest id so far + 1 (L9 .reduce)
    function getNewId() {
        return tickets.reduce((max, t) => (t.id > max ? t.id : max), 0) + 1;
    }

    // Make sure this customer has a chat in the list, and return its id
    function getOrCreateMyTicket() {
        if (myTicketId !== 0) {
            return myTicketId;
        }
        const newId = getNewId();
        setTickets((prev) => [...prev, { id: newId, customerName: owner, status: "Bot", urgent: false, messages: [] }]);
        setMyTicketIds((prev) => ({ ...prev, [owner]: newId }));
        return newId;
    }

    // ---------- Corner pop-up ----------
    function handleOpenWidget() {
        setWidgetOpen(true);
    }
    function handleCloseWidget() {
        setWidgetOpen(false);
    }
    // "Open full page" in the pop-up: close it and go to the NaviBot page
    function handleOpenFullPage() {
        setWidgetOpen(false);
        onOpenPage();
    }

    // ---------- CREATE: add messages to a chat ----------
    // The customer sends a message. NaviBot only replies while status is "Bot".
    function handleCustomerSend(text) {
        const requestReply = myTicket.status === "Bot" && onRequest ? onRequest(text) : "";
        const ticketId = getOrCreateMyTicket();
        setTickets((prev) => prev.map((t) => {
            if (t.id !== ticketId) {
                return t;
            }
            const userMessage = { id: t.messages.length + 1, sender: "user", text: text };
            if (t.status === "Bot") {
                const botMessage = { id: t.messages.length + 2, sender: "bot", text: requestReply || getReply(text) };
                return { ...t, messages: [...t.messages, userMessage, botMessage] };
            }
            else {
                // waiting for staff: NaviBot stays quiet, staff will reply
                return { ...t, messages: [...t.messages, userMessage] };
            }
        }));
    }
    // Staff reply to a chat
    function handleStaffReply(ticketId, text) {
        setTickets((prev) => prev.map((t) => t.id === ticketId
            ? {
                ...t,
                messages: [
                    ...t.messages,
                    { id: t.messages.length + 1, sender: "staff", staffName: staffUser.name, text: text }
                ]
            }
            : t));
    }
    // ---------- CREATE: start a new chat for the customer ----------
    function handleNewChat() {
        const newId = getNewId();
        const newTicket = { id: newId, customerName: owner, status: "Bot", urgent: false, messages: [] };
        // keep the old chat only if staff need it (Waiting / Resolved)
        setTickets((prev) => [
            ...prev.filter((t) => !(t.id === myTicketId && t.status === "Bot")),
            newTicket
        ]);
        setMyTicketIds((prev) => ({ ...prev, [owner]: newId }));
    }
    // ---------- UPDATE: customer asks for staff ----------
    function handleTalkToStaff(name) {
        const ticketId = getOrCreateMyTicket();
        setTickets((prev) => prev.map((t) => t.id === ticketId
            ? {
                ...t,
                customerName: name,
                status: "Waiting",
                messages: [
                    ...t.messages,
                    { id: t.messages.length + 1, sender: "bot", text: "I've passed your chat to our staff. They will reply here soon." }
                ]
            }
            : t));
    }
    // ---------- UPDATE: staff mark a chat as resolved ----------
    // (a resolved chat is no longer urgent)
    function handleResolve(ticketId) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: "Resolved", urgent: false } : t)));
    }
    // ---------- UPDATE: staff mark / unmark a chat as urgent ----------
    // !t.urgent flips true → false and false → true
    function handleToggleUrgent(ticketId) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, urgent: !t.urgent } : t)));
    }
    // ---------- DELETE: staff remove a chat ----------
    // (if a customer was using it, they simply get a new empty chat next time)
    function handleDelete(ticketId) {
        setTickets((prev) => prev.filter((t) => t.id !== ticketId));
    }

    // ---------- Parts used by both the pop-up and the full page ----------
    // A logged-in customer is not asked for their name again: their company name is used.
    const knownName = role === "Customer" ? company : "";

    function renderChat(onClose) {
        return (<>
          <ChatBox ticket={myTicket} knownName={knownName} onSend={handleCustomerSend} onTalkToStaff={handleTalkToStaff} onNewChat={handleNewChat} onClose={onClose}/>
          <div className="navibot-floating-tools">
            {intents.map(item => <button className="navibot-btn-outline" key={item.id} onClick={() => { handleCloseWidget(); onNavigate(item.id); }}>{item.label}</button>)}
          </div>
        </>);
    }

    function renderInbox() {
        return <StaffInbox tickets={tickets} staffUser={staffUser} onReply={handleStaffReply} onResolve={handleResolve} onDelete={handleDelete} onToggleUrgent={handleToggleUrgent}/>;
    }

    // ---------- FULL PAGE (left menu → NaviBot) ----------
    if (fullPage) {
        return (<div className="navibot-container navibot-page">
          <div className="smart-heading">
            <h2>{isStaff ? "NaviBot support" : "NaviBot chat"}</h2>
            <p>{isStaff ? "Reply to customers who asked for staff." : "Ask NaviBot a question, or talk to our staff."}</p>
          </div>
          {isStaff && <div className="navibot-topbar">
            <button className={pageView === "inbox" ? "navibot-tab active" : "navibot-tab"} onClick={() => setPageView("inbox")}>Support inbox ({waitingCount})</button>
            <button className={pageView === "customer" ? "navibot-tab active" : "navibot-tab"} onClick={() => setPageView("customer")}>Chat</button>
          </div>}
          {isStaff && pageView === "inbox" ? renderInbox() : renderChat(null)}
        </div>);
    }

    // ---------- CORNER POP-UP (every other page) ----------
    const showInbox = isStaff && popupView === "inbox";
    return (<div className="navibot-container navibot-floating">
      <button className="navibot-widget-button" onClick={widgetOpen ? handleCloseWidget : handleOpenWidget}>
        {widgetOpen ? "× Close" : "💬 Ask NaviBot"}
      </button>
      {widgetOpen && <div className={showInbox ? "navibot-widget-panel wide" : "navibot-widget-panel"}>
        {isStaff && <div className="navibot-topbar">
          <button className={popupView === "customer" ? "navibot-tab active" : "navibot-tab"} onClick={() => setPopupView("customer")}>Chat</button>
          <button className={popupView === "inbox" ? "navibot-tab active" : "navibot-tab"} onClick={() => setPopupView("inbox")}>Support inbox ({waitingCount})</button>
          <button className="navibot-tab" onClick={handleOpenFullPage}>Open full page</button>
        </div>}
        {showInbox ? renderInbox() : renderChat(handleCloseWidget)}
      </div>}
    </div>);
}
export default NaviBot;
