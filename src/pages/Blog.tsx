import React, { useEffect } from "react";
import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";

const Blog: React.FC = () => {
    // For page title
    useEffect(() => {
      document.title = "Blog | Parisian Gypsy";
    }, []);
  return (
    <>
      {/* Breadcrumb Area */}
      <section className="breadcrum-area py-3">
        <Container>
          <div className="main-area">
            <Link to="/">Home</Link>
            <span> / Blog</span>
          </div>
        </Container>
      </section>

      {/* Blog List Section */}
      <section className="blog-section py-5">
        <div className="custom-container">
          <div className="row g-5">
            {/* Blog Post 1 */}
            <div className="col-12 blog-post">
              <div className="position-relative blog-post-img">
                <Link to="/blog/single">
                  <img
                    src="../images/blog-single-img1.jpg"
                    className="img-fluid w-100"
                    alt="Blog Image 1"
                  />
                </Link>
                <div
                  className="position-absolute top-0 end-0 text-center post-date"
                  style={{ margin: "10px", backgroundColor: "#eaf6ec" }}
                >
                  <div style={{ fontSize: "30px" }}>16</div>
                  <div style={{ fontSize: "17px" }}>Aug</div>
                </div>
              </div>
              <div className="text-center mt-3 blog-post-info">
                <a href="">Beauty</a>,<a href="">Cosmetic</a>,
                <a href="">Natural</a>,<a href="">Oils</a>
                <a href="">by Melissa Morgan</a>
                <h3>
                  <a href="">THE BEST ESSENTIAL OILS</a>
                </h3>
                <p
                  className="mb-3"
                  style={{ maxWidth: "600px", margin: "0 auto" }}
                >
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed
                  do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                  Ut enim ad minim veniam, quis
                </p>
                <div className="btn">
                  <a href="#" className="read-more">
                    Read more
                  </a>
                </div>
              </div>
            </div>

            {/* Blog Post 2 */}
            <div className="col-12 blog-post">
              <div className="position-relative blog-post-img">
                <Link to="/blog/single">
                  <img
                    src="../images/blog-single-img1.jpg"
                    className="img-fluid w-100"
                    alt="Blog Image 1"
                  />
                </Link>
                <div
                  className="position-absolute top-0 end-0 text-center post-date"
                  style={{ margin: "10px", backgroundColor: "#eaf6ec" }}
                >
                  <div style={{ fontSize: "30px" }}>16</div>
                  <div style={{ fontSize: "17px" }}>Aug</div>
                </div>
              </div>
              <div className="text-center mt-3 blog-post-info">
                <a href="">Beauty</a>,<a href="">Cosmetic</a>,
                <a href="">Natural</a>,<a href="">Oils</a>
                <a href="">by Melissa Morgan</a>
                <h3>
                  <a href="">THE BEST ESSENTIAL OILS</a>
                </h3>
                <p
                  className="mb-3"
                  style={{ maxWidth: "600px", margin: "0 auto" }}
                >
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed
                  do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                  Ut enim ad minim veniam, quis
                </p>
                <div className="btn">
                  <a href="#" className="read-more">
                    Read more
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Pagination */}
          <nav className="mt-5 d-flex justify-content-center">
            <ul className="pagination">
              <li className="page-item">
                <a className="page-link" href="#">
                  1
                </a>
              </li>
              <li className="page-item disabled">
                <a className="page-link" href="#">
                  ...
                </a>
              </li>
              <li className="page-item">
                <a className="page-link" href="#">
                  3
                </a>
              </li>
              <li className="page-item">
                <a className="page-link" href="#">
                  &gt;
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </section>
    </>
  );
};

export default Blog;
