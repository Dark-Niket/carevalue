export function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-[#E6E0EE] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-[#5B526B] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <strong className="text-[#1E1633]">CareWeave</strong> — Unpaid-caregiver
          replacement-cost &amp; benefit-design demonstration prototype.
        </p>
        <p>
          Illustrative planning tool only. Not an insurance quote, policy, or
          financial recommendation.
        </p>
      </div>
    </footer>
  );
}
