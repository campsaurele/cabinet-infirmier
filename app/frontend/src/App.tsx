import { useState } from "react";
import Header from "./layouts/Header/Header";
import Footer from "./layouts/Footer/Footer";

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
    <>
      <main>
        <Header></Header>
        <h1>Cabinet Infirmier</h1>
        <button onClick={getHello}>Tester mon API Symfony</button>
        <p>{message}</p>
      </main>
      <Footer></Footer>
    </>
  );
}

export default App;
