import { useState, useEffect } from 'react'

export function NCRAnalysis() {
    const [ncrData, setNcrData] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const [selectedNCR, setSelectedNCR] = useState(null)
    const itemsPerPage = 10

    useEffect(() => {
        fetch('/ncr.json')
            .then(res => res.json())
            .then(data => {
                setNcrData(data)
                setLoading(false)
            })
            .catch(err => {
                console.error('Failed to load NCR data:', err)
                setLoading(false)
            })
    }, [])

    if (loading) {
        return <div className="ncr-analysis">Loading...</div>
    }

    // 검색 필터링
    const filteredData = ncrData.filter(item => {
        const searchLower = searchTerm.toLowerCase()
        return (
            (item['고객사'] && item['고객사'].toLowerCase().includes(searchLower)) ||
            (item['품명'] && item['품명'].toLowerCase().includes(searchLower)) ||
            (item['Issue사항'] && item['Issue사항'].toLowerCase().includes(searchLower)) ||
            (item['담당자'] && item['담당자'].toLowerCase().includes(searchLower)) ||
            (item['Status'] && item['Status'].toLowerCase().includes(searchLower)) ||
            (item['고객요구서'] && item['고객요구서'].toLowerCase().includes(searchLower))
        )
    })

    // 페이지네이션
    const totalPages = Math.ceil(filteredData.length / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const currentData = filteredData.slice(startIndex, endIndex)

    // 페이지 변경 시 스크롤 맨 위로
    const handlePageChange = (page) => {
        setCurrentPage(page)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    // 상태별 통계
    const statusStats = ncrData.reduce((acc, item) => {
        const status = item['현황'] || '미분류'
        acc[status] = (acc[status] || 0) + 1
        return acc
    }, {})

    // 고객사별 통계
    const customerStats = ncrData.reduce((acc, item) => {
        const customer = item['고객사'] || '미분류'
        acc[customer] = (acc[customer] || 0) + 1
        return acc
    }, {})
    const topCustomers = Object.entries(customerStats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)

    // 상세보기 모달 열기
    const openDetailModal = (item) => {
        setSelectedNCR(item)
    }

    // 상세보기 모달 닫기
    const closeDetailModal = () => {
        setSelectedNCR(null)
    }

    return (
        <div className="ncr-analysis">
            {/* Header */}
            <div className="ncr-header">
                <div className="header-content-ncr">
                    <h2 className="ncr-title">NCR Analysis Dashboard</h2>
                    <p className="ncr-subtitle">고객 요구사항 관리 시스템 - 총 {ncrData.length}건</p>
                </div>
            </div>

            {/* Dashboard Cards */}
            <div className="ncr-dashboard-grid">
                <div className="ncr-dashboard-card">
                    <div className="dashboard-card-icon">📋</div>
                    <div className="dashboard-card-content">
                        <h3 className="dashboard-card-title">전체 NCR</h3>
                        <div className="dashboard-card-value">{ncrData.length}</div>
                        <p className="dashboard-card-subtitle">Total Cases</p>
                    </div>
                </div>

                <div className="ncr-dashboard-card">
                    <div className="dashboard-card-icon">✅</div>
                    <div className="dashboard-card-content">
                        <h3 className="dashboard-card-title">종결</h3>
                        <div className="dashboard-card-value">{statusStats['종결'] || 0}</div>
                        <p className="dashboard-card-subtitle">{((statusStats['종결'] || 0) / ncrData.length * 100).toFixed(1)}% Closed</p>
                    </div>
                </div>

                <div className="ncr-dashboard-card">
                    <div className="dashboard-card-icon">🔄</div>
                    <div className="dashboard-card-content">
                        <h3 className="dashboard-card-title">진행중</h3>
                        <div className="dashboard-card-value">{statusStats['진행중'] || 0}</div>
                        <p className="dashboard-card-subtitle">{((statusStats['진행중'] || 0) / ncrData.length * 100).toFixed(1)}% In Progress</p>
                    </div>
                </div>

                <div className="ncr-dashboard-card">
                    <div className="dashboard-card-icon">🏢</div>
                    <div className="dashboard-card-content">
                        <h3 className="dashboard-card-title">주요 고객사</h3>
                        <div className="dashboard-card-value">{Object.keys(customerStats).length}</div>
                        <p className="dashboard-card-subtitle">Top: {topCustomers[0]?.[0] || 'N/A'}</p>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="ncr-search-section">
                <div className="search-container">
                    <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        className="search-input"
                        placeholder="고객사, 품명, Issue, 담당자, Status, 고객요구서로 검색..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value)
                            setCurrentPage(1)
                        }}
                    />
                    {searchTerm && (
                        <button className="search-clear" onClick={() => setSearchTerm('')}>
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
                <div className="search-results-info">
                    {searchTerm && (
                        <span className="results-count">
                            {filteredData.length}개 결과 찾음
                        </span>
                    )}
                </div>
            </div>

            {/* NCR Table */}
            <div className="ncr-table-section">
                <div className="table-header">
                    <h3 className="table-title">NCR List</h3>
                    <div className="pagination-info">
                        {startIndex + 1}-{Math.min(endIndex, filteredData.length)} / {filteredData.length}
                    </div>
                </div>

                <div className="table-container">
                    <table className="ncr-table">
                        <thead>
                            <tr>
                                <th>No.</th>
                                <th>현황</th>
                                <th>고객사</th>
                                <th>품명</th>
                                <th>접수일</th>
                                <th>Issue사항</th>
                                <th>담당자</th>
                                <th>Status</th>
                                <th>상세보기</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentData.map((item, idx) => (
                                <tr key={idx} className="table-row">
                                    <td className="td-center">{item['No.']}</td>
                                    <td className="td-center">
                                        <span className={`status-badge status-${item['현황']}`}>
                                            {item['현황'] || '-'}
                                        </span>
                                    </td>
                                    <td className="td-customer">{item['고객사'] || '-'}</td>
                                    <td className="td-product">{item['품명'] || '-'}</td>
                                    <td className="td-center">{item['접수일'] ? new Date(item['접수일']).toLocaleDateString('ko-KR') : '-'}</td>
                                    <td className="td-issue">{item['Issue사항'] || '-'}</td>
                                    <td className="td-center">{item['담당자'] || '-'}</td>
                                    <td className="td-center">
                                        <span className={`status-tag ${item['Status'] === 'Complete' ? 'complete' : 'progress'}`}>
                                            {item['Status'] || '-'}
                                        </span>
                                    </td>
                                    <td className="td-center">
                                        <button className="detail-btn" onClick={() => openDetailModal(item)}>
                                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                            상세
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="pagination">
                    <button
                        className="pagination-btn"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        이전
                    </button>

                    <div className="pagination-numbers">
                        {[...Array(totalPages)].map((_, idx) => {
                            const page = idx + 1
                            if (
                                page === 1 ||
                                page === totalPages ||
                                (page >= currentPage - 1 && page <= currentPage + 1)
                            ) {
                                return (
                                    <button
                                        key={page}
                                        className={`pagination-number ${currentPage === page ? 'active' : ''}`}
                                        onClick={() => handlePageChange(page)}
                                    >
                                        {page}
                                    </button>
                                )
                            } else if (page === currentPage - 2 || page === currentPage + 2) {
                                return <span key={page} className="pagination-ellipsis">...</span>
                            }
                            return null
                        })}
                    </div>

                    <button
                        className="pagination-btn"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                    >
                        다음
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Detail Modal */}
            {selectedNCR && (
                <div className="modal-overlay" onClick={closeDetailModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                NCR 상세 정보 - No.{selectedNCR['No.']}
                            </h2>
                            <button className="modal-close" onClick={closeDetailModal}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="detail-grid">
                                <div className="detail-item">
                                    <label>현황</label>
                                    <span className={`status-badge status-${selectedNCR['현황']}`}>
                                        {selectedNCR['현황'] || '-'}
                                    </span>
                                </div>

                                <div className="detail-item">
                                    <label>고객요구서</label>
                                    <span>{selectedNCR['고객요구서'] || '-'}</span>
                                </div>

                                <div className="detail-item">
                                    <label>MO</label>
                                    <span>{selectedNCR['MO'] || '-'}</span>
                                </div>

                                <div className="detail-item">
                                    <label>고객사</label>
                                    <span className="highlight">{selectedNCR['고객사'] || '-'}</span>
                                </div>

                                <div className="detail-item">
                                    <label>품명</label>
                                    <span>{selectedNCR['품명'] || '-'}</span>
                                </div>

                                <div className="detail-item">
                                    <label>접수일</label>
                                    <span>{selectedNCR['접수일'] ? new Date(selectedNCR['접수일']).toLocaleDateString('ko-KR') : '-'}</span>
                                </div>

                                <div className="detail-item">
                                    <label>종결일</label>
                                    <span>{selectedNCR['종결일'] || '-'}</span>
                                </div>

                                <div className="detail-item">
                                    <label>담당자</label>
                                    <span>{selectedNCR['담당자'] || '-'}</span>
                                </div>

                                <div className="detail-item full-width">
                                    <label>Issue 사항</label>
                                    <div className="detail-text">{selectedNCR['Issue사항'] || '-'}</div>
                                </div>

                                <div className="detail-item full-width">
                                    <label>고객 요구사항</label>
                                    <div className="detail-text">{selectedNCR['고객요구사항'] || '-'}</div>
                                </div>

                                <div className="detail-item full-width">
                                    <label>진행 방안</label>
                                    <div className="detail-text">{selectedNCR['진행방안'] || '-'}</div>
                                </div>

                                <div className="detail-item full-width">
                                    <label>현황 상세</label>
                                    <div className="detail-text">{selectedNCR['현황.1'] || '-'}</div>
                                </div>

                                <div className="detail-item">
                                    <label>Due Date</label>
                                    <span>{selectedNCR['Due Date'] ? new Date(selectedNCR['Due Date']).toLocaleDateString('ko-KR') : '-'}</span>
                                </div>

                                <div className="detail-item">
                                    <label>Status</label>
                                    <span className={`status-tag ${selectedNCR['Status'] === 'Complete' ? 'complete' : 'progress'}`}>
                                        {selectedNCR['Status'] || '-'}
                                    </span>
                                </div>

                                <div className="detail-item">
                                    <label>고객 대응</label>
                                    <span>{selectedNCR['고객대응'] || '-'}</span>
                                </div>

                                <div className="detail-item">
                                    <label>발생 부서</label>
                                    <span>{selectedNCR['발생부서'] || '-'}</span>
                                </div>

                                {selectedNCR['Remark'] && (
                                    <div className="detail-item full-width">
                                        <label>Remark</label>
                                        <div className="detail-text remark">{selectedNCR['Remark']}</div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="modal-btn-close" onClick={closeDetailModal}>
                                닫기
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
