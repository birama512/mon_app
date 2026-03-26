type KpiItem = {
  label: string;
  value: string | number;
};

type KPIsProps = {
  items: KpiItem[];
};

function KPIs({ items }: KPIsProps) {
  return (
    <section className="admin-kpi-grid">
      {items.map((item) => (
        <div key={item.label} className="card kpi-card">
          <p className="kpi-label">{item.label}</p>
          <p className="kpi-value">{item.value}</p>
        </div>
      ))}
    </section>
  );
}

export default KPIs;
