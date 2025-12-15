import { useState, useEffect } from 'react'
import { Map } from './components/Map'
import { ExhibitionMap } from './components/ExhibitionMap'
import { FinancialAnalysis } from './components/FinancialAnalysis'
import { NCRAnalysis } from './components/NCRAnalysis'
import { NCRAIAnalysis } from './components/NCRAIAnalysis'
import { Sidebar } from './components/Sidebar'

function App() {
  const [projects, setProjects] = useState([])
  const [exhibitions, setExhibitions] = useState([])
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [selectedCity, setSelectedCity] = useState(null)
  const [currentPage, setCurrentPage] = useState('projects')

  useEffect(() => {
    fetch('/projects.json')
      .then(res => res.json())
      .then(data => setProjects(data))
      .catch(err => console.error(err))

    fetch('/exhibitions.json')
      .then(res => res.json())
      .then(data => setExhibitions(data))
      .catch(err => console.error(err))
  }, [])

  // Group projects by country
  const projectsByCountry = projects.reduce((acc, project) => {
    if (!acc[project.country]) {
      acc[project.country] = []
    }
    acc[project.country].push(project)
    return acc
  }, {})

  // Group exhibitions by country
  const exhibitionsByCountry = exhibitions.reduce((acc, exhibition) => {
    if (!acc[exhibition.country]) {
      acc[exhibition.country] = []
    }
    acc[exhibition.country].push(exhibition)
    return acc
  }, {})

  const getStatusStyle = (status) => {
    if (status.includes("수주")) return "status-won"
    if (status.includes("입찰")) return "status-bid"
    if (status.includes("진행")) return "status-progress"
    return "status-default"
  }

  const getCategoryStyle = (category) => {
    if (category.includes("전력") || category.includes("전기")) return "status-won"
    if (category.includes("에너지")) return "status-bid"
    if (category.includes("재생")) return "status-progress"
    return "status-default"
  }

  const renderContent = () => {
    switch (currentPage) {
      case 'projects':
        return (
          <>
            {/* Map Section */}
            <section className="map-section">
              <div className="section-header">
                <h2 className="section-title">
                  <span className="title-icon">📍</span>
                  Global Distribution
                </h2>
              </div>
              <div className="map-container-wrapper">
                <Map projects={projects} onCountrySelect={setSelectedCountry} />
              </div>
            </section>

            {/* Projects Grid */}
            <section className="projects-section">
              <div className="section-header">
                <h2 className="section-title">
                  <span className="title-icon">📊</span>
                  Projects by Country
                </h2>
                <div className="view-controls">
                  <button className="view-btn active">Grid</button>
                  <button className="view-btn">List</button>
                </div>
              </div>

              <div className="projects-grid">
                {Object.entries(projectsByCountry).map(([country, countryProjects], idx) => (
                  <article
                    key={country}
                    className={`country-card ${selectedCountry === country ? 'highlighted' : ''}`}
                    style={{ animationDelay: `${idx * 0.05}s` }}
                    onMouseEnter={() => setSelectedCountry(country)}
                    onMouseLeave={() => setSelectedCountry(null)}
                  >
                    <div className="card-glow"></div>

                    <div className="card-header">
                      <div className="country-info">
                        <span className="country-flag">🏳️</span>
                        <h3 className="country-name">{country}</h3>
                      </div>
                      <div className="project-count-badge">
                        {countryProjects.length}
                      </div>
                    </div>

                    <div className="card-body">
                      {countryProjects.map((project, pIdx) => (
                        <div key={project.id} className="project-item" style={{ animationDelay: `${pIdx * 0.1}s` }}>
                          <div className="project-header">
                            <div className="project-number">#{pIdx + 1}</div>
                            <span className={`status-badge ${getStatusStyle(project.status)}`}>
                              {project.status}
                            </span>
                          </div>
                          <h4 className="project-name">{project.project}</h4>
                          <div className="project-meta">
                            <span className="meta-item">
                              <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              {country}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="card-footer">
                      <button className="details-btn">
                        View Details
                        <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )

      case 'exhibitions':
        return (
          <>
            {/* Map Section */}
            <section className="map-section">
              <div className="section-header">
                <h2 className="section-title">
                  <span className="title-icon">🗺️</span>
                  Exhibition Locations
                </h2>
              </div>
              <div className="map-container-wrapper">
                <ExhibitionMap exhibitions={exhibitions} onCitySelect={setSelectedCity} />
              </div>
            </section>

            {/* Exhibitions Grid */}
            <section className="projects-section">
              <div className="section-header">
                <h2 className="section-title">
                  <span className="title-icon">🎪</span>
                  Exhibitions by Country
                </h2>
                <div className="view-controls">
                  <button className="view-btn active">Grid</button>
                  <button className="view-btn">List</button>
                </div>
              </div>

              <div className="projects-grid">
                {Object.entries(exhibitionsByCountry).map(([country, countryExhibitions], idx) => (
                  <article
                    key={country}
                    className={`country-card ${selectedCity === countryExhibitions[0]?.city ? 'highlighted' : ''}`}
                    style={{ animationDelay: `${idx * 0.05}s` }}
                    onMouseEnter={() => setSelectedCity(countryExhibitions[0]?.city)}
                    onMouseLeave={() => setSelectedCity(null)}
                  >
                    <div className="card-glow"></div>

                    <div className="card-header">
                      <div className="country-info">
                        <span className="country-flag">🎪</span>
                        <h3 className="country-name">{country}</h3>
                      </div>
                      <div className="project-count-badge">
                        {countryExhibitions.length}
                      </div>
                    </div>

                    <div className="card-body">
                      {countryExhibitions.map((exhibition, eIdx) => (
                        <div key={exhibition.id} className="project-item" style={{ animationDelay: `${eIdx * 0.1}s` }}>
                          <div className="project-header">
                            <div className="project-number">#{eIdx + 1}</div>
                            <span className={`status-badge ${getCategoryStyle(exhibition.category)}`}>
                              {exhibition.category}
                            </span>
                          </div>
                          <h4 className="project-name">{exhibition.name}</h4>
                          <div className="project-meta">
                            <span className="meta-item">
                              <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {exhibition.dates}
                            </span>
                            <span className="meta-item">
                              <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              {exhibition.city}
                            </span>
                          </div>
                          <p className="exhibition-description">{exhibition.description}</p>
                        </div>
                      ))}
                    </div>

                    <div className="card-footer">
                      <button className="details-btn">
                        View Details
                        <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )

      case 'financial':
        return <FinancialAnalysis />

      case 'analytics':
        return <NCRAnalysis />

      case 'reports':
        return <NCRAIAnalysis />

      case 'settings':
        return (
          <div className="placeholder-page">
            <div className="placeholder-icon">⚙️</div>
            <h2 className="placeholder-title">Settings</h2>
            <p className="placeholder-text">Coming Soon</p>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="app-container">
      {/* Animated Background */}
      <div className="animated-bg">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      {/* Sidebar Navigation */}
      <Sidebar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        projectCount={projects.length}
        exhibitionCount={exhibitions.length}
      />

      {/* Main Content Area */}
      <div className="main-wrapper">
        {/* Header */}
        <header className="app-header">
          <div className="header-content">
            <div className="header-left">
              <div className="logo-container">
                <div className="logo-icon">🌍</div>
                <div>
                  <h1 className="app-title">
                    {currentPage === 'projects' ? 'Global Plant Projects' :
                      currentPage === 'exhibitions' ? 'Global Exhibitions' :
                        'Dashboard'}
                  </h1>
                  <p className="app-subtitle">Real-time Project Dashboard</p>
                </div>
              </div>
            </div>
            <div className="header-right">
              {currentPage === 'projects' && (
                <>
                  <div className="stats-pill">
                    <span className="stats-number">{projects.length}</span>
                    <span className="stats-label">Active Projects</span>
                  </div>
                  <div className="stats-pill">
                    <span className="stats-number">{Object.keys(projectsByCountry).length}</span>
                    <span className="stats-label">Countries</span>
                  </div>
                </>
              )}
              {currentPage === 'exhibitions' && (
                <>
                  <div className="stats-pill">
                    <span className="stats-number">{exhibitions.length}</span>
                    <span className="stats-label">Exhibitions</span>
                  </div>
                  <div className="stats-pill">
                    <span className="stats-number">{Object.keys(exhibitionsByCountry).length}</span>
                    <span className="stats-label">Countries</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="main-content">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}

export default App
