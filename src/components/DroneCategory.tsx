import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "../redux/slices/categorySlice";
import type { RootState, AppDispatch } from "../redux/store";

interface DroneCategoryProps {
  type: string;
  onCategorySelect: (categoryId: number) => void; // Callback for category selection
}

const DroneCategory: React.FC<DroneCategoryProps> = ({ type, onCategorySelect }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { categories, loading, error } = useSelector((state: RootState) => state.categories);

  useEffect(() => {
    if (categories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length]);

  return (
    <div className="drone-navigation-container">
      <div className="drone-navigation">
        {categories
          .filter((category) => category.type === type)
          .map((category, index) => (
            <React.Fragment key={category.id}>
              <div
                className="drone-item"
                onClick={() => onCategorySelect(category.id)} // Call the callback on click
                style={{ cursor: "pointer" }} // Add pointer cursor for better UX
              >
                <div className="drone-icon">
                  <img
                    src={category.image || "/images/drones/drone-01.png"}
                    alt={category.name}
                    width={40}
                    height={40}
                  />
                </div>
                <div className="drone-name">{category.name}</div>
              </div>
              {index < categories.filter((a) => a.type === type).length - 1 && (
                <div className="divider mt-4" />
              )}
            </React.Fragment>
          ))}
          <div className="divider mt-4" />
        <div
          className="drone-item"
          onClick={() => onCategorySelect(0)} // Call onCategorySelect with 0 to clear filter
          style={{ cursor: "pointer" }} // Add pointer cursor for better UX
        >
          <div className="drone-icon">
            <img
              src="/images/drones/drone-01.png"
              alt="All Drones"
              width={40}
              height={40}
            />
          </div>
          <div className="drone-name">All</div>
        </div>
      </div>
    </div>
  );
};

export default DroneCategory;