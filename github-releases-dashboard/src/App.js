

import React, { useEffect, useState } from "react";
import { Table, Form, Button, Row, Col } from "react-bootstrap";

const App = () => {
  const [releases, setReleases] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/releases?owner=facebook&repo=react") // adjust to your backend URL
      .then((res) => res.json())
      .then((data) => {
        const sorted = data.sort(
          (a, b) => new Date(b.published_at) - new Date(a.published_at)
        );
        setReleases(sorted);
        setFiltered(sorted);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleFilter = () => {
    let result = releases;
    if (search) {
      result = result.filter((r) =>
        r.author.login.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (startDate && endDate) {
      result = result.filter(
        (r) =>
          new Date(r.published_at) >= new Date(startDate) &&
          new Date(r.published_at) <= new Date(endDate)
      );
    }
    setFiltered(result);
  };

  const resetFilter = () => {
    setSearch("");
    setStartDate("");
    setEndDate("");
    setFiltered(releases);
  };

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">📦 GitHub Releases Dashboard</h2>

      <Row className="mb-3">
        <Col md={3}>
          <Form.Control
            type="text"
            placeholder="Search by author"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Col>
        <Col md={3}>
          <Form.Control
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </Col>
        <Col md={3}>
          <Form.Control
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </Col>
        <Col md={3}>
          <Button variant="primary" onClick={handleFilter}>
            Filter
          </Button>{" "}
          <Button variant="secondary" onClick={resetFilter}>
            Reset
          </Button>
        </Col>
      </Row>

      <Table striped bordered hover responsive>
        <thead className="table-dark">
          <tr>
            <th>Tag</th>
            <th>Author</th>
            <th>Description</th>
            <th>Published At</th>
            <th>Profile</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center">
                No releases found
              </td>
            </tr>
          ) : (
            filtered.map((release, idx) => (
              <tr key={idx}>
                <td>{release.tag_name}</td>
                <td>{release.author?.login || "N/A"}</td>
                {/* <td>{release.name || release.body?.substring(0, 80) + "..."}</td> */}
                <td>{release.body}</td>
                <td>{new Date(release.published_at).toLocaleDateString()}</td>
                <td>
                  <a
                    href={release.author?.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-primary"
                  >
                    View Profile
                  </a>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default App;
