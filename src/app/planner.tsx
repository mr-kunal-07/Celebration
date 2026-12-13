"use client";

import { useState, type FormEvent } from "react";

export default function Planner() {
  const [saved, setSaved] = useState(false);

  function downloadBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const brief = [
      "Celebration House — Party brief",
      "",
      `Occasion: ${data.get("occasion")}`,
      `City: ${data.get("city")}`,
      `Date: ${data.get("date") || "To be decided"}`,
      `Ideas: ${data.get("ideas") || "To be decided"}`,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([brief], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "celebration-house-party-brief.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaved(true);
  }

  return (
    <form className="planner" onSubmit={downloadBrief} onChange={() => setSaved(false)}>
      <label>Occasion<select name="occasion"><option>Birthday</option><option>Baby shower or welcome</option><option>Anniversary or proposal</option><option>Other celebration</option></select></label>
      <label>City<input name="city" autoComplete="address-level2" required placeholder="e.g. Pune" /></label>
      <label>Event date (optional)<input name="date" type="date" /></label>
      <label>Décor ideas (optional)<textarea name="ideas" rows={2} placeholder="Colours, theme or venue" /></label>
      <button className="button" type="submit">Download party brief <span aria-hidden="true">↓</span></button>
      {saved && <p className="form-status" role="status">Your party brief is ready to save.</p>}
    </form>
  );
}
