import React, { useMemo, useRef, useState } from "react";
import { ChildProfile, DailyIntakeLog, FoodItem, Gender, MealSlot, SchemeType } from "./types/nutrition";
import { calculateBmi, computeIntakeTotals, generateMealPlan, getDailyTarget, SEED_FOODS } from "./utils/mealPlanner";

const INITIAL_CHILDREN: ChildProfile[] = [
  {
    id: "child-1",
    name: "Aarav Kumar",
    ageYears: 4,
    gender: "Male",
    weightKg: 14.2,
    heightCm: 98,
    enrollmentDate: "2026-06-10",
    scheme: "ICDS",
    growthHistory: [
      { date: "2026-07-01", weightKg: 13.5, heightCm: 95, bmi: 15.0 },
      { date: "2026-12-01", weightKg: 14.2, heightCm: 98, bmi: 14.8 },
    ],
  },
];

const emptyMeals = (): Record<MealSlot, { foodId: string; quantityGram: number }[]> => ({
  breakfast: [],
  lunch: [],
  snack: [],
  dinner: [],
});

type ActiveView = "launch" | "signup" | "workspace";

const DISPLAY_FONT = "'Space Grotesk', 'Inter', system-ui, -apple-system, sans-serif";
const BODY_FONT = "'Inter', system-ui, -apple-system, sans-serif";
const NAVY = "#0F1742";
const PURPLE = "#6D28D9";
const PURPLE_HOVER = "#5B21B6";

