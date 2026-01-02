import { useState } from "react";

export default function NgoVolunteer() {
  const [programs, setPrograms] = useState([
    { name: "Tree Plantation", volunteers: 25 },
    { name: "Lake Cleanup", volunteers: 18 },
  ]);

  return (
    <>
      <h2>NGO Programs</h2>

      <div className="grid">
        {programs.map((p, i) => (
          <div key={i} className="card">
            <b>{p.name}</b>
            <p>Volunteers: {p.volunteers}</p>
          </div>
        ))}
      </div>
    </>
  );
}
