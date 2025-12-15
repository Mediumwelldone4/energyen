import { MapContainer, TileLayer, Marker, Tooltip } from 'react-leaflet'
import { useMemo } from 'react'
import L from 'leaflet'

// Fix default icon issue with Leaflet in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

export function Map({ projects, onCountrySelect }) {

    // Group projects by country
    const groupedProjects = useMemo(() => {
        const groups = {}
        projects.forEach(project => {
            if (!groups[project.country]) {
                groups[project.country] = {
                    ...project,
                    projects: []
                }
            }
            groups[project.country].projects.push(project)
        })
        return Object.values(groups)
    }, [projects])

    const getStatusColor = (status) => {
        if (status.includes("수주")) return "#10b981"
        if (status.includes("입찰")) return "#f59e0b"
        if (status.includes("진행")) return "#6366f1"
        return "#94a3b8"
    }

    return (
        <MapContainer
            center={[30, 10]}
            zoom={2.2}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%', zIndex: 1 }}
            zoomControl={true}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {groupedProjects.map((group) => (
                <Marker
                    key={group.country}
                    position={[group.lat, group.lng]}
                    eventHandlers={{
                        mouseover: () => onCountrySelect && onCountrySelect(group.country),
                        mouseout: () => onCountrySelect && onCountrySelect(null),
                    }}
                >
                    <Tooltip
                        direction="top"
                        offset={[0, -10]}
                        opacity={1}
                        permanent={false}
                    >
                        <div style={{
                            minWidth: '240px',
                            maxWidth: '320px',
                            fontFamily: 'Inter, sans-serif'
                        }}>
                            <div style={{
                                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                padding: '12px 16px',
                                borderRadius: '8px 8px 0 0',
                                marginBottom: '8px'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <span style={{
                                        fontSize: '16px',
                                        fontWeight: '700',
                                        color: 'white'
                                    }}>
                                        {group.country}
                                    </span>
                                    <span style={{
                                        background: 'rgba(255, 255, 255, 0.2)',
                                        padding: '4px 10px',
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: 'white'
                                    }}>
                                        {group.projects.length} Projects
                                    </span>
                                </div>
                            </div>

                            <div style={{
                                maxHeight: '240px',
                                overflowY: 'auto',
                                padding: '0 4px'
                            }}>
                                {group.projects.map((proj, idx) => (
                                    <div
                                        key={proj.id}
                                        style={{
                                            padding: '10px 12px',
                                            background: idx % 2 === 0 ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                                            borderRadius: '6px',
                                            marginBottom: '6px',
                                            borderLeft: `3px solid ${getStatusColor(proj.status)}`
                                        }}
                                    >
                                        <div style={{
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            color: '#f1f5f9',
                                            marginBottom: '6px',
                                            lineHeight: '1.4'
                                        }}>
                                            {proj.project}
                                        </div>
                                        <div style={{
                                            display: 'inline-block',
                                            fontSize: '10px',
                                            fontWeight: '600',
                                            padding: '3px 8px',
                                            borderRadius: '4px',
                                            background: `${getStatusColor(proj.status)}20`,
                                            color: getStatusColor(proj.status),
                                            border: `1px solid ${getStatusColor(proj.status)}40`,
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px'
                                        }}>
                                            {proj.status}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Tooltip>
                </Marker>
            ))}
        </MapContainer>
    )
}
