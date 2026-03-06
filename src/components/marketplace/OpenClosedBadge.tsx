import { Badge } from "@/components/ui/badge";

interface OpenClosedBadgeProps {
  hoursJson?: Record<string, string> | null;
}

function isOpen(hoursJson?: Record<string, string> | null): boolean {
  if (!hoursJson) return false;
  const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const shortDays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const now = new Date();
  const todayHours = hoursJson[days[now.getDay()]] || hoursJson[shortDays[now.getDay()]];
  if (!todayHours) return false;

  const match = todayHours.match(
    /(\d{1,2}):(\d{2})\s*(AM|PM)\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i
  );
  if (!match) return false;

  const toMinutes = (h: number, m: number, p: string) => {
    let hours = h;
    if (p.toUpperCase() === "PM" && h !== 12) hours += 12;
    if (p.toUpperCase() === "AM" && h === 12) hours = 0;
    return hours * 60 + m;
  };

  const open = toMinutes(+match[1], +match[2], match[3]);
  const close = toMinutes(+match[4], +match[5], match[6]);
  const current = now.getHours() * 60 + now.getMinutes();

  return current >= open && current <= close;
}

const OpenClosedBadge = ({ hoursJson }: OpenClosedBadgeProps) => {
  const open = isOpen(hoursJson);

  return (
    <Badge
      variant={open ? "default" : "secondary"}
      className={`text-[10px] ${
        open
          ? "bg-green-600/20 text-green-400 border-green-600/30"
          : "bg-destructive/20 text-destructive border-destructive/30"
      }`}
    >
      {open ? "Open Now" : "Closed"}
    </Badge>
  );
};

export default OpenClosedBadge;
