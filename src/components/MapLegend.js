function MapLegend() {
  return (
    <div className="map-legend">
      <span>
        <span className="legend-box green"></span> In Stock
      </span>
      <span>
        <span className="legend-box orange"></span> Low Stock
      </span>
      <span>
        <span className="legend-box red"></span> Out of Stock
      </span>
      <span>
        <span className="legend-box empty"></span> Empty shelf
      </span>
    </div>
  );
}

export default MapLegend;