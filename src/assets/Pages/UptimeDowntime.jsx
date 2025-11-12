import React, { useState } from 'react';
import PageHeader from '../../Components/PageHeader/PageHeader'
import axios from 'axios';
import './CSS/UptimeDowntime.css';
import { Bar } from 'react-chartjs-2';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

const UptimeDashboard = () => {
  const [selectedDate, setSelectedDate] = useState('');
  const [rawData, setRawData] = useState([]);
  const [summaryData, setSummaryData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    if (!selectedDate) {
      alert('Please select a date');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/dashboard/uptime/getdata`, {
        date: selectedDate,
      });

      setRawData(response.data.raw_data || []);
      setSummaryData(response.data.summary || []);
    } catch (error) {
      console.error('API Error:', error);
      alert('Failed to fetch data.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async () => {
    if (!selectedDate) {
      alert('Please select a date to download the report.');
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/dashboard/uptime/report`,
        { date: selectedDate },
        { responseType: 'blob' }
      );

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      const disposition = response.headers['content-disposition'];
      let filename = `Uptime_Report_${selectedDate}.xlsx`;
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename="?(.+)"?/);
        if (match && match[1]) {
          filename = match[1];
        }
      }

      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download the report.');
    }
  };

  const downloadChartPDF = () => {
  const container = document.querySelector('.dashboard-container');
  const controls = document.querySelector('.controls');
  const downloadBtn = document.querySelector('.downloadpdf');

  if (!container) return;

  // Hide unwanted UI elements
  const originalControlsDisplay = controls.style.display;
  const originalDownloadBtnDisplay = downloadBtn?.style.display;

  controls.style.display = 'none';
  if (downloadBtn) downloadBtn.style.display = 'none';

  html2canvas(container, {
    scale: 1.5, // Lower than 2 to reduce resolution
    useCORS: true,
    allowTaint: false,
  }).then((canvas) => {
    const imgData = canvas.toDataURL('image/jpeg', 0.7); // Compress with JPEG + 70% quality
    const pdf = new jsPDF('portrait', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`Uptime_Dashboard_${selectedDate}.pdf`);
  }).catch((err) => {
    console.error('PDF Generation Error:', err);
    alert('Failed to generate PDF.');
  }).finally(() => {
    // Restore visibility
    controls.style.display = originalControlsDisplay;
    if (downloadBtn) downloadBtn.style.display = originalDownloadBtnDisplay;
  });
};


  const renderTable = (data) => {
    if (!data.length) return <p>No data available.</p>;

    const columns = Object.keys(data[0]);

    return (<> 
    
    <table className="data-table">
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
               <td key={col} data-label={col}>
  {col === 'total_uptime_hr'
    ? Number(row[col]).toFixed(3)
    : String(row[col])}
</td>

              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
      
    );
  };

  return (
    <>
    <PageHeader title="Uptime Page" />
    
    <div className="dashboard-container">
      <h2>Uptime Dashboard</h2>

      <div className="controls">
        <label>
          Select Date:&nbsp;
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </label>
        <button onClick={fetchData} disabled={loading}>
          {loading ? 'Loading...' : 'Fetch Data'}
        </button>
        <button onClick={handleDownloadReport} disabled={!selectedDate}>
          Download Excel Report
        </button>
      </div>

      <div className='tabledata'>
        <h3>Raw Data</h3>
        {renderTable(rawData)}
      </div>

      <div className="summary-section">
        <h3>Summarise Data</h3>
        {renderTable(summaryData)}
      </div>

      <div className="chart-section" id="uptime-chart" style={{marginTop:'50px'}}>
        <h3>Machine-wise Total Uptime (Hours)</h3>
        {summaryData.length > 0 ? (
         <div className="chart-wrapper">
  <Bar
    data={{
      labels: summaryData.map((item) => item.machine_id),
      datasets: [
        {
          label: 'Total Uptime (hrs)',
          data: summaryData.map((item) => item.total_uptime_hr),
          backgroundColor: '#BBD94E',
        },
      ],
    }}
    options={{
      responsive: true,
      maintainAspectRatio: false, // required to make the CSS height work
      plugins: {
        legend: {
          display: true,
          position: 'top',
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Uptime (hrs)',
          },
        },
        x: {
          title: {
            display: true,
            text: 'Machine ID',
          },
        },
      },
    }}
  />
</div>

        ) : (
          <p>No data to display chart.</p>
        )}
      </div>

      {summaryData.length > 0 && (
        <button onClick={downloadChartPDF} className='downloadpdf'>
          Download Chart as PDF
        </button>
      )}
    </div>
    </>
    
  );
};

export default UptimeDashboard;
