import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container, Row, Col, Button, Form, Spinner } from "react-bootstrap";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { fetchEvents } from "../redux/slices/eventSlice";
import { RootState } from "../redux/store";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";

const localizer = momentLocalizer(moment);

const Events: React.FC = () => {
  const dispatch = useDispatch();
  const { events, loading, pagination } = useSelector((state: RootState) => state.events);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list" | "calendar">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchEvents({ page: currentPage, search: searchQuery }) as any);
  }, [dispatch, currentPage, searchQuery]);

  // Calendar events format
  const calendarEvents = events.map((event) => ({
    id: event.id,
    title: event.name,
    start: new Date(event.startDate),
    end: new Date(event.endDate),
    allDay: false,
    resource: event,
  }));

  // State for calendar view and date
  const [calendarView, setCalendarViewState] = useState('month');
  const [calendarDate, setCalendarDate] = useState(new Date());

  function setCalendarView(view: any) {
    setCalendarViewState(view);
  }

  return (
    <>
      {/* Breadcrumb */}
      <section className="breadcrum-area py-3">
        <Container>
          <div className="main-area">
            <Link to="/">Home</Link>
            <span> / Events</span>
          </div>
        </Container>
      </section>

      {/* Search & View Toggle */}
      <Container className="py-4">
        <Row className="align-items-center mb-3">
          <Col md={6}>
            <Form className="d-flex">
              <Form.Control
                type="text"
                placeholder="Search events..."
                value={searchInput}
                ref={searchInputRef}
                onChange={(e) => setSearchInput(e.target.value)}
                className="custom-form-control"
                autoComplete="off"
              />
              <Button
                variant="outline-secondary"
                className="ms-2"
                onClick={() => {
                  setSearchQuery(searchInput);
                  setCurrentPage(1);
                }}
              >
                Search
              </Button>
              <Button
                className={`clear-search-btn ms-2 ${(searchQuery || searchInput) ? '' : 'd-none'}`}
                onClick={() => {
                  setSearchQuery("");
                  setSearchInput("");
                  setCurrentPage(1);
                  setTimeout(() => searchInputRef.current?.focus(), 0);
                }}
              >
                <i className="bi bi-x"></i>
              </Button>
            </Form>
          </Col>
          <Col md={6} className="text-end">
            <Button
              variant={viewMode === "grid" ? "primary" : "outline-primary"}
              className="me-2"
              onClick={() => setViewMode("grid")}
            >
              Grid
            </Button>
            <Button
              variant={viewMode === "list" ? "primary" : "outline-primary"}
              className="me-2"
              onClick={() => setViewMode("list")}
            >
              List
            </Button>
            <Button
              variant={viewMode === "calendar" ? "primary" : "outline-primary"}
              onClick={() => setViewMode("calendar")}
            >
              Calendar
            </Button>
          </Col>
        </Row>

        {/* Main Content */}
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" />
          </div>
        ) : viewMode === "calendar" ? (
    <Calendar
      localizer={localizer}
      events={calendarEvents}
      startAccessor="start"
      endAccessor="end"
      style={{ height: 500 }}
      onSelectEvent={(event) => window.location.href = `/events/${event.id}`}
      views={['month', 'week', 'day', 'agenda']}
      toolbar={true}
      popup={true}
      showAllEvents={true}
      selectable={true}
      defaultView="month"
      onView={(view) => setCalendarView(view)}
      view={calendarView}
      onNavigate={(date) => setCalendarDate(date)}
      date={calendarDate}
    />
  ) : (
          <Row className={viewMode === "grid" ? "g-4" : "g-2"}>
            {events.map((event) => (
              <Col key={event.id} md={viewMode === "grid" ? 4 : 12}>
                <div className="event-card p-3 border rounded h-100 d-flex flex-column">
                  <div className="event-img mb-3">
                    <img
                      src={event.imageUrl || '/images/event-placeholder.jpg'}
                      alt={event.name}
                      className="img-fluid w-100"
                      style={{ height: 180, objectFit: "cover", borderRadius: 8 }}
                    />
                  </div>
                  <div className="flex-grow-1">
                    <h5>
                      <Link to={`/events/${event.id}`}>{event.name}</Link>
                    </h5>
                    <div className="mb-2 text-muted">
                      {event.venue} | {event.eventType?.name}
                    </div>
                    <div className="mb-2">
                      <span className="badge bg-info me-2">{event.organizer}</span>
                      <span className="badge bg-secondary">{new Date(event.startDate).toLocaleDateString()} - {new Date(event.endDate).toLocaleDateString()}</span>
                    </div>
                    <p className="mb-2">{event.description?.slice(0, 100)}...</p>
                  </div>
                  <div>
                    <Link to={`/events/${event.id}`} className="btn btn-outline-primary btn-sm w-100">
                      View Details
                    </Link>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}

        {/* Pagination */}
        <nav className="mt-4 d-flex justify-content-center">
          <ul className="pagination">
            {Array.from({ length: pagination.pages }, (_, i) => (
              <li key={i} className={`page-item ${pagination.page === i + 1 ? "active" : ""}`}>
                <Button
                  variant="link"
                  className="page-link"
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </>
  );
};

export default Events;