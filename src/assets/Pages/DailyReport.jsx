import React, { useState } from 'react';
import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const UptimeByDateDownloader = () => {
  const [date, setDate] = useState('');

  const handleDownload = async () => {
    if (!date) {
      alert('Please select a valid date.');
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/dashboard/uptimebydate/report`,
        { date },
        { responseType: 'blob' }
      );

      // Create a blob URL and download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `uptime-report-${date}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download the report.');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px' }}>
      <h3>Download Report by Date</h3>

      <div style={{ marginBottom: '10px' }}>
        <label>Select Date:</label><br />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <button className='download-button' onClick={handleDownload} disabled={!date}>
        Download Report
      </button>
    </div>
  );
};

export default UptimeByDateDownloader;
