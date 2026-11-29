import { getStockStatus } from "../data";

function ShelfCell({ product, shelfNumber }) {
  let shelfClass = "shelf empty";

  if (product) {
    const status = getStockStatus(product);
    if (status === "In Stock") {
      shelfClass = "shelf green";
    } else if (status === "Low Stock") {
      shelfClass = "shelf orange";
    } else {
      shelfClass = "shelf red";
    }
  }

  return (
    <button
      type="button"
      className={shelfClass}
      title={product ? product.name : "Empty shelf"}
    >
      <span className="shelf-number">S{shelfNumber}</span>
      <span className="shelf-text">{product ? product.quantity : "Empty"}</span>
    </button>
  );
}

export default ShelfCell;