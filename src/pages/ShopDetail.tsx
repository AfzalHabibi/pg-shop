import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Container } from "react-bootstrap";

const ShopDetail: React.FC = () => {
  const [mainImage, setMainImage] = useState("/images/shop-img-01.jpg");
  const [showPopup, setShowPopup] = useState(false);
  const [popupImage, setPopupImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const handleStarClick = (value: number) => setRating(value);
  const handleStarMouseOver = (value: number) => setHoverRating(value);
  const handleStarMouseOut = () => setHoverRating(0);
  const thumbnails = [
    "/images/shop-img-01-gallery-01.jpg",
    "/images/shop-img-01-gallery-02.jpg",
    "/images/shop-img-01-gallery-03.jpg",
  ];

  const handlePopup = (src: string) => {
    setPopupImage(src);
    setShowPopup(true);
  };

  const closePopup = () => setShowPopup(false);

  const increaseQty = () => setQuantity((prev) => prev + 1);

  const decreaseQty = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  return (
    <>
      {/* Breadcrumb Area */}
      <section className="breadcrum-area py-3">
        <Container>
          <div className="main-area">
            <Link to="/">Home</Link>
            <span> / </span>
            <Link to="/shop">Shop</Link>
            <span> / Yunnan Black</span>
          </div>
        </Container>
      </section>
      {/* product-detail */}
      <section className="product-detail py-5">
        <div className="container">
          <div className="row g-4">
            {/* Left Column */}
            <div className="col-12 col-lg-6 mb-4 mb-lg-0">
              <div className="row">
                <div className="col-3 col-md-3 mb-3 mb-md-0">
                  {thumbnails.map((src, idx) => (
                    <div
                      key={idx}
                      className="thumbnail-img"
                      onClick={() => handlePopup(src)}
                    >
                      <img src={src} alt={`thumb${idx + 1}`} />
                    </div>
                  ))}
                </div>
                <div className="col-9 col-md-9">
                  <div className="product-img-box">
                    <img
                      src={mainImage}
                      id="main-product-img"
                      alt="Main Product"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="col-12 col-lg-6">
              <h2 style={{ fontSize: "52px" }}>Yunnan Black</h2>
              <h4 style={{ fontSize: "25px" }}>$25</h4>
              <div
                className="d-flex justify-content-start"
                style={{ gap: "10px" }}
              >
                <div className="tea-stars text-warning">
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star"></i>
                </div>
                (1 customer review)
              </div>
              <p className="mt-3" style={{ fontSize: "17px" }}>
                Duis aute irure dolor in repreh enderit in voluptate velit esse
                cillum dolore eu fugiat nulla pariatur. Ornare massa eget
                egestas purus viverra. Amet porttitor eget dolor morbi non lorem
                ipsum.
              </p>

              <div className="add-to-cart d-flex align-items-start my-3">
                <div
                  className="add-to-cart-btn input-group quantity-arrows"
                  style={{ maxWidth: "110px" }}
                >
                  <button
                    className="btn-count"
                    type="button"
                    onClick={decreaseQty}
                  >
                    <i className="bi bi-chevron-left"></i>
                  </button>
                  <input
                    type="number"
                    id="qtyInput"
                    className="form-control text-center border-0"
                    value={quantity}
                    min={1}
                    readOnly
                  />
                  <button
                    className="btn-count"
                    type="button"
                    onClick={increaseQty}
                  >
                    <i className="bi bi-chevron-right"></i>
                  </button>
                </div>
                <button className="btn">Add to Cart</button>
              </div>
              <div>
                <a href="#" className="add-to-wishlist">
                  <i className="bi bi-heart"></i> Add to wishlist
                </a>
              </div>

              <ul className="list-unstyled mt-3 product-meta">
                <li>
                  <span className="meta-label">SKU:</span> 01
                </li>
                <li>
                  <span className="meta-label">Category:</span> Tea
                </li>
                <li>
                  <span className="meta-label">Tags:</span>{" "}
                  <a href="">Earthy</a>-<a href="">Tea</a>
                </li>
              </ul>
            </div>
          </div>

          {/* Tabs */}
          <div className="row mt-5">
            <div className="col-12 col-md-6 offset-md-6">
              <ul
                className="nav nav-tabs tabs-head"
                id="productTab"
                role="tablist"
              >
                <li className="nav-item">
                  <button
                    className="nav-link active"
                    data-bs-toggle="tab"
                    data-bs-target="#desc"
                  >
                    Description
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className="nav-link"
                    data-bs-toggle="tab"
                    data-bs-target="#add-info"
                  >
                    Additional Info
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className="nav-link"
                    data-bs-toggle="tab"
                    data-bs-target="#reviews"
                  >
                    Reviews (1)
                  </button>
                </li>
              </ul>

              <div className="tab-content pt-3">
                <div className="tab-pane fade show active" id="desc">
                  <p>
                    Lorem ipsum dolor sit amet, consec tetur adipis cing elit,
                    sed do eiusmod tempor incididunt ut labore et dolore magna
                    aliqua. Ut enim ad minim veniam, quis nostrud exercitation
                    ullamco laboris nisi ut aliquip ex ea commodo conse quat
                    iruire dolor sum est.
                  </p>
                </div>
                <div className="tab-pane fade" id="add-info">
                  <div className="row">
                    <div className="col-6 fw-bold">Weight</div>
                    <div className="col-6">0.5kg</div>
                    <div className="col-6 fw-bold">Dimensions</div>
                    <div className="col-6">3 x 4 x 5 cm</div>
                  </div>
                </div>
                <div className="tab-pane fade" id="reviews">
                  {/* Existing Review */}
                  <div className="mb-4">
                    <h5>I review for Yunnan Black</h5>
                    <div className="d-flex align-items-start mt-3">
                      <img
                        src="https://i.pravatar.cc/50"
                        className="rounded-circle me-3"
                        alt="Reviewer"
                        width="50"
                        height="50"
                      />
                      <div>
                        <div className="d-flex align-items-center mb-1">
                          <div className="tea-stars text-warning me-2">
                            <i className="bi bi-star-fill"></i>
                            <i className="bi bi-star-fill"></i>
                            <i className="bi bi-star-fill"></i>
                            <i className="bi bi-star-fill"></i>
                            <i className="bi bi-star"></i>
                          </div>
                          <small style={{ color: "#9faf92" }}>
                            August 31, 2023
                          </small>
                        </div>
                        <strong>Diane Rubio</strong>
                        <p
                          className="mb-0 mt-2 text-muted"
                          style={{ maxWidth: "500px" }}
                        >
                          Lorem ipsum dolor sit amet, consectetuer adipiscing
                          elit, sed do eius mod tempor incididunt.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Add Review Form */}
                  <div className="mt-5">
                    <h4>Add a review</h4>
                    <form>
                      <label className="form-label mt-3">
                        Your Rating <span className="text-danger">*</span>
                      </label>
                      <div
                        className="rating text-warning mb-3"
                        style={{ fontSize: "20px" }}
                      >
                        {[1, 2, 3, 4, 5].map((val) => (
                          <i
                            key={val}
                            className={`bi ${
                              val <= (hoverRating || rating)
                                ? "bi-star-fill"
                                : "bi-star"
                            }`}
                            onClick={() => handleStarClick(val)}
                            onMouseOver={() => handleStarMouseOver(val)}
                            onMouseOut={handleStarMouseOut}
                            style={{ cursor: "pointer" }}
                          ></i>
                        ))}
                      </div>

                      <input
                        type="hidden"
                        id="ratingValue"
                        name="rating"
                        value="0"
                      />

                      <div className="mb-3">
                        <textarea
                          className="form-control"
                          placeholder="Your Review *"
                          rows={4}
                        ></textarea>
                      </div>

                      <button type="submit" className="review-btn">
                        Submit
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Popup Image Modal */}
      {showPopup && (
        <div
          className="popup-img"
          style={{ display: "flex" }}
          onClick={(e) => {
            if ((e.target as HTMLElement).tagName !== "IMG") {
              closePopup();
            }
          }}
        >
          <span className="close-btn" onClick={closePopup}>
            &times;
          </span>
          <img src={popupImage} alt="Popup View" />
        </div>
      )}

      {/* Related Products */}
      <section className="tea-collection-section">
        <div className="container">
          <h1 className="section-heading">Related Products</h1>
          <div className="row tea-cards">
            {[
              "shop-img-01.jpg",
              "shop-img-03.jpg",
              "h1-product-01.jpg",
              "shop-img-09.jpg",
            ].map((img, i) => (
              <div key={i} className="col-md-3 col-sm-6 tea-card">
                <div className="tea-card-inner">
                  <img
                    src={`../images/${img}`}
                    alt="Black Tea"
                    className="tea-img"
                  />
                  <div className="hover-icons">
                    <i className="bi bi-eye"></i>
                    <i className="bi bi-heart"></i>
                    <i className="bi bi-cart3"></i>
                  </div>
                </div>
                <div className="tea-info">
                  <span className="tea-title">Nilgiri</span>
                  <span className="tea-price">$45</span>
                </div>
                <div className="tea-stars">
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star"></i>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default ShopDetail;
