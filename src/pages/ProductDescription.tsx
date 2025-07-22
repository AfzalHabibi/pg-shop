import React, { useEffect, useState } from "react";
import Faq from "../components/Faq";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { addToCart } from "../redux/slices/cartSlice";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Loader from "../components/ui/Loader";
import { QRCodeSVG } from "qrcode.react";

const ProductsDescription: React.FC = () => {
  const [activeTab, setActiveTab] = useState("Description");
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>(""); // State for selected image
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id, type } = useParams<{ id: string; type: string }>();

  const drone = useSelector((state: RootState) =>
    type === "drone"
      ? state.drones.drones.find((d) => d.id === Number(id))
      : null
  );
  const part = useSelector((state: RootState) =>
    type === "part" ? state.parts.parts.find((p) => p.id === Number(id)) : null
  );

  const [quantity, setQuantity] = useState(1);

  // Initialize selected image when drone or part data is loaded
  useEffect(() => {
    if (drone && drone.main_image) {
      setSelectedImage(drone.main_image);
    } else if (part && part.main_image) {
      setSelectedImage(part.main_image);
    }
  }, [drone, part]);

  useEffect(() => {
    if (id && type) {
      if (type === "drone") {
        // @ts-ignore
        dispatch(getDroneById(Number(id)));
      } else {
        // @ts-ignore
        dispatch(getPartById(Number(id)));
      }
    }
  }, [id, type, dispatch]);

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  // Calculate average rating
  const calculateAverageRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0; // Return 0 if no reviews
    const total = reviews.reduce(
      (sum, review) => sum + (review.rating || 0),
      0
    );
    return (total / reviews.length).toFixed(1); // Round to 1 decimal place
  };

  // Use precomputed rating if available, otherwise calculate
  // @ts-ignore
  const averageRating =
    type === "drone"
      ? calculateAverageRating(drone?.reviews)
      : calculateAverageRating(part?.reviews);
  const toggleDescription = () => {
    setShowFullDescription((prev) => !prev);
  };

  const handleQuantityChange = (type: "increment" | "decrement") => {
    setQuantity((prev) =>
      type === "increment" ? prev + 1 : Math.max(1, prev - 1)
    );
  };

  const handleImageClick = (imageUrl: string) => {
    setSelectedImage(imageUrl); // Update main image when thumbnail is clicked
  };
  // default Items in the box
  const inTheBoxItems = [
    {
      name: "VGR Mini 4 Pro",
      quantity: "x 1",
      image: "/images/ProductsDescription/image16.png",
    },
    {
      name: "VGR RC-N2 Remote Controller",
      quantity: "x 1",
      image: "/images/ProductsDescription/image17.png",
    },
    {
      name: "Intelligent Flight Battery",
      quantity: "x 1",
      image: "/images/ProductsDescription/image18.png",
    },
    {
      name: "Spare Propellers (Pair)",
      quantity: "x 1",
      image: "/images/ProductsDescription/image19.png",
    },
    {
      name: "VGR RC-N2 RC Cable (USB-C Connector)",
      quantity: "x 1",
      image: "/images/ProductsDescription/image22.png",
    },
    {
      name: "Type-C to Type-C PD Cable",
      quantity: "x 1",
      image: "/images/ProductsDescription/image24.png",
    },
    {
      name: "Gimbal Protector",
      quantity: "x 1",
      image: "/images/ProductsDescription/image25.png",
    },
    {
      name: "Propeller Holder",
      quantity: "x 1",
      image: "/images/ProductsDescription/image26.png",
    },
  ];
  // default Items in the box
  const handleAddToCart = () => {
    if (type === "drone" && drone) {
      dispatch(
        addToCart({
          id: drone.id,
          productId: drone.id,
          variantId: drone.id, // Assuming drone id can serve as variantId for now
          name: drone.name,
          price: drone.price,
          discount: drone.discount,
          type: "drone",
          quantity: quantity,
          image: drone.main_image || "/images/ProductsDescription/image15.png",
        })
      );
      toast.success(`${drone.name} has been added to the cart!`);
    } else if (type === "part" && part) {
      dispatch(
        addToCart({
          id: part.id,
          productId: part.id,
          variantId: part.id, // Assuming part id can serve as variantId for now
          name: part.name,
          price: part.price,
          discount: part.discount,
          type: "part",
          quantity: quantity,
          image: part.main_image || "/images/ProductsDescription/image15.png",
        })
      );
      toast.success(`${part.name} has been added to the cart!`);
    } else {
      toast.error("Unable to add item to the cart.");
    }
  };
  const buyNow = () => {
    handleAddToCart();
    navigate("/checkout/cart");
  };

  if (!part && !drone) {
    return <Loader />;
  }

  // Collect all images for the slider (main image + additional images)
  const images = [
    part?.main_image ||
      drone?.main_image ||
      "/images/ProductsDescription/image15.png",
    ...(type === "drone" && drone?.images
      ? drone.images.map((img: any) => img.url)
      : type === "part" && part?.images
      ? part.images.map((img: any) => img.url)
      : []),
  ];

  return (
    <div className="container mt-5">
      <div className="product-detail mb-5">
        <div className="product-image-section">
          <div className="main-image-section">
            <img
              src={selectedImage || "/images/ProductsDescription/image15.png"}
              alt={part?.name || drone?.name || "Product"}
              className="main-image"
            />
          </div>
          <div className="thumbnails-container">
            <div className="thumbnails">
              {images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`Thumbnail ${index + 1}`}
                  className={image === selectedImage ? "active" : ""}
                  onClick={() => handleImageClick(image)}
                  style={{ cursor: "pointer" }}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="product-info-section">
          <h1 className="product-title">{part?.name || drone?.name || "-"}</h1>
          <div className="price-section">
            <span className="current-price text-secondary">
              Rs{" "}
              {(
                part?.price - (part?.discount || 0) ||
                drone?.price - (drone?.discount || 0) ||
                0
              ).toLocaleString()}
            </span>
            {(part?.discount > 0 || drone?.discount > 0) && (
              <span className="original-price text-white">
                Rs {(part ? part.price : drone?.price).toLocaleString()}
              </span>
            )}
          </div>
          <div className="rating">
            <p className="text-secondary rating_tag">
              ★ <span>{averageRating}</span>
            </p>
            {/* @ts-ignore */}
            <p>
              {type === "drone"
                ? drone?.reviews?.length
                : part?.reviews?.length}{" "}
              Reviews
            </p>
          </div>
          <p className="fs-16">
            {showFullDescription
              ? part?.description || drone?.description || "-"
              : `${(part?.description || drone?.description || "-").slice(
                  0,
                  250
                )}`}
            {(part?.description?.length > 250 ||
              drone?.description?.length > 250) && (
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  toggleDescription();
                }}
                className="see_more text-secondary fs-16"
              >
                {showFullDescription ? " Show Less" : " See More"}
              </a>
            )}
          </p>
          <hr />
          <div className="product-meta fs-16">
            <div className="product-labels">
              <p>SKU : </p>
              <p>Categories : </p>
              <p>Tags :</p>
            </div>
            <div className="product-values">
              <p>
                <strong>{part?.sku || drone?.sku || "-"}</strong>
              </p>
              <p>
                <strong>
                  {/* @ts-ignore */}
                  {part?.category?.name || drone?.category?.name || "-"}
                </strong>
              </p>
              <p>
                <strong>{part?.tags || drone?.tags || "-"}</strong>
              </p>
            </div>
          </div>
          <hr />
          <div className="quantity-section mb-3 fs-16">
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div>
                <QRCodeSVG
                  value={drone?.qr_code || part?.qr_code || "123456"}
                  size={150}
                  style={{ cursor: "pointer" }}
                  bgColor="transparent"
                  fgColor="gray"
                />
              </div>
              <div>
                <p>
                  <strong>Quantity:</strong>
                </p>
                <div
                  className="quantity-container"
                  style={{ display: "flex", alignItems: "center", gap: "1rem" }}
                >
                  <div
                    className="quantity-selector"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <button
                      className="primary_icon_btn"
                      onClick={() => handleQuantityChange("decrement")}
                      disabled={quantity <= 1}
                    >
                      <i className="fa fa-minus"></i>
                    </button>
                    <span className="quantity-display">
                      <strong>{quantity}</strong>
                    </span>
                    <button
                      className="secondary_icon_btn"
                      onClick={() => handleQuantityChange("increment")}
                    >
                      <i className="fa fa-plus"></i>
                    </button>
                  </div>
                  <p className="total-price">
                    <span className="text-white">
                      Rs{" "}
                      {type === "part"
                        ? (
                            (part?.price - (part?.discount || 0) || 0) *
                            quantity
                          ).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                          })
                        : (
                            (drone?.price - (drone?.discount || 0) || 0) *
                            quantity
                          ).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                          })}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
          <p className="shipping-info fs-16">
            Estimated 3-5 days delivery ( Rs 10 estimated shipping cost )
          </p>
          <hr />
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div className="wishlist-compare">
              <button className="primary_icon_btn">
                <i className="fa fa-heart"></i>
              </button>
              <button className="secondary_icon_btn">
                <i className="fa fa-share-alt"></i>
              </button>
            </div>
            <div className="action-buttons">
              <button className="btn-custom-outline" onClick={handleAddToCart}>
                Add to Cart
              </button>
              <button className="btn-custom" onClick={buyNow}>
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="product-tabs-container mb-5">
        <div className="product-tabs mb-3 fs-16">
          <button
            className={`product-tab ${
              activeTab === "Description" ? "active" : ""
            }`}
            onClick={() => handleTabClick("Description")}
          >
            Description
          </button>
          <button
            className={`product-tab ${
              activeTab === "Specification" ? "active" : ""
            }`}
            onClick={() => handleTabClick("Specification")}
          >
            Specification
          </button>
          <button
            className={`product-tab ${activeTab === "Review" ? "active" : ""}`}
            onClick={() => handleTabClick("Review")}
          >
            Review
          </button>
        </div>

        <div className="product-tab-content fs-16">
          {activeTab === "Description" && (
            <ul className="product-features-list">
              {(type === "drone"
                ? drone?.description_long
                : part?.description_long
              )
                ?.split(".")
                .filter((item) => item.trim() !== "").length > 0 ? (
                (type === "drone"
                  ? drone?.description_long
                  : part?.description_long
                )
                  ?.split(".")
                  .filter((item) => item.trim() !== "")
                  ?.map((item, index) => <li key={index}>{item.trim()}</li>)
              ) : (
                <p>Description is not given</p>
              )}
            </ul>
          )}
          {activeTab === "Specification" && (
            <ul className="product-features-list">
              {(type === "drone" ? drone?.specifications : part?.specifications)
                ?.split(".")
                .filter((item) => item.trim() !== "")
                ?.map((item, index) => <li key={index}>{item.trim()}</li>)
                ?.length > 0 ? (
                (type === "drone"
                  ? drone?.specifications
                  : part?.specifications
                )
                  ?.split(".")
                  .filter((item) => item.trim() !== "")
                  ?.map((item, index) => <li key={index}>{item.trim()}</li>)
              ) : (
                <p>Specification is not given</p>
              )}
            </ul>
          )}
          {activeTab === "Review" && (
            <ul className="product-features-list">
              {/* @ts-ignore */}
              {(type === "drone" ? drone?.reviews : part?.reviews)?.map(
                (item, index) => (
                  // @ts-ignore
                  <li key={index}>{item?.comment}</li>
                )
              )?.length > 0 ? (
                // @ts-ignore
                (type === "drone" ? drone?.reviews : part?.reviews)?.map(
                  (item, index) => <li key={index}>{item?.comment}</li>
                )
              ) : (
                <p>Reviews are not given</p>
              )}
            </ul>
          )}
        </div>
      </div>

      <div className="in-the-box-section mb-5">
        <h2 className="text-center text-white mb-5">In the Box</h2>
        <div className="in-the-box-grid">
          {(type === "drone" ? drone?.items_in_the_box : part?.items_in_the_box)
            ?.length > 0
            ? (type === "drone"
                ? drone?.items_in_the_box
                : part?.items_in_the_box
              )?.map((item, index) => (
                <div key={index} className="box-item">
                  <div className="image-box">
                    {/* @ts-ignore */}
                    <img
                      src={
                        item?.image
                          ? item?.image
                          : "/images/ProductsDescription/image16.png"
                      }
                      alt={item?.name}
                    />
                  </div>
                  <div className="box-item-info" style={{ width: "100%" }}>
                    {/* @ts-ignore */}
                    <p className="text-start fs-16 text-light">{item?.name}</p>
                    {/* @ts-ignore */}
                    <p className="text-start fs-16">
                      {item?.quantity ? "x " + item?.quantity : "-"}
                    </p>
                  </div>
                </div>
              ))
            : inTheBoxItems?.map((item, index) => (
                <div key={index} className="box-item">
                  <div className="image-box">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="box-item-info">
                    <p className="text-start fs-16">{item.name}</p>
                    <p className="text-start fs-16">{item.quantity}</p>
                  </div>
                </div>
              ))}
        </div>
      </div>

      <Faq />
    </div>
  );
};

export default ProductsDescription;
