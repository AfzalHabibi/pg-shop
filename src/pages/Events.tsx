

import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Button, Form, Spinner, Card } from "react-bootstrap";
import { Link, useSearchParams } from "react-router-dom";
import { fetchEvents } from "../redux/slices/eventSlice";
import { RootState } from "../redux/store";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import "../styles/modern-events.css";

const Events: React.FC = () => {
  const dispatch = useDispatch();
  const { events, loading, pagination } = useSelector((state: RootState) => state.events);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const refs = {
    mainSection: useRef(null),
  };
  const visible = useScrollAnimation(refs);

  useEffect(() => {
    dispatch(fetchEvents({ page: currentPage, search: searchQuery }) as any);
  }, [dispatch, currentPage, searchQuery]);

  useEffect(() => {
    document.title = "Events | Parisian Gypsy";
  }, []);

  const handleSearch = () => {
    setSearchQuery(searchInput);
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchInput("");
    setCurrentPage(1);
    setTimeout(() => searchInputRef.current?.focus(), 0);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getEventStatus = (startDate: string, endDate: string) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return 'upcoming';
    if (now >= start && now <= end) return 'ongoing';
    return 'past';
  };

  const formatEventDate = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const startFormatted = start.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });

    const endFormatted = end.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });

    if (start.toDateString() === end.toDateString()) {
      return startFormatted;
    }

    return `${startFormatted} - ${endFormatted}`;
  };

  return (
    <div className="modern-events-wrapper">
      {/* Breadcrumb */}
      <section className="modern-event-breadcrumb">
        <div className="custom-container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/">Home</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Events
              </li>
            </ol>
          </nav>
        </div>
      </section>

      <div className="custom-container pt-2 pb-4">

        {/* Search Section */}
        <div className="events-search-section">
          <Row className="align-items-center">
            <div className="col-12">
              <h1 className="modern-events-page-title">Events</h1>
              <p className="mb-2">Discover amazing events happening around you</p>
            </div>
            <Col md={10}>
              <div className="search-wrapper">
                <input
                  type="text"
                  placeholder="Search events by name, venue, or organizer..."
                  value={searchInput}
                  ref={searchInputRef}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="custom-form-control form-control"
                  autoComplete="off"
                />
                <i className="bi bi-search search-icon"></i>
                {(searchQuery || searchInput) && (
                  <button
                    className="clear-search-btn"
                    onClick={handleClearSearch}
                    type="button"
                  >
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>
            </Col>
            <Col md={2} className="text-end">
              <button
                className="btn-outline-primary btn w-100 py-2"
                onClick={handleSearch}
              >
                <i className="bi bi-search me-2"></i>
                Search
              </button>
            </Col>
          </Row>
        </div>

        {/* Results Summary */}
        {!loading && events.length > 0 && (
          <div className="mb-3">
            <p className="text-muted">
              Showing {events.length} of {pagination.total} events
              {searchQuery && (
                <span> for "{searchQuery}"</span>
              )}
            </p>
          </div>
        )}

        {/* Main Content */}
        {loading ? (
          <div className="events-loading">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Loading events...</span>
            </Spinner>
          </div>
        ) : events.length === 0 ? (
          <div className="events-empty-state">
            <i className="bi bi-calendar-x"></i>
            <h4>No events found</h4>
            <p>
              {searchQuery
                ? `No events match your search for "${searchQuery}"`
                : "There are no events available at the moment."
              }
            </p>
            {searchQuery && (
              <Button variant="outline-primary" onClick={handleClearSearch}>
                Clear Search
              </Button>
            )}
          </div>
        ) : (
          <Row
            ref={refs.mainSection}
            className={`g-4 ${visible.mainSection ? 'animate-slide-up' : ''}`}
          >
            {events.map((event) => {
              const status = getEventStatus(event.startDate, event.endDate);
              const dateRange = formatEventDate(event.startDate, event.endDate);

              return (
                <Col key={event.id} xl={4} lg={6} md={6} sm={12}>
                  <div className="modern-event-card">
                    <div className="event-image-wrapper">
                      <img
                        src={event.imageUrl || '/images/event-placeholder.jpg'}
                        alt={event.name}
                        className="event-image"
                      />
                      <div className="event-date-badge">
                        {dateRange}
                      </div>
                      <div className={`event-status-badge ${status}`}>
                        {status}
                      </div>
                    </div>

                    <div className="event-card-content">
                      <h5 className="event-title">
                        <Link to={`/events/${event.id}`}>
                          {event.name}
                        </Link>
                      </h5>

                      <div className="event-meta">
                        <div className="event-meta-item">
                          <i className="bi bi-geo-alt"></i>
                          <span>{event.venue}</span>
                        </div>
                        {event.startTime && (
                          <div className="event-meta-item">
                            <i className="bi bi-clock"></i>
                            <span>{event.startTime}</span>
                          </div>
                        )}
                      </div>

                      {event.description && (
                        <p className="event-description">
                          {event.description}
                        </p>
                      )}

                      <div className="event-footer">
                        <div className="event-organizer">
                          <span className="organizer-badge">
                            <i className="bi bi-person me-1"></i>
                            {event.organizer}
                          </span>
                          {event.eventType?.name && (
                            <span className="event-type-badge">
                              <i className="bi bi-tag me-1"></i>
                              {event.eventType.name}
                            </span>
                          )}
                        </div>

                        <Link
                          to={`/events/${event.id}`}
                          className="btn-outline-primary btn w-100 py-2"
                        >
                          <i className="bi bi-arrow-right me-2"></i>
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </Col>
              );
            })}
          </Row>
        )}

        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="events-pagination">
            <nav aria-label="Events pagination">
              <ul className="pagination">
                {/* Previous button */}
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <Button
                    variant="link"
                    className="page-link"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <i className="bi bi-chevron-left"></i>
                  </Button>
                </li>

                {/* Page numbers */}
                {Array.from({ length: pagination.pages }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <li key={pageNum} className={`page-item ${currentPage === pageNum ? "active" : ""}`}>
                      <Button
                        variant="link"
                        className="page-link"
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    </li>
                  );
                })}

                {/* Next button */}
                <li className={`page-item ${currentPage === pagination.pages ? 'disabled' : ''}`}>
                  <Button
                    variant="link"
                    className="page-link"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === pagination.pages}
                  >
                    <i className="bi bi-chevron-right"></i>
                  </Button>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;