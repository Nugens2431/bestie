"use client";
export default function PrintButton() {
  return <button onClick={() => window.print()} className="btn-outline !py-2.5 print:hidden">Print invoice</button>;
}
