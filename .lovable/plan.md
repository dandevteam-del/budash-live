

## Bug: All dispensaries show "Closed" even when open

**Root cause**: The `hours_json` stored in the database uses full day names (`monday`, `friday`, `sunday`) but the `isOpen()` function in `OpenClosedBadge.tsx` looks up abbreviated keys (`mon`, `fri`, `sun`). The lookup always returns `undefined`, so every dispensary displays "Closed".

**Database values** (confirmed via query):
```
{ "monday": "9:00 AM - 9:00 PM", "friday": "9:00 AM - 10:00 PM", ... }
```

**Code expects**:
```
{ "mon": "9:00 AM - 9:00 PM", "fri": "9:00 AM - 10:00 PM", ... }
```

---

## Fix

**Single file change**: `src/components/marketplace/OpenClosedBadge.tsx`

Update the `days` array in `isOpen()` to use full day names matching the database format, and add a fallback to also check abbreviated keys for backward compatibility:

```typescript
const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const shortDays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const now = new Date();
const todayHours = hoursJson[days[now.getDay()]] || hoursJson[shortDays[now.getDay()]];
```

This ensures the badge correctly reflects whether each dispensary is currently open based on the stored hours and the user's local time. Dispensaries within operating hours will show a green "Open Now" badge; those outside hours will show a red "Closed" badge.

