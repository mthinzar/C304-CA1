// Small reusable parts used by the customer chat, the info panels and the Staff Inbox.
import { useState } from "react";
import { botResponses } from "../../naviData";
// ---------------------------------------------------------------
// ChatMessage: one chat bubble
// L5 props + L6 default value (sender is "bot" if not given)
// sender can be "user" (customer), "bot" (NaviBot) or "staff"
// ---------------------------------------------------------------
function ChatMessage({ message, sender = "bot", staffName }) {
    let bubbleClass = "bot-message";
    if (sender === "user") {
        bubbleClass = "user-message";
    }
    else if (sender === "staff") {
        bubbleClass = "staff-message";
    }
    return (<div className={bubbleClass}>
      {sender === "staff" && <span className="navibot-sender">Staff · {staffName}</span>}
      <p>{message}</p>
    </div>);
}
// ---------------------------------------------------------------
// Panel: a white box with a title. Whatever is put between
// <Panel> and </Panel> shows inside it (L6 props.children)
// ---------------------------------------------------------------
function Panel({ title, children }) {
    return (<div className="navibot-panel">
      <h3>{title}</h3>
      {children}
    </div>);
}
// ---------------------------------------------------------------
// getReply: finds the bot's reply for what the customer typed
// (kept outside JSX, like handleChange in L8)
// ---------------------------------------------------------------
function getReply(question) {
    const lowerInput = question.toLowerCase();
    const matchedResponse = botResponses.filter((item) => lowerInput.includes(item.keyword));
    if (matchedResponse.length > 0) {
        return matchedResponse[0].reply;
    }
    else {
        return "Sorry, I don't understand your question. Try one of the suggested questions below.";
    }
}
// ---------------------------------------------------------------
// MessageInput: the type-and-send box
// L10 controlled input + <form onSubmit> + preventDefault
// L6 the parent's function arrives as the prop onSend
// L6 default props: the same box is used small (in the chat) and big (on the home screen)
// ---------------------------------------------------------------
function MessageInput({ onSend, placeholder = "Type your message...", className = "navibot-input-row" }) {
    const [userInput, setUserInput] = useState("");
    function handleChange(event) {
        setUserInput(event.target.value);
    }
    function handleSubmit(event) {
        event.preventDefault(); // stop the page from reloading
        if (userInput !== "") {
            onSend(userInput);
            setUserInput(""); // clear the box after sending
        }
    }
    return (<form className={className} onSubmit={handleSubmit}>
      <input value={userInput} onChange={handleChange} placeholder={placeholder}/>
      <button type="submit">Send</button>
    </form>);
}
export { ChatMessage, Panel, getReply, MessageInput };
