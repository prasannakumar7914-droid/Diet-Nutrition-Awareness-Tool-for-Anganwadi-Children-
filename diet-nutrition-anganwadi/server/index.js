import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
let foods = [
  { id: "food-ragi", name: "Ragi (Finger Millet) Flour", caloriesPer100g: 328, proteinPer100g: 7.3 },
  { id: "food-moong-dal", name: "Green Moong Dal", caloriesPer100g: 347, proteinPer100g: 24.0 }
];
let children = [];

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", foodCount: foods.length, childCount: children.length });
});

app.get("/api/foods", (_req, res) => {
  res.json(foods);
});

app.post("/api/foods", (req, res) => {
  const item = { id: `food-${Date.now()}`, ...req.body };
  foods.push(item);
  res.status(201).json(item);
});

app.get("/api/children", (_req, res) => {
  res.json(children);
});

app.post("/api/children", (req, res) => {
  const child = { id: `child-${Date.now()}`, ...req.body };
  children.push(child);
  res.status(201).json(child);
});

app.listen(PORT, () => {
  console.log(`Anganwadi nutrition API running on http://localhost:${PORT}`);
});
