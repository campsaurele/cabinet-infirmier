import "./App.css";
import { useState } from "react";

interface HelloResponse {
  message: string;
}

function App() {
  async function getHello() {
    const response = await fetch("/api/hello");

    if (!response.ok) {
      throw new Error("Erreur lors de la requête");
    }

    const data: HelloResponse = await response.json();

    setMessage(data.message);
  }

  const [message, setMessage] = useState<string>("");

  return (
    <div>
      <h1>Cabinet Infirmier</h1>
      <button onClick={getHello}>Tester mon API Symfony</button>
      <p>{message}</p>
    </div>
  );
}

export default App;
