import { useEffect, useState } from "react";
import axios from "axios";

export default function ComplaintList() {
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    axios.get("/api/complaints").then((res) => {
      setComplaints(res.data);
    });
  }, []);

  const updateStatus = async (id, status) => {
    await axios.put(`/api/complaints/${id}`, { status });
    setComplaints(complaints.map(c => c._id === id ? {...c, status} : c));
  };

  return (
    <div style={{padding:"20px"}}>
      <h2>Dashboard</h2>
      {complaints.map((c) => (
        <div key={c._id} style={{border:"1px solid gray", padding:"10px", margin:"10px"}}>
          <p><b>{c.name}</b> reported <b>{c.category}</b></p>
          <p>{c.description}</p>
          <p>Status: {c.status}</p>
          <button onClick={() => updateStatus(c._id, "In Progress")}>In Progress</button>
          <button onClick={() => updateStatus(c._id, "Resolved")}>Resolved</button>
        </div>
      ))}
    </div>
  );
}
