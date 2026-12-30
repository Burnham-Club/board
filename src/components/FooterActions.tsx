"use client";

import { useState } from "react";

export function FooterActions() {
  const [showGuidelines, setShowGuidelines] = useState(false);

  return (
    <>
      <div className="hn-footer-links">
        <button
          type="button"
          className="footer-link-btn"
          onClick={() => setShowGuidelines((v) => !v)}
        >
          Guidelines
        </button>
      </div>

      {showGuidelines && (
        <div className="guidelines-box">
          <p style={{ margin: "0 0 6px" }}>
            Two rules: don&apos;t post low-effort promotion, and don&apos;t say
            anything in comments you wouldn&apos;t say face to face.
          </p>
          <p style={{ margin: 0 }}>
            Post concrete builds, roles, challenges, capabilities, or questions.
            Keep invite codes within the group.
          </p>
        </div>
      )}
    </>
  );
}
