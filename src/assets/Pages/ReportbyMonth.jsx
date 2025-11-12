import React, { useState } from 'react';
import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const UptimeMonthlyReportDownloader = () => {
  const [month, setMonth] = useState('');

  const handleMonthChange = (e) => {
    setMonth(e.target.value);
  };

  const handleDownload = async () => {
    if (!month) {
      alert('Please select a month.');
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/dashboard/uptimebymonth/report`,
        { month },
        { responseType: 'blob' }
      );

      // Trigger file download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `uptime-monthly-report-${month}.xlsx`);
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
      <h3>Download Monthly Uptime Report</h3>

      <div style={{ marginBottom: '10px' }}>
        <label>Select Month:</label><br />
        <input type="month" value={month} onChange={handleMonthChange} />
      </div>

      <button className='download-button' onClick={handleDownload} disabled={!month}>
        Download Report
      </button>
    </div>
  );
};

export default UptimeMonthlyReportDownloader;