export function App() {
  const [view, setView] = useState<ActiveView>("launch");
  const [email, setEmail] = useState("");
  const [subscriberName, setSubscriberName] = useState("");
  const [includeName, setIncludeName] = useState(false);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const signupSectionRef = useRef<HTMLElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const [foods, setFoods] = useState<FoodItem[]>(SEED_FOODS);
  const [children, setChildren] = useState<ChildProfile[]>(INITIAL_CHILDREN);
  const [selectedChildId, setSelectedChildId] = useState<string>(INITIAL_CHILDREN[0].id);
  const [name, setName] = useState("");
  const [ageYears, setAgeYears] = useState(3);
  const [gender, setGender] = useState<Gender>("Female");
  const [weightKg, setWeightKg] = useState(12.5);
  const [heightCm, setHeightCm] = useState(92);
  const [scheme, setScheme] = useState<SchemeType>("ICDS");
  const [logsByChild, setLogsByChild] = useState<Record<string, DailyIntakeLog>>({});
  const [mealSlot, setMealSlot] = useState<MealSlot>("breakfast");
  const [selectedFoodId, setSelectedFoodId] = useState<string>(SEED_FOODS[1].id);
  const [quantityGram, setQuantityGram] = useState<number>(50);
  const [newFoodName, setNewFoodName] = useState("");
  const [newFoodCal, setNewFoodCal] = useState(120);
  const [newFoodProtein, setNewFoodProtein] = useState(4);
  const [newFoodIron, setNewFoodIron] = useState(1.5);
  const [newFoodCalcium, setNewFoodCalcium] = useState(50);

  const selectedChild = useMemo(
    () => children.find((c) => c.id === selectedChildId) ?? children[0],
    [children, selectedChildId]
  );
  const activeLog = logsByChild[selectedChild.id];
  const totals = useMemo(() => computeIntakeTotals(activeLog, foods), [activeLog, foods]);
  const targets = useMemo(() => getDailyTarget(selectedChild.ageYears), [selectedChild.ageYears]);
  const plan = useMemo(() => generateMealPlan(selectedChild, activeLog, foods), [selectedChild, activeLog, foods]);

  function goToSignup() {
    setView("signup");
    setTimeout(() => {
      signupSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      emailInputRef.current?.focus();
    }, 40);
  }

  function handleNotifySubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    const label = includeName && subscriberName.trim() ? `${subscriberName.trim()} (${trimmed})` : trimmed;
    setSubscribedEmail(label);
    setEmail("");
    setSubscriberName("");
  }

  function handleRegisterChild(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const created: ChildProfile = {
      id: `child-${Date.now()}`,
      name: name.trim(),
      ageYears,
      gender,
      weightKg,
      heightCm,
      enrollmentDate: today,
      scheme,
      growthHistory: [{ date: today, weightKg, heightCm, bmi: calculateBmi(weightKg, heightCm) }],
    };
    setChildren((prev) => [...prev, created]);
    setSelectedChildId(created.id);
    setName("");
  }

  function handleAddIntake(e: React.FormEvent) {
    e.preventDefault();
    if (quantityGram <= 0) return;
    const today = new Date().toISOString().slice(0, 10);
    setLogsByChild((prev) => {
      const existing = prev[selectedChild.id] ?? {
        id: `log-${selectedChild.id}`,
        childId: selectedChild.id,
        date: today,
        meals: emptyMeals(),
      };
      return {
        ...prev,
        [selectedChild.id]: {
          ...existing,
          meals: {
            ...existing.meals,
            [mealSlot]: [...existing.meals[mealSlot], { foodId: selectedFoodId, quantityGram }],
          },
        },
      };
    });
  }

  function handleAddFood(e: React.FormEvent) {
    e.preventDefault();
    if (!newFoodName.trim()) return;
    setFoods((prev) => [
      ...prev,
      {
        id: `food-${Date.now()}`,
        name: newFoodName.trim(),
        category: "grain",
        caloriesPer100g: newFoodCal,
        proteinPer100g: newFoodProtein,
        carbsPer100g: 20,
        fatPer100g: 2,
        keyMicronutrients: {
          ironMg: newFoodIron,
          calciumMg: newFoodCalcium,
          vitaminAUg: 0,
          vitaminCMg: 0,
        },
      },
    ]);
    setNewFoodName("");
  }

  const navLinkStyle = (active: boolean): React.CSSProperties => ({
    background: "transparent",
    border: "none",
    padding: "6px 2px",
    cursor: "pointer",
    fontFamily: DISPLAY_FONT,
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: active ? PURPLE : NAVY,
    borderBottom: active ? `2px solid ${PURPLE}` : "2px solid transparent",
  });

  const primaryBtnStyle: React.CSSProperties = {
    backgroundColor: PURPLE,
    color: "#FFFFFF",
    border: "none",
    borderRadius: 8,
    padding: "12px 24px",
    fontFamily: DISPLAY_FONT,
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    cursor: "pointer",
    boxShadow: "0 10px 24px -8px rgba(109, 40, 217, 0.45)",
  };

  const secondaryBtnStyle: React.CSSProperties = {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    color: NAVY,
    border: "1px solid rgba(15, 23, 66, 0.16)",
    borderRadius: 8,
    padding: "12px 20px",
    fontFamily: BODY_FONT,
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#FFFFFF",
        backgroundImage:
          "radial-gradient(circle at 86% 18%, rgba(124, 58, 237, 0.09) 0%, rgba(124, 58, 237, 0) 42%), radial-gradient(circle at 12% 72%, rgba(15, 23, 66, 0.05) 0%, rgba(15, 23, 66, 0) 45%)",
        color: NAVY,
        fontFamily: BODY_FONT,
        position: "relative",
        overflowX: "hidden",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 88,
          right: -110,
          width: 440,
          height: 440,
          borderRadius: "999px",
          border: "1px solid rgba(109, 40, 217, 0.12)",
          background:
            "repeating-radial-gradient(circle at center, rgba(109, 40, 217, 0.04) 0px, rgba(109, 40, 217, 0.04) 1px, transparent 1px, transparent 36px)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1080, margin: "0 auto", padding: "24px 24px 56px" }}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            paddingBottom: 20,
            borderBottom: "1px solid rgba(15, 23, 66, 0.08)",
          }}
        >
          <button
            type="button"
            onClick={() => setView("launch")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "transparent",
              border: "none",
              padding: 0,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: `linear-gradient(135deg, ${NAVY} 0%, ${PURPLE} 100%)`,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontFamily: DISPLAY_FONT,
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              PP
            </span>
            <span>
              <span
                style={{
                  display: "block",
                  fontFamily: DISPLAY_FONT,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: NAVY,
                }}
              >
                Poshan Pulse
              </span>
              <span style={{ display: "block", fontSize: 12, color: "#475569" }}>
                Anganwadi Diet &amp; Nutrition Awareness Tool
              </span>
            </span>
          </button>

          <nav aria-label="Primary navigation" style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <button type="button" onClick={() => setView("launch")} style={navLinkStyle(view === "launch")}>
              Overview
            </button>
            <button type="button" onClick={goToSignup} style={navLinkStyle(view === "signup")}>
              Join the List
            </button>
            <button type="button" onClick={() => setView("workspace")} style={navLinkStyle(view === "workspace")}>
              Nutrition Tool
            </button>
          </nav>
        </header>

        {view !== "workspace" && (
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 32,
              alignItems: "center",
              padding: "44px 0 32px",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-block",
                  fontFamily: DISPLAY_FONT,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: PURPLE,
                  backgroundColor: "rgba(109, 40, 217, 0.08)",
                  padding: "6px 12px",
                  borderRadius: 999,
                  marginBottom: 16,
                }}
              >
                Poshan Pulse · ICDS &amp; MDM Support
              </div>
              <h1
                style={{
                  margin: "0 0 14px",
                  fontFamily: DISPLAY_FONT,
                  fontSize: "clamp(2.5rem, 6vw, 4.25rem)",
                  lineHeight: 1.04,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  color: NAVY,
                }}
              >
                Launching Soon
              </h1>
              <p style={{ margin: "0 0 24px", maxWidth: 540, fontSize: 16, lineHeight: 1.65, color: "#334155" }}>
                A focused nutrition awareness and meal-planning tool for Anganwadi workers and families. Join the list
                for early access, local millet-and-pulse meal guides, and child growth tracking updates.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                <button
                  type="button"
                  onClick={goToSignup}
                  style={primaryBtnStyle}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = PURPLE_HOVER)}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = PURPLE)}
                >
                  Join the List
                </button>
                <button type="button" onClick={() => setView("workspace")} style={secondaryBtnStyle}>
                  Open Nutrition Tool
                </button>
              </div>
            </div>

            <div
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.92)",
                border: "1px solid rgba(15, 23, 66, 0.1)",
                borderRadius: 16,
                padding: 24,
                boxShadow: "0 18px 40px -24px rgba(15, 23, 66, 0.25)",
              }}
            >
              <div
                style={{
                  fontFamily: DISPLAY_FONT,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#64748B",
                  marginBottom: 12,
                }}
              >
                What Is Launching
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 10, color: "#1E293B", fontSize: 14, lineHeight: 1.55 }}>
                <li>
                  <strong style={{ color: NAVY }}>Age-calibrated targets:</strong> Daily energy, protein, iron, and
                  calcium goals for young children.
                </li>
                <li>
                  <strong style={{ color: NAVY }}>Local staple meal plans:</strong> Balanced portions using ragi, moong dal,
                  palak, milk, and seasonal foods.
                </li>
                <li>
                  <strong style={{ color: NAVY }}>Launch alerts:</strong> Early updates as new Anganwadi nutrition modules
                  release.
                </li>
              </ul>
            </div>
          </section>
        )}

        {view !== "workspace" && (
          <section
            ref={signupSectionRef}
            id="join-list"
            style={{
              marginTop: 8,
              marginBottom: 36,
              backgroundColor: "#F8FAFC",
              border: "1px solid rgba(15, 23, 66, 0.1)",
              borderRadius: 16,
              padding: 28,
              maxWidth: 640,
            }}
          >
            <h2
              style={{
                margin: "0 0 6px",
                fontFamily: DISPLAY_FONT,
                fontSize: 20,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: NAVY,
              }}
            >
              Get Launch Updates
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: 14, lineHeight: 1.6, color: "#475569" }}>
              Join with your email address to receive launch notifications and nutrition awareness updates.
            </p>
            <form onSubmit={handleNotifySubmit} style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <input
                  ref={emailInputRef}
                  type="email"
                  required
                  placeholder="you@example.org"
                  aria-label="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    flex: "1 1 240px",
                    padding: "12px 14px",
                    borderRadius: 8,
                    border: "1px solid #CBD5E1",
                    fontSize: 15,
                    fontFamily: BODY_FONT,
                    color: NAVY,
                    backgroundColor: "#FFFFFF",
                  }}
                />
                <button
                  type="submit"
                  style={primaryBtnStyle}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = PURPLE_HOVER)}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = PURPLE)}
                >
                  Join the List
                </button>
              </div>
              {includeName && (
                <input
                  type="text"
                  placeholder="Optional name"
                  aria-label="Optional name"
                  value={subscriberName}
                  onChange={(e) => setSubscriberName(e.target.value)}
                  style={{
                    padding: "10px 14px",
                    borderRadius: 8,
                    border: "1px solid #CBD5E1",
                    fontSize: 14,
                    fontFamily: BODY_FONT,
                    color: NAVY,
                    backgroundColor: "#FFFFFF",
                  }}
                />
              )}
              <div>
                <button
                  type="button"
                  onClick={() => setIncludeName((prev) => !prev)}
                  style={{
                    background: "transparent",
                    border: "none",
                    padding: 0,
                    color: PURPLE,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  {includeName ? "Hide optional name" : "+ Add optional name"}
                </button>
              </div>
            </form>
            {subscribedEmail && (
              <p
                role="status"
                style={{
                  marginTop: 14,
                  marginBottom: 0,
                  padding: "10px 14px",
                  borderRadius: 8,
                  backgroundColor: "#EDE9FE",
                  color: "#4C1D95",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Added {subscribedEmail} to the launch notification list.
              </p>
            )}
          </section>
        )}

        {view === "workspace" && (
          <div style={{ paddingTop: 24 }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                marginBottom: 20,
                padding: 16,
                borderRadius: 12,
                backgroundColor: "#F8FAFC",
                border: "1px solid rgba(15, 23, 66, 0.1)",
              }}
            >
              <div>
                <h1
                  style={{
                    margin: "0 0 4px",
                    fontFamily: DISPLAY_FONT,
                    fontSize: 22,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: NAVY,
                  }}
                >
                  Nutrition Planning Workspace
                </h1>
                <p style={{ margin: 0, fontSize: 14, color: "#475569" }}>
                  Register children, log daily meals, and view targeted meal plans.
                </p>
              </div>
              <label style={{ fontSize: 14, color: NAVY }}>
                <strong>Active Child: </strong>
                <select
                  value={selectedChild.id}
                  onChange={(e) => setSelectedChildId(e.target.value)}
                  style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #CBD5E1", fontFamily: BODY_FONT }}
                >
                  {children.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.ageYears}y, {c.scheme})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, marginBottom: 20 }}>
              <form
                onSubmit={handleRegisterChild}
                style={{ border: "1px solid #E2E8F0", backgroundColor: "#FFFFFF", padding: 18, borderRadius: 12 }}
              >
                <h2 style={{ marginTop: 0, fontFamily: DISPLAY_FONT, fontSize: 16, textTransform: "uppercase", color: NAVY }}>
                  1. Register Child
                </h2>
                <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
                  <label>
                    Name:{" "}
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      style={{ marginLeft: 6, padding: "4px 8px" }}
                    />
                  </label>
                  <label>
                    Age (2-6 yrs):{" "}
                    <input
                      type="number"
                      min={2}
                      max={6}
                      value={ageYears}
                      onChange={(e) => setAgeYears(Number(e.target.value))}
                      style={{ marginLeft: 6, padding: "4px 8px", width: 70 }}
                    />
                  </label>
                  <label>
                    Gender:{" "}
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as Gender)}
                      style={{ marginLeft: 6, padding: "4px 8px" }}
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                    </select>
                  </label>
                  <label>
                    Weight (kg):{" "}
                    <input
                      type="number"
                      step="0.1"
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                      style={{ marginLeft: 6, padding: "4px 8px", width: 80 }}
                    />
                  </label>
                  <label>
                    Height (cm):{" "}
                    <input
                      type="number"
                      step="0.5"
                      value={heightCm}
                      onChange={(e) => setHeightCm(Number(e.target.value))}
                      style={{ marginLeft: 6, padding: "4px 8px", width: 80 }}
                    />
                  </label>
                  <label>
                    Scheme:{" "}
                    <select
                      value={scheme}
                      onChange={(e) => setScheme(e.target.value as SchemeType)}
                      style={{ marginLeft: 6, padding: "4px 8px" }}
                    >
                      <option value="ICDS">ICDS</option>
                      <option value="Mid-Day-Meal">Mid-Day-Meal</option>
                      <option value="State-Specific">State-Specific</option>
                    </select>
                  </label>
                </div>
                <button type="submit" style={{ ...primaryBtnStyle, marginTop: 12, padding: "10px 18px", fontSize: 12 }}>
                  Register Child
                </button>
              </form>

              <form
                onSubmit={handleAddIntake}
                style={{ border: "1px solid #E2E8F0", backgroundColor: "#FFFFFF", padding: 18, borderRadius: 12 }}
              >
                <h2 style={{ marginTop: 0, fontFamily: DISPLAY_FONT, fontSize: 16, textTransform: "uppercase", color: NAVY }}>
                  2. Log Daily Intake
                </h2>
                <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
                  <label>
                    Meal:{" "}
                    <select
                      value={mealSlot}
                      onChange={(e) => setMealSlot(e.target.value as MealSlot)}
                      style={{ marginLeft: 6, padding: "4px 8px" }}
                    >
                      <option value="breakfast">Breakfast</option>
                      <option value="lunch">Lunch</option>
                      <option value="snack">Snack</option>
                      <option value="dinner">Dinner</option>
                    </select>
                  </label>
                  <label>
                    Food:{" "}
                    <select
                      value={selectedFoodId}
                      onChange={(e) => setSelectedFoodId(e.target.value)}
                      style={{ marginLeft: 6, padding: "4px 8px" }}
                    >
                      {foods.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Quantity (g):{" "}
                    <input
                      type="number"
                      min={1}
                      value={quantityGram}
                      onChange={(e) => setQuantityGram(Number(e.target.value))}
                      style={{ marginLeft: 6, padding: "4px 8px", width: 80 }}
                    />
                  </label>
                </div>
                <button type="submit" style={{ ...primaryBtnStyle, marginTop: 12, padding: "10px 18px", fontSize: 12 }}>
                  Add to Intake
                </button>
                <div style={{ marginTop: 12 }}>
                  <strong>Intake vs. Target ({selectedChild.ageYears}y):</strong>
                  <ul>
                    <li>
                      Energy: {totals.calories} / {targets.calories} kcal
                    </li>
                    <li>
                      Protein: {totals.proteinG} / {targets.proteinG} g
                    </li>
                    <li>
                      Iron: {totals.ironMg} / {targets.ironMg} mg
                    </li>
                    <li>
                      Calcium: {totals.calciumMg} / {targets.calciumMg} mg
                    </li>
                  </ul>
                </div>
              </form>
            </section>

            <section
              style={{
                border: "1px solid #E2E8F0",
                backgroundColor: "#FFFFFF",
                padding: 18,
                borderRadius: 12,
                marginBottom: 20,
              }}
            >
              <h2 style={{ marginTop: 0, fontFamily: DISPLAY_FONT, fontSize: 16, textTransform: "uppercase", color: NAVY }}>
                3. Growth &amp; Meal Plan — {selectedChild.name}
              </h2>
              <p>
                BMI: <strong>{calculateBmi(selectedChild.weightKg, selectedChild.heightCm)}</strong> | History:{" "}
                {selectedChild.growthHistory.map((g) => `${g.date}: ${g.weightKg}kg/${g.heightCm}cm`).join(" -> ")}
              </p>
              <p>
                <strong>Rationale:</strong> {plan.rationale}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                {(["breakfast", "lunch", "snack", "dinner"] as MealSlot[]).map((slot) => (
                  <div key={slot} style={{ background: "#F8FAFC", padding: 12, borderRadius: 6 }}>
                    <h3 style={{ textTransform: "capitalize", marginTop: 0 }}>{slot}</h3>
                    <ul>
                      {plan.meals[slot].map((item, idx) => (
                        <li key={`${slot}-${idx}`}>
                          {item.name} ({item.quantityGram}g) — {item.calories} kcal, {item.proteinG}g P
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section style={{ border: "1px solid #E2E8F0", backgroundColor: "#FFFFFF", padding: 18, borderRadius: 12 }}>
              <h2 style={{ marginTop: 0, fontFamily: DISPLAY_FONT, fontSize: 16, textTransform: "uppercase", color: NAVY }}>
                4. Admin — Add Food ({foods.length} items)
              </h2>
              <form onSubmit={handleAddFood} style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <input
                  placeholder="Food name"
                  value={newFoodName}
                  onChange={(e) => setNewFoodName(e.target.value)}
                  required
                  style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #CBD5E1" }}
                />
                <label>
                  kcal/100g:{" "}
                  <input
                    type="number"
                    value={newFoodCal}
                    onChange={(e) => setNewFoodCal(Number(e.target.value))}
                    style={{ padding: "4px 8px", width: 70 }}
                  />
                </label>
                <label>
                  Protein g:{" "}
                  <input
                    type="number"
                    step="0.1"
                    value={newFoodProtein}
                    onChange={(e) => setNewFoodProtein(Number(e.target.value))}
                    style={{ padding: "4px 8px", width: 70 }}
                  />
                </label>
                <label>
                  Iron mg:{" "}
                  <input
                    type="number"
                    step="0.1"
                    value={newFoodIron}
                    onChange={(e) => setNewFoodIron(Number(e.target.value))}
                    style={{ padding: "4px 8px", width: 70 }}
                  />
                </label>
                <label>
                  Calcium mg:{" "}
                  <input
                    type="number"
                    value={newFoodCalcium}
                    onChange={(e) => setNewFoodCalcium(Number(e.target.value))}
                    style={{ padding: "4px 8px", width: 70 }}
                  />
                </label>
                <button type="submit" style={{ ...primaryBtnStyle, padding: "9px 16px", fontSize: 12 }}>
                  Add Food
                </button>
              </form>
            </section>
          </div>
        )}

        <footer
          style={{
            marginTop: 44,
            paddingTop: 18,
            borderTop: "1px solid rgba(15, 23, 66, 0.08)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 12,
            fontSize: 13,
            color: "#64748B",
          }}
        >
          <span>Poshan Pulse · Anganwadi Diet &amp; Nutrition Awareness Tool</span>
          <span>Official social links will be added at launch.</span>
        </footer>
      </div>
    </div>
  );
}

export default App;
