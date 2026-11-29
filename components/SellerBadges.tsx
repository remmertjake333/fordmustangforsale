export default function SellerBadges({ verified, phoneVerified }: { verified?: boolean; phoneVerified?: boolean }) {
  if (!verified && !phoneVerified) return null;
  return (
    <p className="badge-row">
      {verified && <span className="pill">Verified seller</span>}
      {phoneVerified && <span className="pill">Phone verified</span>}
    </p>
  );
}
