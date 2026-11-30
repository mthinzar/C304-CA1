// NaviBot main component: keeps all the shared state (chats, staff login, which page is open).
import { useState } from "react";
import { intents, initialTickets } from "../../naviData";
import { ChatMessage, getReply, MessageInput } from "./ChatParts";
import { ChatBox, CornerWidget } from "./ChatBox";
import { StockInformation, WarehouseLocation, VisitPlanner, OpeningHours } from "./InfoPanels";
import { StaffLogin, StaffInbox } from "./Staff";
import "./NaviBot.css";
// ---------------------------------------------------------------
// NaviBot: the main component.
// It keeps ALL the chats (tickets) in state, so the customer's chat
// and the Staff Inbox share the same data (lifting state up).
// ---------------------------------------------------------------
function NaviBot({ stockItems, role, onRequest, onNavigate }) {
    const [selectedOption, setSelectedOption] = useState("");
    const [view, setView] = useState("customer"); // "customer" | "login" | "inbox"
    const [staffUser, setStaffUser] = useState(null); // null = not logged in
    const [tickets, setTickets] = useState(initialTickets);
    const [myTicketId, setMyTicketId] = useState(1); // the customer's current chat
    const [widgetOpen, setWidgetOpen] = useState(false); // is the corner pop-up open?
    const [askName, setAskName] = useState(false); // open the pop-up on the "Talk to staff" form?
    const [pageChatOpen, setPageChatOpen] = useState(false); // is the chat showing on the home page?
    const [pageAskName, setPageAskName] = useState(false); // open the page chat on the "Talk to staff" form?
    // the intent object the customer clicked (empty array if none)
    const selectedIntent = intents.filter((item) => item.id === selectedOption);
    // the customer's current chat
    const myTicket = tickets.filter((t) => t.id === myTicketId)[0];
    // number of chats waiting for staff (shown on the Staff inbox button)
    const waitingCount = tickets.filter((t) => t.status === "Waiting").length;
    function handleOptionClick(id) {
        setSelectedOption(id);
    }
    function handleBack() {
        setSelectedOption("");
    }
    // ---------- Corner pop-up ----------
    function handleOpenWidget() {
        setAskName(false);
        setWidgetOpen(true);
    }
    function handleCloseWidget() {
        setWidgetOpen(false);
        setAskName(false);
    }
    // Big ask box on the home screen: send the question, then show the chat
    // right there on the page (under the greeting), not in the corner
    function handleHomeAsk(text) {
        handleCustomerSend(text);
        setPageAskName(false);
        setPageChatOpen(true);
    }
    // "Prefer a person? Talk to staff" link: show the page chat on the name form
    function handleTalkLink() {
        setPageAskName(true);
        setPageChatOpen(true);
    }
    // "Close" on the page chat: go back to the big ask box (the messages are kept)
    function handleClosePageChat() {
        setPageChatOpen(false);
        setPageAskName(false);
    }
    // ---------- CREATE: add messages to a chat ----------
    // The customer sends a message. NaviBot only replies while status is "Bot".
    function handleCustomerSend(text) {
        const requestReply = myTicket.status === "Bot" && onRequest ? onRequest(text) : "";
        setTickets((prev) => prev.map((t) => {
            if (t.id !== myTicketId) {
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
        // new id = biggest id so far + 1 (L9 .reduce)
        const newId = tickets.reduce((max, t) => (t.id > max ? t.id : max), 0) + 1;
        const newTicket = { id: newId, customerName: "Guest", status: "Bot", urgent: false, messages: [] };
        // keep the old chat only if staff need it (Waiting / Resolved)
        setTickets((prev) => [
            ...prev.filter((t) => !(t.id === myTicketId && t.status === "Bot")),
            newTicket
        ]);
        setMyTicketId(newId);
    }
    // ---------- UPDATE: customer asks for staff ----------
    function handleTalkToStaff(name) {
        setTickets((prev) => prev.map((t) => t.id === myTicketId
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
    function handleDelete(ticketId) {
        if (ticketId === myTicketId) {
            // the customer is still using this chat, so give them a fresh one
            handleNewChat();
        }
        setTickets((prev) => prev.filter((t) => t.id !== ticketId));
    }
    function handleLogin(user) {
        setStaffUser(user);
        setView("inbox");
    }
    function handleLogout() {
        setStaffUser(null);
        setView("customer");
    }
    return (<div className="navibot-container navibot-floating">
      <button className="navibot-widget-button" aria-expanded={widgetOpen} onClick={widgetOpen ? handleCloseWidget : handleOpenWidget}>
        {widgetOpen ? "× Close" : "💬 Ask NaviBot"}
      </button>
      {widgetOpen && <div className="navibot-widget-panel">
        {(role === "Staff" || role === "Admin") && <div className="navibot-topbar">
          <button className="navibot-tab" onClick={() => setView("customer")}>Chat</button>
          <button className="navibot-tab" onClick={() => setView(staffUser ? "inbox" : "login")}>Support inbox ({waitingCount})</button>
          {staffUser && <button className="navibot-tab" onClick={handleLogout}>Support logout</button>}
        </div>}
        {(view === "customer" || (role !== "Staff" && role !== "Admin")) && <>
          <ChatBox ticket={myTicket} onSend={handleCustomerSend} onTalkToStaff={handleTalkToStaff} onNewChat={handleNewChat} onClose={handleCloseWidget} askNameFirst={false}/>
          <div className="navibot-floating-tools">
            {intents.map(item => <button className="navibot-btn-outline" key={item.id} onClick={() => { handleCloseWidget(); onNavigate(item.id); }}>{item.label}</button>)}
          </div>
        </>}
        {(role === "Staff" || role === "Admin") && view === "login" && !staffUser && <StaffLogin onLogin={handleLogin}/>}
        {(role === "Staff" || role === "Admin") && view === "inbox" && staffUser && <StaffInbox tickets={tickets} staffUser={staffUser} onReply={handleStaffReply} onResolve={handleResolve} onDelete={handleDelete} onToggleUrgent={handleToggleUrgent}/>}
      </div>}
    </div>);
}
export default NaviBot;
