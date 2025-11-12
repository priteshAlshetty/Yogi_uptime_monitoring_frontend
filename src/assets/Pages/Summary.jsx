import React, { useEffect, useState } from 'react';
import PageHeader from '../../Components/PageHeader/PageHeader'
import './CSS/summary.css';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const MachineStatusTable = () => {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetching function
const fetchData = () => {
  fetch(`${API_BASE_URL}/dashboard/machineStatus`)
    .then((res) => {
      if (!res.ok) {
        throw new Error('Network response was not ok');
      }
      return res.json();
    })
    .then((json) => {
     
      if (json.data && json.data.length > 0) {
        // Sort by `id` (assuming numeric)
        const sortedData = [...json.data].sort((a, b) => a.ID - b.ID);

        setData(sortedData);
        setColumns(Object.keys(json.data[0]));
      }
      setLoading(false);
    })
    .catch((err) => {
      setError(err.message);
      setLoading(false);
    });
};


  // Use interval to refresh data every second
  useEffect(() => {
    fetchData(); // initial fetch
    const interval = setInterval(fetchData, 1000);

    return () => clearInterval(interval); // cleanup
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error fetching data: {error}</p>;

  return (<>
  <div><PageHeader title="Status Page" /></div> 

   <div>
      
      <h2>Machine Status</h2>
      <table border="1" cellPadding="8" cellSpacing="0">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              {columns.map((col) => (
                <td
                  key={col}
                  style={
                    col === 'Event'
                      ? {
                          color: row[col] === 'ON' ? 'green' : row[col] === 'OFF' ? 'red' : 'black',
                          fontWeight: 'bold',
                        }
                      : {}
                  }
                >
                  {row[col]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
   
  );
};

export default MachineStatusTable;
