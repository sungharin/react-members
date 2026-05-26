import { useState, useEffect } from "react";
import "./App.css";

const PARTS = ["전체", "프론트엔드", "백엔드", "디자인", "기획"];
const PART_OPTIONS = ["프론트엔드", "백엔드", "디자인", "기획"];

const RANDOM_NAMES = [
  "김민준", "이서연", "박지호", "최수아", "정우진",
  "강하은", "조현우", "윤채원", "임도현", "한지수",
  "오승민", "신예린", "백준혁", "류나연", "문태양",
  "송하늘", "구민서", "남주혁", "전아름", "석지원",
];

function randomPart() {
  return PART_OPTIONS[Math.floor(Math.random() * PART_OPTIONS.length)];
}

function randomName() {
  return RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
}

let nextId = 100;

export default function App() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const [formName, setFormName] = useState("");
  const [formPart, setFormPart] = useState(PART_OPTIONS[0]);

  const [filterPart, setFilterPart] = useState("전체");
  const [sortAsc, setSortAsc] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch("https://jsonplaceholder.typicode.com/users")
      .then((res) => {
        if (!res.ok) throw new Error("서버 오류: " + res.status);
        return res.json();
      })
      .then((data) => {
        const loaded = data.map((u) => ({
          id: u.id,
          name: u.name,
          part: PART_OPTIONS[u.id % PART_OPTIONS.length],
        }));
        setMembers(loaded);
        nextId = loaded.length + 1;
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "데이터를 불러오지 못했습니다.");
        setLoading(false);
      });
  }, [retryCount]);

  const displayed = members
    .filter((m) => filterPart === "전체" || m.part === filterPart)
    .filter((m) => m.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortAsc
      ? a.name.localeCompare(b.name, "ko")
      : b.name.localeCompare(a.name, "ko")
    );

  function handleAdd(e) {
    e.preventDefault();
    const name = formName.trim();
    if (!name) return;
    setMembers((prev) => [...prev, { id: nextId++, name, part: formPart }]);
    setFormName("");
  }

  function handleDelete(id) {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }

  function handleAddRandom(count) {
    const newOnes = Array.from({ length: count }, () => ({
      id: nextId++,
      name: randomName(),
      part: randomPart(),
    }));
    setMembers((prev) => [...prev, ...newOnes]);
  }

  function handleRefresh() {
    setMembers([]);
    setRetryCount((c) => c + 1);
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="logo">멤버 명단</h1>
        <p className="subtitle">작성자: 성하린</p>
      </header>

      <section className="card">
        <h2 className="section-title">멤버 추가</h2>
        <form className="add-form" onSubmit={handleAdd}>
          <input
            className="input"
            type="text"
            placeholder="이름 입력"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
          />
          <select
            className="select"
            value={formPart}
            onChange={(e) => setFormPart(e.target.value)}
          >
            {PART_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <button className="btn btn-primary" type="submit">추가</button>
        </form>

        <div className="random-row">
          <button className="btn btn-secondary" onClick={() => handleAddRandom(1)}>
            🎲 랜덤 1명 추가
          </button>
          <button className="btn btn-secondary" onClick={() => handleAddRandom(5)}>
            🎲 랜덤 5명 추가
          </button>
          <button className="btn btn-outline" onClick={handleRefresh}>
            🔄 전체 새로고침
          </button>
        </div>
      </section>

      <section className="card">
        <div className="controls">
          <div className="filter-row">
            {PARTS.map((p) => (
              <button
                key={p}
                className={`chip ${filterPart === p ? "chip-active" : ""}`}
                onClick={() => setFilterPart(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="right-controls">
            <input
              className="input search-input"
              type="text"
              placeholder="이름 검색…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              className="btn btn-outline sort-btn"
              onClick={() => setSortAsc((v) => !v)}
            >
              이름 {sortAsc ? "▲ 가나다" : "▼ 역순"}
            </button>
          </div>
        </div>
      </section>

      <section className="card list-card">
        {loading && (
          <div className="state-box">
            <div className="spinner" />
            <p>데이터를 불러오는 중…</p>
          </div>
        )}

        {!loading && error && (
          <div className="state-box error-box">
            <p>⚠️ {error}</p>
            <button className="btn btn-primary" onClick={() => setRetryCount((c) => c + 1)}>
              재시도
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="list-header">
              <span>총 {displayed.length}명</span>
            </div>

            {displayed.length === 0 ? (
              <p className="empty">조건에 맞는 멤버가 없습니다.</p>
            ) : (
              <ul className="member-list">
                {displayed.map((m) => (
                  <li key={m.id} className="member-item">
                    <span className="member-name">{m.name}</span>
                    <span className={`part-badge part-${m.part}`}>{m.part}</span>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(m.id)}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </div>
  );
}