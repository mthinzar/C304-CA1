import { useState } from "react";
import { botResponses } from "../../naviData";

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

function Panel({ title, children }) {
    return (<div className="navibot-panel">
      <h3>{title}</h3>
      {children}
    </div>);
}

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

function MessageInput({ onSend, placeholder = "Type your message...", className = "navibot-input-row" }) {
    const [userInput, setUserInput] = useState("");
    function handleChange(event) {
        setUserInput(event.target.value);
    }
    function handleSubmit(event) {
        event.preventDefault();
        if (userInput !== "") {
            onSend(userInput);
            setUserInput("");
        }
    }
    return (<form className={className} onSubmit={handleSubmit}>
      <input value={userInput} onChange={handleChange} placeholder={placeholder}/>
      <button type="submit">Send</button>
    </form>);
}
export { ChatMessage, Panel, getReply, MessageInput };
