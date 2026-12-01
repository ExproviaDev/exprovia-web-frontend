"use client"

import { useState } from "react"

export function ApprovalButton() {
  const [approved, setApproved] = useState(false)
  return (
    <button
      className="btn pri sm"
      type="button"
      aria-pressed={approved}
      onClick={() => setApproved(!approved)}
    >
      {approved ? "Approved" : "Approve"}
    </button>
  )
}
