import React, { useEffect } from "react";
import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";

const BlogSingle: React.FC = () => {
    // For page title
    useEffect(() => {
      document.title = "Blog Detail | Parisian Gypsy";
    }, []);
  return (
    <>
      {/* Breadcrumb Area */}
      <section className="breadcrum-area py-3">
        <Container>
          <div className="main-area">
            <Link to="/">Home</Link>
            <span> / </span>
            <Link to="/blog">Blog</Link>
            <span> / The Best Essential Oils</span>
          </div>
        </Container>
      </section>

      {/* blog-single */}
      <section className="blog-single py-5">
        <div className="custom-container">
          <div className="row">
            {/* Blog Content */}
            <div className="col-lg-9 mb-5">
              <div className="position-relative blog-post-img mb-4">
                <img
                  src="../images/blog-single-img1.jpg"
                  className="img-fluid w-100"
                  alt="Blog Image"
                />
                <div
                  className="position-absolute top-0 end-0 text-center post-date"
                  style={{ margin: 10, backgroundColor: "#eaf6ec" }}
                >
                  <div style={{ fontSize: 30 }}>16</div>
                  <div style={{ fontSize: 17 }}>Aug</div>
                </div>
              </div>

              <div className="text-center mt-3 blog-post-info">
                <a href="">Beauty</a>,<a href="">Cosmetic</a>,
                <a href="">Natural</a>,<a href="">Oils</a>
                <a href="">by Melissa Morgan</a>
                <h2 className="text-center blog-post-title mb-4">
                  THE BEST ESSENTIAL OILS
                </h2>
                <p className="text-center blog-post-summary">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed
                  do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                  Proin fermentum leo vel orci porta non pulvinar neque laoreet.
                  Commodo odio aenean sed adipiscing diam donec adipiscing
                  tristique. Tempor nec feugiat nisl pretium. Vel pharetra vel
                  turpis nunc eget lorem. Integer malesuada nunc vel risus.
                  Aliquet bibendum enim facilisis gravida neque convallis a
                  cras. Ac turpis egestas maecenas pharetra convallis posuere.
                  In metus vulputate eu scelerisque felis. Commodo odio aenean
                  sed adipiscing diam donec adipiscing tristique.
                </p>
                <p className="text-center blog-post-summary">
                  Dui vivamus arcu felis bibendum ut tristique et egestas. Augue
                  eget arcu dictum varius. Sem nulla pharetra diam sit amet nisl
                  suscipit adipiscing. Nec nam aliquam sem et tortor consequat.
                  Sapien eget mi proin sed. Scelerisque felis imperdiet proin
                  fermentum leo vel orci porta. Scelerisque mauris pellentesque
                  pulvinar pellentesque habitant morbi tristique. Massa sed
                  elementum tempus egestas. Enim blandit volutpat maecenas
                  volutpat blandit aliquam etiam erat. Nisl condimentum id
                  venenatis a condimentum vitae. Ornare quam viverra orci
                  sagittis. Adipiscing elit ut aliquam purus. Interdum posuere
                  lorem ipsum dolor sit amet consectetur. Adipiscing at in
                  tellus integer feugia.
                </p>
                <p className="text-center blog-post-summary">
                  Aliquam sem fringilla ut morbi tincidunt augue interdum velit
                  euismod. Dis parturient montes nascetur ridiculus mus mauris
                  vitae ultricies. Pellentesque sit amet porttitor eget dolor
                  morbi non arcu. Nisl nisi scelerisque eu ultrices vitae auctor
                  eu augue ut. Imperdiet proin fermentum leo vel orci porta non.
                  Quis hendrerit dolor magna eget est. Augue ut lectus arcu
                  bibendum at. Sit amet massa vitae tortor condimentum lacinia
                  quis vel eros. Turpis massa sed elementum tempus egestas sed
                  sed risus. Turpis nunc eget lorem dolor sed viverra. Nisl
                  pretium fusce id velit ut. Sagittis eu volutpat odio
                  facilisis. Euismod lacinia at quis risus sed vulputate odio
                  ut. Cum sociis natoque penatibus et magnis dis parturient
                  montes dolore este quis varius.
                </p>
              </div>

              <div className="text-end mt-5">
                <a href="#" className="text-decoration-none blog-nav-link">
                  Next post <i className="bi bi-arrow-right"></i>
                </a>
              </div>
            </div>

            {/* Sidebar */}
            <div className="col-lg-3">
              {/* Categories */}
              <div className="mb-4">
                <h5 className="fw-bold">Categories</h5>
                <ul className="list-unstyled">
                  <li>
                    <a href="">Tea (9)</a>
                  </li>
                  <li>
                    <a href="">Aromatherapy (3)</a>
                  </li>
                  <li>
                    <a href="">Essential Oils (5)</a>
                  </li>
                  <li>
                    <a href="">Fragrances (3)</a>
                  </li>
                  <li>
                    <a href="">Herbal (4)</a>
                  </li>
                  <li>
                    <a href="">Loose Tea (2)</a>
                  </li>
                  <li>
                    <a href="">Natural (3)</a>
                  </li>
                  <li>
                    <a href="">Perfumes (3)</a>
                  </li>
                  <li>
                    <a href="">Scents (1)</a>
                  </li>
                  <li>
                    <a href="">Spices (6)</a>
                  </li>
                </ul>
              </div>

              {/* Latest Posts */}
              <div className="blog-sidebar-section mb-5">
                <h5 className="fw-bold">Latest posts</h5>
                <div className="d-flex align-items-start mb-3">
                  <img
                    src="../images/blog-single-img1.jpg"
                    alt="Thumb"
                    className="me-2"
                    width="80"
                  />
                  <div>
                    <p className="mb-1 small">The Best Essential Oils</p>
                    <small>August 16, 2023</small>
                  </div>
                </div>
                <div className="d-flex align-items-start mb-3">
                  <img
                    src="../images/blog-single-img1.jpg"
                    alt="Thumb"
                    className="me-2"
                    width="80"
                  />
                  <div>
                    <p className="mb-1 small">Learn More About Tea</p>
                    <small>August 16, 2023</small>
                  </div>
                </div>
                <div className="d-flex align-items-start">
                  <img
                    src="../images/blog-single-img1.jpg"
                    alt="Thumb"
                    className="me-2"
                    width="80"
                  />
                  <div>
                    <p className="mb-1 small">The Best Natural Drink</p>
                    <small>August 16, 2023</small>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="blog-sidebar-section">
                <h5 className="fw-bold">Tags</h5>
                <p className="small">
                  <a href="#">Cosmetic</a> – <a href="#">Essential Oils</a> –
                  <a href="#">Health</a> – <a href="#">Lifestyle</a> –
                  <a href="#">Natural</a> – <a href="#">Tea</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="comment-section">
        <div className="custom-container my-5">
          <h1 className="mb-4">3 Comments</h1>

          {/* Comment 1 */}
          <div className="d-flex flex-wrap flex-md-nowrap comment-box">
            <img
              src="https://randomuser.me/api/portraits/women/2.jpg"
              className="comment-avatar me-3 mb-3 mb-md-0"
              alt="Sarah Moody"
            />
            <div className="flex-grow-1">
              <div className="comment-header">
                Sarah Moody{" "}
                <span className="comment-meta">August 17, 2023</span>
                <button className="comment-reply">Reply</button>
              </div>
              <div className="comment-content">
                Duis aute irure dolor in reprehenderit in voluptate velit esse
                cillum dolore eu fugiat nulla pariatur.
              </div>
            </div>
          </div>

          {/* Comment 2 */}
          <div className="d-flex flex-wrap flex-md-nowrap comment-box">
            <img
              src="https://randomuser.me/api/portraits/women/2.jpg"
              className="comment-avatar me-3 mb-3 mb-md-0"
              alt="Sarah Moody"
            />
            <div className="flex-grow-1">
              <div className="comment-header">
                Sarah Moody{" "}
                <span className="comment-meta">August 17, 2023</span>
                <button className="comment-reply">Reply</button>
              </div>
              <div className="comment-content">
                Duis aute irure dolor in reprehenderit in voluptate velit esse
                cillum dolore eu fugiat nulla pariatur.
              </div>
            </div>
          </div>

          {/* Comment 3 */}
          <div className="d-flex flex-wrap flex-md-nowrap comment-box">
            <img
              src="https://randomuser.me/api/portraits/women/2.jpg"
              className="comment-avatar me-3 mb-3 mb-md-0"
              alt="Sarah Moody"
            />
            <div className="flex-grow-1">
              <div className="comment-header">
                Sarah Moody{" "}
                <span className="comment-meta">August 17, 2023</span>
                <button className="comment-reply">Reply</button>
              </div>
              <div className="comment-content">
                Duis aute irure dolor in reprehenderit in voluptate velit esse
                cillum dolore eu fugiat nulla pariatur.
              </div>
            </div>
          </div>

          {/* Leave a Reply */}
          <div className="leave-reply-title mt-5">Leave a Reply</div>
          <p className="small">
            Your email address will not be published. Required fields are marked
            *
          </p>

          <div className="col-12 col-md-9 px-0">
            <form>
              <div className="mb-3">
                <textarea
                  className="custom-form-control"
                  rows={5}
                  placeholder="Your Comment *"
                  required
                ></textarea>
              </div>
              <div className="mb-3">
                <input
                  type="text"
                  className="custom-form-control"
                  placeholder="Your Name *"
                  required
                />
              </div>
              <div className="mb-3">
                <input
                  type="email"
                  className="custom-form-control"
                  placeholder="Your Email *"
                  required
                />
              </div>
              <div className="mb-3">
                <input
                  type="url"
                  className="custom-form-control"
                  placeholder="Website"
                />
              </div>
              <div className="form-check mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="saveInfo"
                />
                <label className="form-check-label" htmlFor="saveInfo">
                  Save my name, email, and website in this browser for the next
                  time I comment.
                </label>
              </div>
              <button type="submit" className="post-comment-btn">
                Post Comment
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default BlogSingle;
