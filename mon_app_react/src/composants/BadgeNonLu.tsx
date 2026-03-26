type BadgeNonLuProps = {
  count: number;
  maxValue?: number;
};

function BadgeNonLu({ count, maxValue = 99 }: BadgeNonLuProps) {
  if (!count || count <= 0) return null;

  return (
    <span
      style={{
        minWidth: "20px",
        height: "20px",
        padding: "0 6px",
        borderRadius: "999px",
        backgroundColor: "#16a34a",
        color: "white",
        fontSize: "0.72rem",
        fontWeight: 700,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {count > maxValue ? `${maxValue}+` : count}
    </span>
  );
}

export default BadgeNonLu;
