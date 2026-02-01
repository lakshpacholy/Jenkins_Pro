import { useState } from "react";

function App() {
  const [num1, setNum1] = useState("");
  const [num2, setNum2] = useState("");
  const [operator, setOperator] = useState("+");
  const [result, setResult] = useState(null);

  const calculate = async () => {
    const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
    const res = await fetch(`${API_URL}/api/calculate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        num1: Number(num1),
        num2: Number(num2),
        operator
      })
    });
    const data = await res.json();
    setResult(data.result);
  };

  return (
    <div style={{ padding: "40px" }}>
      <h2>MERN Calculator</h2>

      <input value={num1} onChange={e => setNum1(e.target.value)} />
      <select onChange={e => setOperator(e.target.value)}>
        <option>+</option>
        <option>-</option>
        <option>*</option>
        <option>/</option>
      </select>
      <input value={num2} onChange={e => setNum2(e.target.value)} />

      <button onClick={calculate}>Calculate</button>

      {result !== null && <h3>Result: {result}</h3>}
    </div>
  );
}

export default App;
