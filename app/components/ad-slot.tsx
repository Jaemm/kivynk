type AdSlotProps = {
  slot: string;
  className?: string;
};

export function AdSlot({ slot, className = '' }: AdSlotProps) {
  return <div className={`ad-slot ${className}`} data-ad-slot={slot} role="complementary" aria-label="Advertisement"><span>Advertisement</span></div>;
}
