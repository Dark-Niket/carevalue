export function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-[#1f1b16]/8 bg-[#f7f4ee]">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-[#7b7266] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <span className="font-medium text-[#1f1b16]">CareWeave</span> —
          Unpaid-caregiver replacement-cost &amp; benefit-design prototype.
        </p>
        <p>
          Illustrative planning tool only. Not an insurance quote, policy, or
          financial recommendation.
        </p>
      </div>
    </footer>
  );
}
