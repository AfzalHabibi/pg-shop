import React from "react";
import bannerImage from "../../public/images/p1-img1.jpg"; // adjust path based on your project
import { main } from "framer-motion/client";

const AboutUs: React.FC = () => {
  const products = [
    "/images/shop-img-01.jpg",
    "/images/shop-img-03.jpg",
    "/images/h1-product-01.jpg",
    "/images/shop-img-09.jpg",
  ];
  const images = [
    "h4-insta-img1.jpg",
    "h4-insta-img2.jpg",
    "h4-insta-img3-300x300.jpg",
    "h4-insta-img4.jpg",
    "h4-insta-img5.jpg",
    "h4-insta-img6.jpg",
    "h4-insta-img7.jpg",
    "h4-insta-img8.jpg",
    "h4-insta-img9.jpg",
    "h4-insta-img10.jpg",
  ];
  return (
    <main>
      {/* Banner */}
      <div className="banner-section position-relative">
        <img
          src={bannerImage}
          alt="Banner"
          className="w-100 banner-img"
          style={{ maxHeight: "100%", objectFit: "cover" }}
        />
        <div className="mainSection position-absolute top-50 start-50 translate-middle text-white">
          <h1>ABOUT US</h1>
        </div>
      </div>
      {/* Line Section */}
      <section className="line-section py-5">
        <div className="container">
          <div className="line-section-content d-flex flex-wrap justify-content-center align-items-center gap-3 text-center">
            <img src="/images/h1-img4.jpg" alt="img1" className="line-img" />
            <span className="line-text">PEONY SPICES</span>

            <img src="/images/h1-img6.jpg" alt="img2" className="line-img" />
            <span className="line-text">ARE MADE FROM 100% PURE</span>

            <img src="/images/h1-img3.jpg" alt="img3" className="line-img" />
            <span className="line-text">
              ORGANIC INGREDIENS FROM CHINE, CHILE, ARABICA
            </span>

            <img src="/images/h1-img5.jpg" alt="img4" className="line-img" />
            <span className="line-text">PEONY SPICES</span>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="abt-section">
        <div className="container-fluid">
          <div className="row">
            <div className="abt-section-img col-md-6">
              <img height={600} src="/images/h3-img4.jpg" alt="Peony Teas" />
            </div>
            <div className="abt-section-info col-md-6 text-center">
              <p className="abt-section-info-start">since 1982</p>
              <h2 className="abt-section-info-title">PEONY TEAS</h2>
              <div className="mt-3 mb-3">
                <img
                  src="https://peony.qodeinteractive.com/wp-content/uploads/2023/11/peony-icon01.png"
                  alt="Peony Icon"
                />
              </div>
              <p className="abt-section-info-descrip">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
                enim ad minim veniam, quis nostrud exercitation ullamco.
              </p>
              <a href="#" className="abt-section-btn">
                <span>Read more</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      {/* Tea Collection Section */}
      <section className="tea-collection-section">
        <div className="container">
          <h1 className="tea-collection-heading">NEW TEA COLLECTION</h1>
          <p className="tea-collection-subtext">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua
          </p>
          <div className="row">
            {products.map((img, idx) => (
              <div className="col-md-3 col-sm-6" key={`tea-${idx}`}>
                <div className="tea-card-box">
                  <div className="tea-card-inner">
                    <img src={img} alt="Tea" className="tea-img" />
                    <div className="tea-hover-icons">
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
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Tea Newsletter Section */}
      <section className="tea-newsletter-section">
        <div className="tea-newsletter-bg">
          <div className="tea-newsletter-overlay">
            <div className="container tea-newsletter-content">
              <h2 className="tea-newsletter-heading">
                SIGN UP FOR SPECIAL <br />
                PROMOTIONS & UPDATES
              </h2>
              <form className="tea-newsletter-form">
                <input
                  type="email"
                  placeholder="Email address..."
                  className="tea-newsletter-input"
                />
                <button type="submit" className="tea-newsletter-button">
                  Sign up
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
      {/* Flower Collection Section */}
      <section className="flower-collection-section my-5">
        <div className="container">
          <h1 className="flower-collection-title">SPECIAL COLLECTION</h1>
          <p className="flower-collection-subtitle">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua
          </p>
          <div className="row flower-collection-cards">
            {[
              { src: "/images/h3-icon-01-1 (1).jpg", title: "Thyme" },
              { src: "/images/h3-icon-02.jpg", title: "St John's-Wort" },
              { src: "/images/h3-icon-03.jpg", title: "Jasmine" },
              { src: "/images/h3-icon-04.jpg", title: "Jasmine" },
            ].map((item, index) => (
              <div
                className="col-md-3 col-sm-6 flower-collection-card"
                key={index}
              >
                <img src={item.src} alt={item.title} />
                <h4>{item.title}</h4>
                <p>Lorem ipsum dolor sit amet labore et dolore magna</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Picture Section */}
      <section className="pictures-section">
        <div className="container">
          <div className="picture-cards">
            {images.map((img, idx) => (
              <div className="picture-card" key={idx}>
                <img src={`/images/${img}`} alt={`pic-${idx + 1}`} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutUs;
