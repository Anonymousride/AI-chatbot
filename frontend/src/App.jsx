import { useState, useRef, useEffect } from "react";
import "./App.css";
import { io } from "socket.io-client";

function App() {
  const [socket, setSocket] = useState(null);
  const [message, setMessage] = useState("");
  const [conversations, setConversations] = useState([]);
  const chatEndRef = useRef(null);

  const handleSendMessage = () => {
    if (message.trim()) {
      setConversations((prev) => [
        ...prev,
        {
          text: message,
          timestamp: new Date().toLocaleTimeString(),
          type: "outgoing",
        },
      ]);
      if (socket) {
        socket.emit("ai-message", message);
      }
      setMessage("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  useEffect(() => {
    const socketInstance = io("http://localhost:3000");
    setSocket(socketInstance);

    socketInstance.on("ai-message-response", (response) => {
      setConversations((prev) => [
        ...prev,
        {
          text: response,
          timestamp: new Date().toLocaleTimeString(),
          type: "incoming",
        },
      ]);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [conversations]);

  return (
    <div className="chat-container">
      <h1 className="chat-title">HelpBuddy!</h1>
      <div className="chat-history">
        {conversations.length === 0 ? (
          <div className="chat-placeholder">Start the conversation!</div>
        ) : (
          conversations.map((conv, index) => (
            <div
              key={index}
              className={`message ${
                conv.type === "outgoing" ? "outgoing" : "incoming"
              }`}
            >
              <span className="message-text">{conv.text}</span>
              <span className="message-time">{conv.timestamp}</span>
            </div>
          ))
        )}
        <div ref={chatEndRef} />
      </div>
      <div className="chat-input">
        <input
          className="input"
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
        />
        <button onClick={handleSendMessage}>Send</button>
      </div>
    </div>
  );
}

export default App;
