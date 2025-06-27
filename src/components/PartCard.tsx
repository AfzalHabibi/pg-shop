import React from "react";
import { Link } from "react-router-dom";

interface PartCardProps {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
}

const PartCard: React.FC<PartCardProps> = ({ id, name, price, imageUrl }) => {
  return (
    <div className="col-lg-4 col-md-6 col-12 mb-3 mb-md-0 mt-2">
      <div className="part-image parts-image-other">
        <img src={imageUrl} alt={`${name} Image`} />
      </div>
      <div className="part-content p-3">
        <h3>
          <Link to={`/product-description/part/${id}`}>{name}</Link>
        </h3>
        <div className="d-flex justify-content-between align-items-center">
          <div className="part-price">Rs {price}</div>
          <div className="part-button">
            <Link to={`/product-description/part/${id}`}>
              View Details <i className="fas fa-arrow-right fw-16"></i>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PartCard;