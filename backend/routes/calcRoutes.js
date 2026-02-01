const express = require("express");
const Calculation = require("../models/Calculation");
const router = express.Router();

router.post("/calculate", async (req, res) => {
  const { num1, num2, operator } = req.body;
  let result;

  switch (operator) {
    case "+":
      result = num1 + num2;
      break;
    case "-":
      result = num1 - num2;
      break;
    case "*":
      result = num1 * num2;
      break;
    case "/":
      result = num2 !== 0 ? num1 / num2 : 0;
      break;
    default:
      return res.status(400).json({ error: "Invalid operator" });
  }

  const calc = new Calculation({ num1, num2, operator, result });
  await calc.save();

  res.json({ result });
});

module.exports = router;
