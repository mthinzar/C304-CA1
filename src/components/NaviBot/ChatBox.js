// The customer's chat box (used in the "Ask NaviBot" pop-up and on the NaviBot page).
import { useState } from "react";
import { suggestedQuestions } from "../../naviData";
import { ChatMessage, MessageInput } from "./ChatParts";
// ---------------------------------------------------------------
// ChatBox: the customer's chat (messages, suggestions, input box)
// The messages now live in NaviBot (lifted state), so staff can see them too.
// L6 functions passed as props: onSend, onTalkToStaff, onNewChat
// onClose is only given by the corner pop-up.
// If there is an onClose, we show a "Close" button instead of "Hide chat".
// knownName = the logged-in customer's company. If we know it, "Talk to staff"
// sends the chat straight away instead of asking for a name.
// ---------------------------------------------------------------
function ChatBox({ ticket, knownName = "", onSend, onTalkToStaff, onNewChat, onClose, askNameFirst = false }) {
    const [showChat, setShowChat] = useState(true);
    const [showNameForm, setShowNameForm] = useState(askNameFirst); // true when opened from "Talk to staff"
    const [customerName, setCustomerName] = useState("");
    const [nameError, setNameError] = useState("");
    function handleNameChange(event) {
        setCustomerName(event.target.value);
        setNameError("");
    }
    function handleTalkSubmit(event) {
        event.preventDefault();
        if (customerName === "") {
            setNameError("Please enter your name so our staff know who you are.");
        }
        else {
            onTalkToStaff(customerName);
            setShowNameForm(false);
        }
    }
    function handleTalkClick() {
        if (knownName !== "") {
            onTalkToStaff(knownName);
        }
        else {
            setShowNameForm(true);
        }
    }
    function handleNewChat() {
        onNewChat();
        setCustomerName("");
        setShowNameForm(false);
    }
    // Newest message first, using .map() with an index (L4):
    // position 0 gets the LAST message, position 1 the one before it, and so on.
    // With CSS column-reverse, the newest message then sits at the bottom and stays in view.
    const newestFirst = ticket.messages.map((message, index) => ticket.messages[ticket.messages.length - 1 - index]);
    return (<div className="navibot-chat">
      <div className="navibot-chat-header">
        <div>
          <h3>NaviBot Chat</h3>
          <p>
            {ticket.status === "Bot" && "SmartStore Assistant"}
            {ticket.status === "Waiting" && "Waiting for our staff to reply..."}
            {ticket.status === "Resolved" && "This chat was resolved by our staff"}
          </p>
        </div>

        <div className="navibot-chat-actions">
          {ticket.status === "Bot" && (<button onClick={handleTalkClick}>Talk to staff</button>)}
          <button onClick={handleNewChat}>New chat</button>
          {onClose ? (<button onClick={onClose}>Close</button>) : (<button onClick={() => setShowChat(!showChat)}>
              {showChat ? "Hide chat" : "Show chat"}
            </button>)}
        </div>
      </div>

      {showChat && (<div>
          <div className="navibot-conversation">
            {ticket.messages.length === 0 ? (<p className="navibot-empty">Start a conversation with NaviBot!</p>) : (newestFirst.map((message) => (<ChatMessage key={message.id} message={message.text} sender={message.sender} staffName={message.staffName}/>)))}
          </div>

          {showNameForm && ticket.status === "Bot" && (<form className="navibot-name-form" onSubmit={handleTalkSubmit}>
              <label htmlFor="customerName">Your name or company</label>
              <div className="navibot-name-row">
                <input id="customerName" value={customerName} onChange={handleNameChange} placeholder="e.g. Tan Logistics"/>
                <button type="submit" className="navibot-btn">Send to staff</button>
                <button type="button" className="navibot-btn-outline" onClick={() => setShowNameForm(false)}>
                  Cancel
                </button>
              </div>
              {nameError !== "" && <p className="navibot-error">{nameError}</p>}
            </form>)}

          {ticket.status === "Bot" && (<div className="navibot-suggestions">
              <h4>Suggested questions</h4>
              {suggestedQuestions.map((question, index) => (<button key={index} onClick={() => onSend(question)}>
                  {question}
                </button>))}
            </div>)}

          {ticket.status === "Resolved" ? (<p className="navibot-chat-note">This chat is closed. Press "New chat" to ask something else.</p>) : (<MessageInput onSend={onSend}/>)}
        </div>)}
    </div>);
}
export { ChatBox };
