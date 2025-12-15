import { MapContainer, TileLayer, Marker, Tooltip } from 'react-leaflet'
import { useMemo } from 'react'
import L from 'leaflet'

// Fix default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

export function ExhibitionMap({ exhibitions, onCitySelect }) {

    // Group exhibitions by city
    const groupedExhibitions = useMemo(() => {
        const groups = {}
        exhibitions.forEach(exhibition => {
            const key = `${exhibition.city}-${exhibition.country}`
            if (!groups[key]) {
                groups[key] = {
                    ...exhibition,
                    exhibitions: []
                }
            }
            groups[key].exhibitions.push(exhibition)
        })
        return Object.values(groups)
    }, [exhibitions])

    const getCategoryColor = (category) => {
        if (category.includes("전력") || category.includes("전기")) return "#10b981"
        if (category.includes("에너지")) return "#f59e0b"
        if (category.includes("재생")) return "#6366f1"
        return "#94a3b8"
    }

    return (
        <MapContainer
            center={[50, 20]}
            zoom={3}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%', zIndex: 1 }}
            zoomControl={true}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {groupedExhibitions.map((group) => (
                <Marker
                    key={`${group.city}-${group.country}`}
                    position={[group.lat, group.lng]}
                    eventHandlers={{
                        mouseover: () => onCitySelect && onCitySelect(group.city),
                        mouseout: () => onCitySelect && onCitySelect(null),
                    }}
                >
                    <Tooltip
                        direction="top"
                        offset={[0, -10]}
                        opacity={1}
                        permanent={false}
                    >
                        <div style={{
                            minWidth: '260px',
                            maxWidth: '340px',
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
                                    <div>
                                        <div style={{
                                            fontSize: '14px',
                                            fontWeight: '700',
                                            color: 'white',
                                            marginBottom: '2px'
                                        }}>
                                            {group.city}
                                        </div>
                                        <div style={{
                                            fontSize: '11px',
                                            color: 'rgba(255,255,255,0.8)'
                                        }}>
                                            {group.country}
                                        </div>
                                    </div>
                                    <span style={{
                                        background: 'rgba(255, 255, 255, 0.2)',
                                        padding: '4px 10px',
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: 'white'
                                    }}>
                                        {group.exhibitions.length} Events
                                    </span>
                                </div>
                            </div>

                            <div style={{
                                maxHeight: '260px',
                                overflowY: 'auto',
                                padding: '0 4px'
                            }}>
                                {group.exhibitions.map((exh, idx) => (
                                    <div
                                        key={exh.id}
                                        style={{
                                            padding: '10px 12px',
                                            background: idx % 2 === 0 ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                                            borderRadius: '6px',
                                            marginBottom: '6px',
                                            borderLeft: `3px solid ${getCategoryColor(exh.category)}`
                                        }}
                                    >
                                        <div style={{
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            color: '#f1f5f9',
                                            marginBottom: '6px',
                                            lineHeight: '1.4'
                                        }}>
                                            {exh.name}
                                        </div>
                                        <div style={{
                                            fontSize: '11px',
                                            color: '#cbd5e1',
                                            marginBottom: '4px'
                                        }}>
                                            📅 {exh.dates}
                                        </div>
                                        <div style={{
                                            display: 'inline-block',
                                            fontSize: '10px',
                                            fontWeight: '600',
                                            padding: '3px 8px',
                                            borderRadius: '4px',
                                            background: `${getCategoryColor(exh.category)}20`,
                                            color: getCategoryColor(exh.category),
                                            border: `1px solid ${getCategoryColor(exh.category)}40`,
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px'
                                        }}>
                                            {exh.category}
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
