"use client";
import { useState, type ReactNode } from "react";

export type FilterChip = { label: string; kws: string[] };
export type FilterItem = { key: string; text: string; node: ReactNode };

// উপরে ট্যাব বার, নিচে বাছাই করা কার্ড
export default function FilterList({ all, chips, items, className }: { all: string; chips: FilterChip[]; items: FilterItem[]; className: string }) {
  const [on, setOn] = useState(-1);
  const shown = on < 0 ? items : items.filter((i) => chips[on].kws.some((k) => i.text.includes(k)));
  return (
    <>
      <div className="chipbar" role="group" aria-label="ফিল্টার">
        {[all, ...chips.map((c) => c.label)].map((label, i) => (
          <button key={label} type="button" aria-pressed={on === i - 1} onClick={() => setOn(i - 1)}>{label}</button>
        ))}
      </div>
      {items.length > 0 && shown.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এই বিভাগে এখনো কিছু নেই।</div>}
      <div className={className}>{shown.map((i) => <div key={i.key} style={{ display: "contents" }}>{i.node}</div>)}</div>
    </>
  );
}
