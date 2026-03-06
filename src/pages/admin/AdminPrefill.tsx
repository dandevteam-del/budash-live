import PublicPrefillPanel from "@/components/admin/PublicPrefillPanel";

const AdminPrefill = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
        Menu Prefill
      </h1>
      <p className="text-muted-foreground text-sm mb-8">
        Import public-source menu data for dispensaries — products require merchant approval before publishing
      </p>
      <PublicPrefillPanel />
    </div>
  );
};

export default AdminPrefill;
