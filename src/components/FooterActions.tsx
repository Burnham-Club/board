import Link from "next/link";

export function FooterActions() {
  return (
    <div className="hn-footer-links">
      <Link href="/guidelines" className="footer-link-btn">
        Guidelines
      </Link>
    </div>
  );
}
