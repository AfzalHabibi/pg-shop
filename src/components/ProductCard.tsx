import { Link } from "react-router-dom";

// src/components/ProductCardProps.tsx
interface ProductCardProps {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  price: number;
  sold: number;
  videoResolution: string;
  photoResolution: string;
  distance: string;
}

const ProductCard: React.FC<ProductCardProps> = ({
  id,
  title,
  description,
  imageUrl,
  price,
  sold,
  videoResolution,
  photoResolution,
  distance,
}) => {  
  return (
    <div className="product-card">
      <div className="text-center py-5">
        <Link to={`/product-detail/${id}`} className="text-decoration-none">
          <img src={imageUrl} className="img-fluid" alt={`${title} Image`} />
        </Link>
      </div>
      <div className="product-card-body">
        <div className="d-flex justify-content-between mb-3">
          <div className="product-card-content w-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <Link to={`/product-detail/${id}`} className="text-decoration-none">
                <h2 className="fw-bold fs-40 text-white line-height-1 mb-0">{title}</h2>
              </Link>
              <div className="text-end">
                <Link to={`/product-detail/${id}`} className="text-white fw-semibold">View Details <i className="fas fa-arrow-right fw-16 text-secondary"></i></Link>
              </div>
            </div>
            <div className="fs-16 pro-main-para mb-2 d-flex align-items-center gap-1">
              <div className="text-secondary me-2 pro-main-description">{description}</div>
              <div> {sold} Sold</div>
            </div>
          </div>
        </div>
        <div className="d-flex  justify-content-between pro-card-price">
          <h3 className="text-light fs-36">Rs.{price.toLocaleString()}</h3>
          <div className="specs-section d-flex align-items-center justify-content-center gap-lg-3 gap-2">
            <div className="spec-item">
              <h5 className="mb-1 fs-16">{videoResolution}</h5>
              <p className="text-secondary fs-10">Video Resolution</p>
            </div>
            <div className="divider"></div>
            <div className="spec-item">
              <h5 className="mb-1 fs-18">{photoResolution}</h5>
              <p className="text-secondary fs-10">Photo Resolution</p>
            </div>
            <div className="divider"></div>
            <div className="spec-item">
              <h5 className="mb-1 fs-16">{distance}</h5>
              <p className="text-secondary fs-10">Distance</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;