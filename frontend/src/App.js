// src/App.js
import React, { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:4000");

function App() {
  const [text, setText] = useState("");
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    // load existing incidents from backend
    fetch("http://localhost:4000/api/incidents")
      .then((res) => res.json())
      .then((data) => setIncidents(data))
      .catch((err) => console.error("Failed to load incidents:", err));

    // listen for new incidents in real-time
    socket.on("new-incident", (incident) => {
      setIncidents((prev) => [incident, ...prev]);
      window.alert("🚨 New incident reported!");
    });

    return () => socket.off("new-incident");
  }, []);

  const submitIncident = async () => {
    if (!text.trim()) {
      alert("Please enter a description.");
      return;
    }
    try {
      await fetch("http://localhost:4000/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      setText("");
    } catch (err) {
      console.error(err);
      alert("Failed to send incident.");
    }
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h1>AI-Powered Campus Safety — Demo</h1>

      <div style={{ marginBottom: 12 }}>
        <textarea
          placeholder="Describe the incident..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ width: "100%", height: 100 }}
        />
        <br />
        <button
          onClick={submitIncident}
          style={{ marginTop: 8, padding: "8px 12px", cursor: "pointer" }}
        >
          Report Incident
        </button>
      </div>

      <h2>Reported Incidents</h2>
      <ul>
        {incidents.map((inc, i) => (
          <li key={i} style={{ marginBottom: 8 }}>
            <strong>{inc.text}</strong>
            <div style={{ fontSize: 12, color: "#666" }}>
              {new Date(inc.createdAt).toLocaleString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
