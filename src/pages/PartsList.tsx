import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearPartsState, fetchParts, fetchPartsByDronId } from "../redux/slices/partSlice";
import PartCard from "../components/PartCard";
import { RootState, AppDispatch } from "../redux/store"; // Import AppDispatch
import DroneCategory from "../components/DroneCategory";
import Faq from "../components/Faq";
import Loader from "../components/ui/Loader";
import { useLocation } from "react-router-dom";

const PartsList: React.FC = () => {
  const dispatch: AppDispatch = useDispatch(); // Explicitly type dispatch
  const location = useLocation();
  const { parts, loading, error } = useSelector((state: RootState) => state.parts);
  const [searchQuery, setSearchQuery] = useState(""); // State for search input value
  const [searchTerm, setSearchTerm] = useState(""); // State for actual search term
  const [isSearching, setIsSearching] = useState(false); // State to show loader during search
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null); // State for selected category ID
  const searchSectionRef = useRef<HTMLDivElement>(null); // Reference to the "Searched Parts" section

  useEffect(() => {
    if (location?.state?.droneId) {
      dispatch(fetchPartsByDronId(location.state.droneId));
    } else {
      dispatch(fetchParts());
    }
  }, [dispatch, location]);

  useEffect(() => {
    if (!isSearching && searchTerm && searchSectionRef.current) {
      searchSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [isSearching, searchTerm]);

  const handleSearch = () => {
    setIsSearching(true);
    setSearchTerm(searchQuery); // Update the search term when the search button is clicked
    setTimeout(() => {
      setIsSearching(false);
    }, 500); // Show loader for 0.5 seconds
  };

  const handleClear = () => {
    setSearchQuery(""); // Clear search input value
    setSearchTerm(""); // Clear the search term
    setSelectedCategoryId(null); // Clear the selected category
  };

  const handleCategorySelect = (categoryId: number) => {
    setSelectedCategoryId(categoryId); // Update the selected category ID
    setSearchTerm(""); // Clear the search term when a category is selected
  };

  const filteredParts = parts.filter((part) => {
    const matchesSearch =
      part.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (part.price - (part.discount || 0) || 0).toString().includes(searchTerm);
    const matchesCategory = selectedCategoryId ? part.category_id === selectedCategoryId : true;
    return matchesSearch && matchesCategory;
  }); // Filter parts based on search term and selected category

  if (loading) return <Loader />;
  if (error) return <div>Error: {error}</div>;

  return (
    <main>
      <div className="container">
        {/* <div className="d-flex justify-content-between align-items-center search-bar gap-3 my-3 mt-5 py-3">
          <div className="search-input">
            <input
              type="text"
              placeholder="Search by name or price"
              style={{
                border: "1px solid #3b3838",
                backgroundColor: "unset !important",
              }}
              value={searchQuery} // Bind input value to searchQuery state
              onChange={(e) => setSearchQuery(e.target.value)} // Update searchQuery on input change
            />
          </div>
          <div className="search-button">
            <button className="btn-custom" onClick={handleSearch}>
              <i className="fa-solid fa-magnifying-glass"></i> Search
            </button>
          </div>
          <div className="search-button">
            <button className="btn-custom" onClick={handleClear}>
              Clear
            </button>
          </div>
        </div> */}
      </div>
      <div className="container my-4">
        <div className="row">
          <div className="col-md-6">
            <div className="h-100 d-flex align-items-stretch">
              <div className="parts-image-1">
                <img
                  src="/images/parts/main-part.png"
                  alt="Drone with purple standoffs"
                />
              </div>
            </div>
          </div>
          <div className="col-md-6 my-3 my-sm-0">
            <div className="row g-3">
              <div className="col-6">
                <div className="parts-image-other">
                  <img
                    src="/images/parts/part-2.png"
                    alt="Red drone motor"
                  />
                </div>
              </div>
              <div className="col-6">
                <div className="parts-image-other">
                  <img
                    src="/images/parts/part-3.png"
                    alt="Red drone motor"
                  />
                </div>
              </div>
              <div className="col-6">
                <div className="parts-image-other">
                  <img
                    src="/images/parts/part-3.png"
                    alt="Red drone motor"
                  />
                </div>
              </div>
              <div className="col-6">
                <div className="parts-image-other">
                  <img
                    src="/images/parts/part-4.png"
                    alt="Red drone motor"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container d-flex justify-content-center align-items-center my-5">
        <DroneCategory type="Part" onCategorySelect={handleCategorySelect} />
      </div>
      {isSearching ? (
        <Loader />
      ) : (
        <div className="container my-5 searched-parts-section" id="parts-section" ref={searchSectionRef}>
          {searchTerm && filteredParts.length > 0 && (
            <h2 className="text-center fw-semibold fs-50 mb-5 text-white">Searched Parts</h2>
          )}
          <div className="parts-cards row">
            {(searchTerm || selectedCategoryId ? filteredParts : parts).length > 0 ? (
              (searchTerm || selectedCategoryId ? filteredParts : parts).map((part) => (
                <PartCard
                  key={part.id}
                  id={part.id}
                  name={part.name}
                  price={part.price - (part.discount || 0) || 0}
                  imageUrl={part.main_image || "/images/home-img-5.png"} // Default image if none provided
                />
              ))
            ) : (
              <p className="text-center text-white fs-5 py-3 my-4">Part not available on this search</p>
            )}
          </div>
        </div>
      )}
      <Faq />
    </main>
  );
};

export default PartsList;