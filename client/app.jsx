const React = require('react');
const { createRoot } = require('react-dom/client');

const DashboardShell = () => (
  <main className="dashboard">
    <section className="heroCard">
      <p className="eyebrow">IGME Bank</p>
      <h1>Account Dashboard</h1>
      <p>
        This is the landing page placeholder. Authentication is working, and banking
        features will be added here next.
      </p>
    </section>
  </main>
);

const init = () => {
  const root = createRoot(document.getElementById('app'));
  root.render(<DashboardShell />);
};

window.onload = init;