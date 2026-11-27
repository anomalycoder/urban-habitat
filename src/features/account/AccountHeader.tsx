import { User } from "@/types";
import { SafeImage } from "@/components/ui/SafeImage";
import { Badge } from "@/components/ui/Badge";

interface AccountHeaderProps {
  user: User;
  ordersCount: number;
  wishlistCount: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function AccountHeader({
  user,
  ordersCount,
  wishlistCount,
}: AccountHeaderProps) {
  return (
    <div className="bg-white border border-border p-6 sm:p-8 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="flex items-center gap-4">
        {user.avatarUrl ? (
          <SafeImage
            src={user.avatarUrl}
            fallbackSrc="/product-chair-1.jpg"
            alt={user.fullName}
            containerClassName="w-16 h-16 rounded-full border border-border shrink-0"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-parchment border border-border flex items-center justify-center font-serif text-lg text-charcoal shrink-0">
            {getInitials(user.fullName)}
          </div>
        )}

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-2xl text-charcoal font-normal truncate">
              {user.fullName}
            </h1>
            {user.isVerified && (
              <Badge variant="stone" className="text-[10px]">
                Verified Email
              </Badge>
            )}
          </div>
          <p className="text-xs text-stone-muted mt-0.5 font-body truncate">
            {user.email}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6 text-xs text-stone-muted border-t sm:border-t-0 pt-4 sm:pt-0 border-border shrink-0">
        <div>
          <span className="font-semibold text-charcoal text-base block">
            {ordersCount}
          </span>
          <span className="text-[11px] uppercase tracking-wider">Orders Placed</span>
        </div>
        <div className="h-8 w-px bg-border" />
        <div>
          <span className="font-semibold text-charcoal text-base block">
            {wishlistCount}
          </span>
          <span className="text-[11px] uppercase tracking-wider">Saved Pieces</span>
        </div>
      </div>
    </div>
  );
}
