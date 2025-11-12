// src/components/UptimeReportByMonth.jsx
import PageHeader from '../../Components/PageHeader/PageHeader'
import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const UptimeReportByMonth = () => {
  const [month, setMonth] = useState('');
  const [monthlyData, setMonthlyData] = useState(null);
  const [loading, setLoading] = useState(false);
  const reportRef = useRef(null);

  const fetchData = async () => {
    if (!month) {
      alert('Please select a month');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/dashboard/uptimebymonth/getdata`, {
        month
      });
      setMonthlyData(response.data.monthlyData);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

const downloadPDF = async () => {
  const input = reportRef.current;
  if (!input) return;

  const canvas = await html2canvas(input, {
    scale: 1,
    useCORS: true,
    ignoreElements: (el) => el.classList?.contains('no-print'),
  });

  const imgWidth = 210; // A4 width in mm
  const pageHeight = 297; // A4 height in mm
  const pdf = new jsPDF('p', 'mm', 'a4');

  const canvasHeight = canvas.height;
  const canvasWidth = canvas.width;

  const imgHeight = (canvasHeight * imgWidth) / canvasWidth;
  const canvasPerPageHeight = (canvasWidth * pageHeight) / imgWidth;

  let position = 0;
  let pageCount = 0;

  const now = new Date();
  const printedOn = `Report Printed on: ${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  while (position < canvasHeight) {
    const pageCanvas = document.createElement('canvas');
    const pageContext = pageCanvas.getContext('2d');

    pageCanvas.width = canvasWidth;
    pageCanvas.height = Math.min(canvasPerPageHeight, canvasHeight - position);

    pageContext.drawImage(
      canvas,
      0,
      position,
      canvasWidth,
      pageCanvas.height,
      0,
      0,
      canvasWidth,
      pageCanvas.height
    );

    const pageData = pageCanvas.toDataURL('image/png');

    if (pageCount > 0) {
      pdf.addPage();
    }

    if (pageCount === 0) {
      // First page special header
      pdf.setFontSize(8);
      pdf.setTextColor(150);
      pdf.text(
        'Developed by Multiquadrant Industrial Controls (I) Pvt. Ltd.',
        imgWidth - 10,
        10,
        { align: 'right' }
      );

      pdf.setDrawColor(180);
      pdf.setLineWidth(0.2);
      pdf.line(10, 12, imgWidth - 10, 12);

      pdf.setFontSize(12);
      pdf.setTextColor(0);
      pdf.text(
        `Monthly Uptime Report: ${month}`,
        imgWidth / 2,
        18,
        { align: 'center' }
      );

      pdf.addImage(pageData, 'PNG', 0, 25, imgWidth, pageHeight - 35);
    } else {
      // Other pages
      pdf.addImage(pageData, 'PNG', 0, 0, imgWidth, pageHeight);
    }

    // Add "Report Printed on" at bottom-right of every page
    pdf.setFontSize(8);
    pdf.setTextColor(120);
    pdf.text(printedOn, imgWidth - 10, pageHeight - 5, { align: 'right' });

    position += canvasPerPageHeight;
    pageCount++;
  }

  pdf.save(`monthly_uptime_${month}.pdf`);
};


  // Prepare table rows from monthlyData (excluding Total)
  const dates = monthlyData ? Object.keys(monthlyData).filter(key => key !== 'Total') : [];
  // Extract machines from first day (assuming all days have same keys)
  const machines = dates.length > 0 ? Object.keys(monthlyData[dates[0]]) : [];

  // For chart: x-axis = dates, y-axis = uptime for each machine
  // We'll plot bar chart per machine per date (stacked)
  const barData = {
    labels: dates,
    datasets: machines.map((machine, idx) => ({
      label: machine,
      data: dates.map(date => monthlyData[date][machine]),
      backgroundColor: `hsl(${(idx * 60) % 360}, 70%, 50%)`,
    })),
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      tooltip: { mode: 'index', intersect: false },
    },
    scales: {
      x: { stacked: true },
      y: { stacked: true, beginAtZero: true },
    },
  };

  return (
    <div >
       <div><PageHeader title="Monthwise Summary" /></div> 
      <h2>Monthly Uptime Report</h2>
      <div style={{ marginBottom: 20 }}>
        <label>
          Select Month:{' '}
          <input
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
            style={{ padding: 5, fontSize: 16 }}
          />
        </label>
        <button
          onClick={fetchData}
          style={{
            marginLeft: 20,
            padding: '6px 15px',
            fontSize: 14,
            backgroundColor: '#2196F3',
            color: '#fff',
            border: 'none',
            borderRadius: 5,
            cursor: 'pointer',
          }}
        >
          Get Report
        </button>
      </div>

      {loading && <p>Loading data...</p>}

      {monthlyData && (
        <div ref={reportRef} style={{ backgroundColor: 'white', padding: 20 }}>
          <h3 style={{ textAlign: 'center', marginBottom: 20 }}>
            Uptime Data for {month}
          </h3>

          {/* Table */}
          <table border="1" cellPadding="8" cellSpacing="0" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#44940fff', color: 'white' }}>
              <tr>
                <th>Date</th>
                {machines.map(machine => (
                  <th key={machine}>{machine}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dates.map(date => (
                <tr key={date}>
                  <td>{date}</td>
                  {machines.map(machine => (
                    <td key={machine}>{monthlyData[date][machine]}</td>
                  ))}
                </tr>
              ))}
              {/* Total Row */}
              <tr style={{ fontWeight: 'bold', backgroundColor: '#eee' }}>
                <td>Total</td>
                {machines.map(machine => (
                  <td key={machine}>{monthlyData.Total[machine]}</td>
                ))}
              </tr>
            </tbody>
          </table>

          {/* Bar Chart */}
          <div className="no-print" style={{ marginTop: 40 }}>
            <h3>Uptime Bar Chart (Stacked by Machine)</h3>
            <Bar data={barData} options={options} />
          </div>

          {/* Download Button */}
          <button
            className="no-print"
            onClick={downloadPDF}
            style={{
              marginTop: 40,
              padding: '10px 20px',
              fontSize: 16,
              backgroundColor: '#4CAF50',
              color: '#fff',
              border: 'none',
              borderRadius: 5,
              cursor: 'pointer',
            }}
          >
            Download PDF Report
          </button>
        </div>
      )}
    </div>
  );
};

export default UptimeReportByMonth;
