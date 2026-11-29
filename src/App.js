import { useState } from "react";
import "./App.css";
import { products, companies } from "./data";
import ViewAsSelector from "./components/ViewAsSelector";
import InventoryOverviewPage from "./components/InventoryOverviewPage";
import StorageMapPage from "./components/StorageMapPage";

function App() {
  const [productList, setProductList] = useState(products);
  const [currentUser, setCurrentUser] = useState("admin");
  const [currentPage, setCurrentPage] = useState("overview");

  function handleAddProduct(newProduct) {
    setProductList((prev) => [...prev, newProduct]);
  }

  function handleUserChange(e) {
    setCurrentUser(e.target.value);
  }

  return (
    <div className="App">
      <ViewAsSelector
        currentUser={currentUser}
        companies={companies}
        onUserChange={handleUserChange}
      />

      <div className="page-nav">
        <button
          className={currentPage === "overview" ? "active" : ""}
          onClick={() => setCurrentPage("overview")}
        >
          Inventory Overview
        </button>
        <button
          className={currentPage === "map" ? "active" : ""}
          onClick={() => setCurrentPage("map")}
        >
          Storage Map
        </button>
      </div>

      {currentPage === "overview" ? (
        <InventoryOverviewPage
          products={productList}
          currentUser={currentUser}
          onAddProduct={handleAddProduct}
        />
      ) : (
        <StorageMapPage products={productList} currentUser={currentUser} />
      )}
    </div>
  );
}

export default App;