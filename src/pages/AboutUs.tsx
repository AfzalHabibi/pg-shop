import React, { useEffect, useRef } from "react";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import bannerImage from "../../public/images/p1-img1.jpg"; // adjust path based on your project

const AboutUs: React.FC = () => {

    // For page title
    useEffect(() => {
      document.title = "About Us | Parisian Gypsy";
    }, []);
  // Generic refs for all animated sections
  const refs = {
    mainSection: useRef(null),
    line: useRef(null),
    about: useRef(null),
    tea: useRef(null),
    flower: useRef(null),
    pictures: useRef(null),
  };
  const visible = useScrollAnimation(refs);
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
          style={{
        maxHeight: "80vh",
        minHeight: "600px",
        objectFit: "cover",
        objectPosition: "top",
          }}
        />
        <div
          ref={refs.mainSection}
          className={`mainSection position-absolute top-50 start-50 translate-middle pure-white-text ${visible.mainSection ? "animate-fade-from-bottom" : "hidden-section"}`}
        >
          <h1 className="pure-white-text">Our Story</h1>
        </div>
      </div>
      {/* Line Section */}
      <section
        ref={refs.line}
        className={`line-section py-5 ${visible.line ? "animate-fade-in" : "hidden-section"}`}
      >
        <div className="custom-container">
          <div className="line-section-content d-flex flex-wrap justify-content-center align-items-center gap-3 text-center">
            <img src="/images/h1-img4.jpg" alt="img1" className="line-img" />
            <span className="line-text">Parisian Gypsy Goods</span>

            <img src="/images/h1-img6.jpg" alt="img2" className="line-img" />
            <span className="line-text">Made with Care</span>

            <img src="/images/h1-img3.jpg" alt="img3" className="line-img" />
            <span className="line-text">Organic and responsibly sourced materials</span>

            <img src="/images/h1-img5.jpg" alt="img4" className="line-img" />
            <span className="line-text">Smudge, Apparel, Jewelry & More</span>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section
        ref={refs.about}
        className={`abt-section ${visible.about ? "animate-fade-from-bottom" : "hidden-section"}`}
      >
        <div className="container-fluid">
          <div className="row">
            <div className="abt-section-img col-md-6">
              <img height={600} src="/images/h3-img4.jpg" alt="Parisian Gypsy Teas" />
            </div>
            <div className="abt-section-info col-md-6 text-center">
              <p className="abt-section-info-start">Since 2010</p>
              <h2 className="abt-section-info-title">The Parisian Gypsy Story</h2>
              <div className="mt-3 mb-3">
                <img
                  src="https://peony.qodeinteractive.com/wp-content/uploads/2023/11/peony-icon01.png"
                  alt="Parisian Gypsy Icon"
                />
              </div>
              <p className="abt-section-info-descrip">
                We’re a US-based brand crafting expressive apparel, ritual smudge
                supplies, handcrafted jewelry, accessories, paper goods, and novelty
                items. Everything we make is designed for comfort, self-expression,
                and everyday magic — with mindful materials and small-batch love.
              </p>
              <a href="/about" className="abt-section-btn">
                <span>Read our full story</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      {/* Tea Collection Section */}
      <section
        ref={refs.tea}
        className={`tea-collection-section ${visible.tea ? "animate-fade-in" : "hidden-section"}`}
      >
        <div className="custom-container">
          <h1 className="tea-collection-heading">Just Arrived</h1>
          <p className="tea-collection-subtext">
            Discover new drops across apparel, smudge kits, jewelry, accessories,
            and stationery — curated for bold vibes and effortless style.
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
                    <span className="tea-title">Featured</span>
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
          <div className="">
            {/* <div className="custom-container tea-newsletter-content">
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
            </div> */}
          </div>
        </div>
      </section>
      {/* Flower Collection Section */}
      <section
        ref={refs.flower}
        className={`flower-collection-section my-5 ${visible.flower ? "animate-fade-from-bottom" : "hidden-section"}`}
      >
        <div className="custom-container">
          <h1 className="flower-collection-title">Special Collection</h1>
          <p className="flower-collection-subtitle">
            Limited-run pieces inspired by ritual, movement, and nature.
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
                <p>Handpicked designs, responsibly made.</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Picture Section */}
      <section
        ref={refs.pictures}
        className={`pictures-section ${visible.pictures ? "animate-fade-in" : "hidden-section"}`}
      >
        <div className="custom-container">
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
