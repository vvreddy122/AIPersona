import React from 'react';

const SimpleArena: React.FC = () => {
  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#2a2a2a',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>
        🎮 Financial Arena
      </h1>
      <div style={{ fontSize: '24px', marginBottom: '40px' }}>
        Four Financial Personas Await You
      </div>
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ 
          backgroundColor: '#4CAF50', 
          padding: '20px', 
          borderRadius: '10px',
          textAlign: 'center',
          minWidth: '200px'
        }}>
          <h3>Saver Sam</h3>
          <p>Conservative & Risk-Averse</p>
        </div>
        <div style={{ 
          backgroundColor: '#2196F3', 
          padding: '20px', 
          borderRadius: '10px',
          textAlign: 'center',
          minWidth: '200px'
        }}>
          <h3>Investor Ivy</h3>
          <p>Growth-Oriented & Strategic</p>
        </div>
        <div style={{ 
          backgroundColor: '#FF9800', 
          padding: '20px', 
          borderRadius: '10px',
          textAlign: 'center',
          minWidth: '200px'
        }}>
          <h3>Planner Priya</h3>
          <p>Analytical & Methodical</p>
        </div>
        <div style={{ 
          backgroundColor: '#9C27B0', 
          padding: '20px', 
          borderRadius: '10px',
          textAlign: 'center',
          minWidth: '200px'
        }}>
          <h3>Over-Analyzer Omar</h3>
          <p>Detail-Obsessed & Cautious</p>
        </div>
      </div>
      <div style={{ marginTop: '40px', fontSize: '18px', textAlign: 'center' }}>
        <p>3D Arena is loading... If you see this, React is working!</p>
        <p>Check browser console for any errors.</p>
      </div>
    </div>
  );
};

export default SimpleArena;

