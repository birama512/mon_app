import React from "react";

interface CarteKPIProps {
  label: string;
  valeur: number | string;
}

/**
 * Composant réutilisable pour afficher une carte KPI
 * Affiche un libellé et une valeur
 */
function CarteKPI({ label, valeur }: CarteKPIProps) {
  return (
    <div className="card kpi-card">
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{valeur}</p>
    </div>
  );
}

export default CarteKPI;
