import React, { useState } from 'react';
import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const UptimeReportDownloader = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Handle start date change
  const handleStartDateChange = (e) => {
    const selectedStart = e.target.value;
    setStartDate(selectedStart);

    // Calculate end date: +7 days
    const start = new Date(selectedStart);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const formattedEnd = end.toISOString().split('T')[0];

    setEndDate(formattedEnd);
  };

  // Download the report
  const handleDownload = async () => {
    if (!startDate || !endDate) {
      alert('Please select a valid start date.');
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/dashboard/uptimebyweek/report`,
        { startDate, endDate },
        { responseType: 'blob' } // Important for binary file download
      );

      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `uptime-report-${startDate}-to-${endDate}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download report.');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px' }}>
      <h3>Download Weekly Report</h3>

      <div style={{ marginBottom: '10px' }}>
        <label>Start Date:</label><br />
        <input type="date" value={startDate} onChange={handleStartDateChange} />
      </div>

      <div style={{ marginBottom: '10px' }}>
        <label>End Date (Auto 7 Days):</label><br />
        <input type="date" value={endDate} readOnly disabled />
      </div>

      <button className='download-button' onClick={handleDownload} disabled={!startDate}>
        Download Report
      </button>
    </div>
  );
};

export default UptimeReportDownloader;
