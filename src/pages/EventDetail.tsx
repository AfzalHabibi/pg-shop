import React, { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";
import { Container, Row, Col, Spinner } from "react-bootstrap";
import { fetchEventById } from "../redux/slices/eventSlice";
import { RootState, AppDispatch } from "../redux/store";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import "../styles/modern-event-detail.css";

const EventDetail: React.FC = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const { event, loading } = useSelector((state: RootState) => state.events);

  const refs = {
    mainSection: useRef(null),
  };
  const visible = useScrollAnimation(refs);

  useEffect(() => {
    if (id) dispatch(fetchEventById(Number(id)));
  }, [dispatch, id]);

  useEffect(() => {
    document.title = event?.name 
      ? `${event.name} | Parisian Gypsy`
      : "Event Details | Parisian Gypsy";
  }, [event?.name]);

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
      weekday: 'long',
      year: 'numeric',
      month: 'long', 
      day: 'numeric' 
    });
    
    const endFormatted = end.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long', 
      day: 'numeric' 
    });

    if (start.toDateString() === end.toDateString()) {
      return startFormatted;
    }
    
    return `${startFormatted} to ${endFormatted}`;
  };

  const formatDateShort = (startDate: string, endDate: string) => {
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

  if (loading) {
    return (
      <div className="modern-event-detail-wrapper">
        <Container>
          <div className="event-detail-loading">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Loading event...</span>
            </Spinner>
          </div>
        </Container>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="modern-event-detail-wrapper">
        <div className="modern-event-breadcrumb">
          <div className="event-detail-error">
            <i className="bi bi-exclamation-triangle"></i>
            <h3>Event Not Found</h3>
            <p>The event you're looking for doesn't exist or has been removed.</p>
            <Link to="/events" className="btn btn-primary">
              Back to Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const status = getEventStatus(event.startDate, event.endDate);
  const fullDateRange = formatEventDate(event.startDate, event.endDate);
  const shortDateRange = formatDateShort(event.startDate, event.endDate);

  return (
    <div className="modern-event-detail-wrapper">
      {/* Breadcrumb */}
      <section className="modern-event-breadcrumb">
        <div className="custom-container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/">Home</Link>
              </li>
              <li className="breadcrumb-item">
                <Link to="/events">/ Events</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
               / {event.name}
              </li>
            </ol>
          </nav>
        </div>
      </section>

      <div className="custom-container pb-4 pt-2">

        {/* Main Event Card */}
        <div 
          ref={refs.mainSection}
          className={`event-detail-card ${visible.mainSection ? 'animate-slide-up' : ''}`}
        >
          {/* Event Image */}
          <div className="event-detail-image-wrapper">
            <img
              src={event.imageUrl || '/images/event-placeholder.jpg'}
              alt={event.name}
              className="event-detail-image"
            />
            <div className="event-detail-date-badge">
              {shortDateRange}
            </div>
            <div className={`event-detail-status-badge ${status}`}>
              {status}
            </div>
          </div>

          {/* Event Content */}
          <div className="event-detail-content">
            {/* Header */}
            <div className="event-detail-header">
              <h1 className="event-detail-title">{event.name}</h1>
              
              <div className="event-detail-meta">
                <div className="event-detail-meta-item">
                  <i className="bi bi-calendar-event"></i>
                  <span>{fullDateRange}</span>
                </div>
                
                {event.startTime && event.endTime && (
                  <div className="event-detail-meta-item">
                    <i className="bi bi-clock"></i>
                    <span>{event.startTime} - {event.endTime}</span>
                  </div>
                )}
                
                <div className="event-detail-meta-item">
                  <i className="bi bi-geo-alt"></i>
                  <span>{event.venue}</span>
                </div>
              </div>

              <div className="event-detail-badges">
                <div className="event-detail-organizer-badge">
                  <i className="bi bi-person"></i>
                  Organized by {event.organizer}
                </div>
                
                {event.eventType?.name && (
                  <div className="event-detail-type-badge">
                    <i className="bi bi-tag"></i>
                    {event.eventType.name}
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            {event.description && (
              <div className="event-detail-description">
                <h4>About This Event</h4>
                <p>{event.description}</p>
              </div>
            )}

            {/* Event Information Grid */}
            <div className="event-info-grid">
              {/* Location Details */}
              <div className="event-info-card">
                <h5>
                  <i className="bi bi-geo-alt"></i>
                  Location Details
                </h5>
                <p>
                  <span className="info-label">Venue:</span>
                  {event.venue}
                </p>
                {event.address && (
                  <p>
                    <span className="info-label">Address:</span>
                    {event.address}
                  </p>
                )}
              </div>

              {/* Event Schedule */}
              <div className="event-info-card">
                <h5>
                  <i className="bi bi-calendar-check"></i>
                  Event Schedule
                </h5>
                <p>
                  <span className="info-label">Date:</span>
                  {fullDateRange}
                </p>
                {event.startTime && event.endTime && (
                  <p>
                    <span className="info-label">Time:</span>
                    {event.startTime} - {event.endTime}
                  </p>
                )}
              </div>
            </div>

            {/* Contact Information */}
            {event.contactInfo && (
              <div className="event-contact-section">
                <h4>Contact Information</h4>
                <div className="event-contact-info">
                  <div className="event-contact-item">
                    <i className="bi bi-envelope"></i>
                    <span>{event.contactInfo}</span>
                  </div>
                  <div className="event-contact-item">
                    <i className="bi bi-person-badge"></i>
                    <span>Organizer: {event.organizer}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Map Section */}
        {event.address && (
          <div className="event-map-section">
            <iframe
              title="Event Location"
              loading="lazy"
              allowFullScreen
              src={`https://www.google.com/maps?q=${encodeURIComponent(event.address)}&output=embed`}
            ></iframe>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetail;