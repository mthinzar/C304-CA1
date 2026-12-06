// Staff side: the Staff Inbox (staff use their SmartStore login, so there is no second login).
import { useState } from "react";
import { ChatMessage, MessageInput } from "./ChatParts";
// ---------------------------------------------------------------
// StaffInbox: staff see waiting / resolved chats, reply, resolve, delete
// L9 .filter() for the two lists, L4 .map() + ternary, L6 function props
// ---------------------------------------------------------------
function StaffInbox({ tickets, staffUser, onReply, onResolve, onDelete, onToggleUrgent }) {
    const [selectedId, setSelectedId] = useState(0); // 0 = no chat open
    const [confirmDelete, setConfirmDelete] = useState(false); // show "Are you sure?" before deleting
    // Staff only see chats where the customer asked for staff.
    // Urgent waiting chats get their own group at the top.
    const waitingChats = tickets.filter((t) => t.status === "Waiting");
    const urgentChats = waitingChats.filter((t) => t.urgent);
    const normalChats = waitingChats.filter((t) => !t.urgent);
    const resolvedChats = tickets.filter((t) => t.status === "Resolved");
    // The chat that is open (empty array if none)
    const selected = tickets.filter((t) => t.id === selectedId);
    // Messages of the open chat, newest first (L4 .map() with an index – see ChatBox.js)
    const openMessages = selected.length > 0 ? selected[0].messages : [];
    const newestFirst = openMessages.map((message, index) => openMessages[openMessages.length - 1 - index]);
    function handleReply(text) {
        onReply(selectedId, text);
    }
    function handleOpenChat(id) {
        setSelectedId(id);
        setConfirmDelete(false); // close the "Are you sure?" box when switching chats
    }
    // DELETE: only runs after staff press "Yes, delete" (L8 boolean state + L4 &&)
    function handleDelete() {
        onDelete(selectedId);
        setSelectedId(0);
        setConfirmDelete(false);
    }
    // One list in the sidebar (used twice: Waiting and Resolved)
    function renderList(title, list) {
        return (<div className="navibot-inbox-group">
        <h4>{title} ({list.length})</h4>
        {list.length === 0 && <p className="navibot-muted">No chats.</p>}
        {list.map((t) => (<button key={t.id} className={t.id === selectedId ? "navibot-inbox-item active" : "navibot-inbox-item"} onClick={() => handleOpenChat(t.id)}>
            <strong>
              {t.customerName}
              {t.urgent && t.status === "Waiting" && <span className="navibot-badge out">Urgent</span>}
            </strong>
            <span>{t.messages[t.messages.length - 1].text}</span>
          </button>))}
      </div>);
    }
    return (<div className="navibot-inbox">
      <div className="navibot-inbox-list">
        {renderList("Urgent", urgentChats)}
        {renderList("Waiting", normalChats)}
        {renderList("Resolved", resolvedChats)}
      </div>

      <div className="navibot-inbox-chat">
        {selected.length === 0 ? (<div className="navibot-inbox-empty">
            <h3>Hi {staffUser.name}!</h3>
            <p>
              {waitingChats.length === 0
                ? "No customers are waiting right now."
                : waitingChats.length + " chat(s) waiting for a reply. Pick one on the left."}
            </p>
            <p>
              {urgentChats.length > 0 && urgentChats.length + " of them marked as urgent – please reply to those first."}
            </p>
          </div>) : (<div>
            <div className="navibot-inbox-head">
              <div>
                <h3>{selected[0].customerName}</h3>
                <span className={selected[0].status === "Waiting" ? "navibot-badge low" : "navibot-badge in"}>
                  {selected[0].status}
                </span>{" "}
                {selected[0].urgent && selected[0].status === "Waiting" && (<span className="navibot-badge out">Urgent</span>)}
              </div>
              <div className="navibot-buttons">
                {selected[0].status === "Waiting" && (<button className={selected[0].urgent ? "navibot-btn-urgent active" : "navibot-btn-urgent"} onClick={() => onToggleUrgent(selectedId)}>
                    {selected[0].urgent ? "Remove urgent" : "Mark as urgent"}
                  </button>)}
                {selected[0].status === "Waiting" && (<button className="navibot-btn" onClick={() => onResolve(selectedId)}>
                    Mark as resolved
                  </button>)}
                <button className="navibot-btn-danger" onClick={() => setConfirmDelete(true)}>
                  Delete chat
                </button>
              </div>
            </div>

            {confirmDelete && (<div className="navibot-confirm-delete">
                <p>Delete this chat? This cannot be undone.</p>
                <div className="navibot-buttons">
                  <button className="navibot-btn-urgent active" onClick={handleDelete}>Yes, delete</button>
                  <button className="navibot-btn-outline" onClick={() => setConfirmDelete(false)}>Cancel</button>
                </div>
              </div>)}

            <div className="navibot-conversation">
              {newestFirst.map((message) => (<ChatMessage key={message.id} message={message.text} sender={message.sender} staffName={message.staffName}/>))}
            </div>

            {selected[0].status === "Waiting" ? (<MessageInput onSend={handleReply}/>) : (<p className="navibot-chat-note">This chat is resolved.</p>)}
          </div>)}
      </div>
    </div>);
}
export { StaffInbox };
