import React, { useState } from 'react';
import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const UptimeYearlyReportDownloader = () => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState('');

  const handleYearChange = (e) => {
    setYear(e.target.value);
  };

const handleDownload = async () => {
  if (!year) {
    alert('Please select a year.');
    return;
  }

  try {
    const response = await axios.post(
      `${API_BASE_URL}/dashboard/uptimebyyear/report`,
      { year: year }, // ✅ updated key
      { responseType: 'blob' }
    );

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `uptime-yearly-report-${year}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    console.error('Download failed:', error);
    alert('Failed to download the report.');
  }
};


  // Generate years from 2015 to current year + 5
  const years = Array.from({ length: 20 }, (_, i) => 2015 + i);

  return (
    <div style={{ padding: '20px', maxWidth: '400px' }}>
      <h3>Download Yearly Uptime Report</h3>

      <div style={{ marginBottom: '10px' }}>
        <label>Select Year:</label><br />
        <select value={year} onChange={handleYearChange}>
          <option value="">-- Select Year --</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      <button className='download-button' onClick={handleDownload} disabled={!year}>
        Download Report
      </button>
    </div>
  );
};

export default UptimeYearlyReportDownloader;
