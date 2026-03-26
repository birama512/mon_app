type ChampsRechercheProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

function ChampsRecherche({
  value,
  onChange,
  placeholder = "Rechercher...",
  className,
}: ChampsRechercheProps) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={className}
      style={{
        padding: "0.5rem",
        border: "1px solid #cbd5e1",
        borderRadius: "8px",
        fontSize: "0.9rem",
        width: "100%",
      }}
    />
  );
}

export default ChampsRecherche;
