import React from 'react';

import './PageHeader.css'; // Style file (optional)

const PageHeader = ({ title }) => {
  return (
    <header className="page-header">
      <h1 style={{ color: "#555" , backgroundColor:"#f3ecec" , padding:"15px"}}>
        {title} 
      </h1>
      <img src="/logo.jpeg" alt="Logo" className="logo" />
    </header>
  );
};


export default PageHeader;
