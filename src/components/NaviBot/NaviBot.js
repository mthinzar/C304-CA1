import { useState } from "react";
import { intents, initialTickets } from "../../naviData";
import { getReply } from "./ChatParts";
import { ChatBox } from "./ChatBox";
import { StaffInbox } from "./Staff";
import "./NaviBot.css";

function NaviBot({ role, company, fullPage, onRequest, onNavigate, onOpenPage }) {
    const [popupView, setPopupView] = useState("customer");
    const [pageView, setPageView] = useState("inbox");
    const [tickets, setTickets] = useState(initialTickets);

    const [myTicketIds, setMyTicketIds] = useState({ Guest: 1 });
    const [widgetOpen, setWidgetOpen] = useState(false);

    const isStaff = role === "Staff" || role === "Admin";

    const owner = role === "Customer" ? company : role;

    const staffUser = { name: role };

    const savedId = myTicketIds[owner];
    const found = tickets.filter((t) => t.id === savedId);
    const myTicketId = found.length > 0 ? savedId : 0;
    const myTicket = found.length > 0
        ? found[0]
        : { id: 0, customerName: owner, status: "Bot", urgent: false, messages: [] };

    const waitingCount = tickets.filter((t) => t.status === "Waiting").length;

    function getNewId() {
        return tickets.reduce((max, t) => (t.id > max ? t.id : max), 0) + 1;
    }

    function getOrCreateMyTicket() {
        if (myTicketId !== 0) {
            return myTicketId;
        }
        const newId = getNewId();
        setTickets((prev) => [...prev, { id: newId, customerName: owner, status: "Bot", urgent: false, messages: [] }]);
        setMyTicketIds((prev) => ({ ...prev, [owner]: newId }));
        return newId;
    }

    function handleOpenWidget() {
        setWidgetOpen(true);
    }
    function handleCloseWidget() {
        setWidgetOpen(false);
    }

    function handleOpenFullPage() {
        setWidgetOpen(false);
        onOpenPage();
    }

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

                return { ...t, messages: [...t.messages, userMessage] };
            }
        }));
    }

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

    function handleNewChat() {
        const newId = getNewId();
        const newTicket = { id: newId, customerName: owner, status: "Bot", urgent: false, messages: [] };

        setTickets((prev) => [
            ...prev.filter((t) => !(t.id === myTicketId && t.status === "Bot")),
            newTicket
        ]);
        setMyTicketIds((prev) => ({ ...prev, [owner]: newId }));
    }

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

    function handleResolve(ticketId) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: "Resolved", urgent: false } : t)));
    }

    function handleToggleUrgent(ticketId) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, urgent: !t.urgent } : t)));
    }

    function handleDelete(ticketId) {
        setTickets((prev) => prev.filter((t) => t.id !== ticketId));
    }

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
