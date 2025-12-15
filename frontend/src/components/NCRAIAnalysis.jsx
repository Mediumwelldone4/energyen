import { useState, useEffect } from 'react'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'

export function NCRAIAnalysis() {
    const [ncrData, setNcrData] = useState([])
    const [loading, setLoading] = useState(true)
    const [apiKey, setApiKey] = useState('')
    const [question, setQuestion] = useState('')
    const [analyzing, setAnalyzing] = useState(false)
    const [analysis, setAnalysis] = useState(null)
    const [error, setError] = useState(null)
    const [visualizationModal, setVisualizationModal] = useState(null)

    const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6']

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

    const analyzeNCR = async () => {
        if (!apiKey.trim()) {
            setError('API Key를 입력해주세요.')
            return
        }

        if (!question.trim()) {
            setError('질문을 입력해주세요.')
            return
        }

        setAnalyzing(true)
        setError(null)
        setAnalysis(null)

        try {
            const ncrSummary = {
                총_건수: ncrData.length,
                상태별_통계: ncrData.reduce((acc, item) => {
                    const status = item['현황'] || '미분류'
                    acc[status] = (acc[status] || 0) + 1
                    return acc
                }, {}),
                고객사별_통계: Object.entries(
                    ncrData.reduce((acc, item) => {
                        const customer = item['고객사'] || '미분류'
                        acc[customer] = (acc[customer] || 0) + 1
                        return acc
                    }, {})
                ).sort((a, b) => b[1] - a[1]).slice(0, 10),
                주요_Issue: ncrData.slice(0, 50).map(item => ({
                    고객사: item['고객사'],
                    품명: item['품명'],
                    Issue: item['Issue사항'],
                    현황: item['현황']
                }))
            }

            console.log('📊 NCR 데이터 요약:', ncrSummary)
            console.log('💬 사용자 질문:', question)

            const requestBody = {
                model: 'gpt-4o',
                messages: [
                    {
                        role: 'system',
                        content: `당신은 NCR(Non-Conformance Report) 데이터 분석 전문가입니다. 
제공된 NCR 데이터를 분석하여 핵심적인 인사이트를 글머리 기호로 제공해주세요.
답변은 한국어로 작성하고, 명확하고 간결하게 핵심만 전달해주세요.`
                    },
                    {
                        role: 'user',
                        content: `다음은 에너지엔의 NCR 데이터입니다:

${JSON.stringify(ncrSummary, null, 2)}

질문: ${question}

위 데이터를 분석하여 핵심적인 인사이트를 글머리 기호(•)로 제공해주세요.`
                    }
                ],
                temperature: 0.7,
                max_tokens: 1000
            }

            console.log('🚀 API 요청 시작...')

            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify(requestBody)
            })

            console.log('📡 API 응답 상태:', response.status, response.statusText)

            if (!response.ok) {
                const errorData = await response.json()
                console.error('❌ API 에러:', errorData)
                throw new Error(errorData.error?.message || `API 호출 실패 (${response.status})`)
            }

            const data = await response.json()
            console.log('✅ API 응답 데이터:', data)

            const analysisText = data.choices[0].message.content

            console.log('📝 분석 결과:', analysisText)
            setAnalysis(analysisText)
        } catch (err) {
            console.error('💥 에러 발생:', err)
            setError(`${err.message}\n\n브라우저 콘솔(F12)에서 자세한 정보를 확인하세요.`)
        } finally {
            setAnalyzing(false)
        }
    }

    const showVisualization = (type) => {
        let chartData = []
        let insights = []
        let title = ''

        switch (type) {
            case 'issue':
                // Issue 유형 분석
                const issueKeywords = {}
                ncrData.forEach(item => {
                    const issue = item['Issue사항'] || ''
                    const keywords = ['불량', '누락', 'mismatch', '불일치', '파손', '오류', '결함', '변형']
                    keywords.forEach(keyword => {
                        if (issue.includes(keyword)) {
                            issueKeywords[keyword] = (issueKeywords[keyword] || 0) + 1
                        }
                    })
                })
                chartData = Object.entries(issueKeywords)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 8)
                    .map(([name, value]) => ({ name, value }))

                title = '가장 많이 발생한 Issue 유형'
                insights = [
                    `총 ${ncrData.length}건의 NCR 중 주요 Issue 키워드 분석`,
                    `'${chartData[0]?.name}' 관련 Issue가 ${chartData[0]?.value}건으로 가장 많이 발생`,
                    `품질 검수 프로세스 강화 필요`
                ]
                break

            case 'customer':
                // 고객사별 분석
                const customerStats = {}
                ncrData.forEach(item => {
                    const customer = item['고객사'] || '미분류'
                    customerStats[customer] = (customerStats[customer] || 0) + 1
                })
                chartData = Object.entries(customerStats)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 10)
                    .map(([name, value]) => ({ name, value }))

                title = '고객사별 NCR 발생 현황'
                insights = [
                    `${chartData[0]?.name}에서 ${chartData[0]?.value}건으로 가장 많은 NCR 발생`,
                    `상위 5개 고객사가 전체 NCR의 약 ${((chartData.slice(0, 5).reduce((sum, item) => sum + item.value, 0) / ncrData.length) * 100).toFixed(1)}% 차지`,
                    `주요 고객사 대상 품질 관리 집중 필요`
                ]
                break

            case 'repeat':
                // 반복 문제 분석 (품명별)
                const productStats = {}
                ncrData.forEach(item => {
                    const product = item['품명'] || '미분류'
                    productStats[product] = (productStats[product] || 0) + 1
                })
                chartData = Object.entries(productStats)
                    .filter(([_, count]) => count >= 2)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 10)
                    .map(([name, value]) => ({ name, value }))

                title = '반복 발생 제품 분석'
                insights = [
                    `${chartData.length}개 제품에서 반복적인 NCR 발생`,
                    `${chartData[0]?.name}에서 ${chartData[0]?.value}회 반복 발생`,
                    `반복 발생 제품에 대한 근본 원인 분석 및 개선 필요`
                ]
                break

            case 'action':
                // 품질 개선 액션 (상태별 + 고객사별)
                const statusData = ncrData.reduce((acc, item) => {
                    const status = item['현황'] || '미분류'
                    acc[status] = (acc[status] || 0) + 1
                    return acc
                }, {})
                chartData = Object.entries(statusData).map(([name, value]) => ({ name, value }))

                title = '품질 개선 현황 분석'
                insights = [
                    `전체 ${ncrData.length}건 중 ${statusData['종결'] || 0}건 종결 (${((statusData['종결'] || 0) / ncrData.length * 100).toFixed(1)}%)`,
                    `${statusData['진행중'] || 0}건 진행중 - 신속한 처리 필요`,
                    `평균 처리율 향상을 위한 프로세스 개선 필요`
                ]
                break
        }

        setVisualizationModal({ type, chartData, insights, title })
    }

    if (loading) {
        return <div className="ncr-ai-analysis">Loading...</div>
    }

    return (
        <div className="ncr-ai-analysis">
            {/* Header */}
            <div className="ai-header">
                <div className="header-content-ai">
                    <h2 className="ai-title">🤖 NCR AI Analysis</h2>
                    <p className="ai-subtitle">ChatGPT를 활용한 NCR 데이터 인사이트 분석</p>
                </div>
            </div>

            {/* Data Summary */}
            <div className="data-summary-section">
                <h3 className="section-title">📊 데이터 개요</h3>
                <div className="summary-grid">
                    <div className="summary-item">
                        <span className="summary-label">총 NCR 건수</span>
                        <span className="summary-value">{ncrData.length}건</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">종결</span>
                        <span className="summary-value success">
                            {ncrData.filter(item => item['현황'] === '종결').length}건
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">진행중</span>
                        <span className="summary-value warning">
                            {ncrData.filter(item => item['현황'] === '진행중').length}건
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">고객사 수</span>
                        <span className="summary-value">
                            {new Set(ncrData.map(item => item['고객사']).filter(Boolean)).size}개
                        </span>
                    </div>
                </div>
            </div>

            {/* API Key Input */}
            <div className="api-key-section">
                <h3 className="section-title">🔑 ChatGPT API 설정</h3>
                <div className="input-group">
                    <label htmlFor="api-key">OpenAI API Key</label>
                    <input
                        id="api-key"
                        type="password"
                        className="api-key-input"
                        placeholder="sk-..."
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                    />
                    <p className="input-hint">
                        💡 API Key는 <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer">OpenAI Platform</a>에서 발급받을 수 있습니다.
                    </p>
                </div>
            </div>

            {/* Question Input */}
            <div className="question-section">
                <h3 className="section-title">💬 AI에게 질문하기</h3>
                <div className="input-group">
                    <label htmlFor="question">질문</label>
                    <textarea
                        id="question"
                        className="question-input"
                        placeholder="예시:
• 가장 많이 발생한 Issue 유형은 무엇인가요?
• 어느 고객사에서 요청이 가장 많았나요?
• 주요 개선 포인트는 무엇인가요?
• 반복적으로 발생하는 문제는 무엇인가요?"
                        rows={6}
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                    />
                </div>

                <button
                    className="analyze-btn"
                    onClick={analyzeNCR}
                    disabled={analyzing || !apiKey.trim() || !question.trim()}
                >
                    {analyzing ? (
                        <>
                            <svg className="spinner" viewBox="0 0 24 24">
                                <circle className="spinner-circle" cx="12" cy="12" r="10" />
                            </svg>
                            분석 중...
                        </>
                    ) : (
                        <>
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            AI 분석 시작
                        </>
                    )}
                </button>
            </div>

            {/* Error Display */}
            {error && (
                <div className="error-message">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{error}</span>
                </div>
            )}

            {/* Analysis Result */}
            {analysis && (
                <div className="analysis-result">
                    <div className="result-header">
                        <h3 className="section-title">✨ AI 분석 결과</h3>
                        <button className="copy-btn" onClick={() => navigator.clipboard.writeText(analysis)}>
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            복사
                        </button>
                    </div>
                    <div className="result-content">
                        {analysis.split('\n').map((line, idx) => (
                            <p key={idx} className="result-line">
                                {line}
                            </p>
                        ))}
                    </div>
                </div>
            )}

            {/* Sample Questions with Visualization */}
            <div className="sample-questions">
                <h3 className="section-title">💡 추천 질문 (클릭 시 시각화)</h3>
                <div className="questions-grid">
                    <button
                        className="sample-question-btn"
                        onClick={() => showVisualization('issue')}
                    >
                        📊 가장 많이 발생한 Issue 유형 분석
                    </button>
                    <button
                        className="sample-question-btn"
                        onClick={() => showVisualization('customer')}
                    >
                        🏢 고객사별 NCR 발생 현황
                    </button>
                    <button
                        className="sample-question-btn"
                        onClick={() => showVisualization('repeat')}
                    >
                        🔄 반복 문제 및 개선 방안
                    </button>
                    <button
                        className="sample-question-btn"
                        onClick={() => showVisualization('action')}
                    >
                        ✅ 품질 개선 액션 아이템
                    </button>
                </div>
            </div>

            {/* Visualization Modal */}
            {visualizationModal && (
                <div className="modal-overlay" onClick={() => setVisualizationModal(null)}>
                    <div className="modal-content visualization-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">{visualizationModal.title}</h2>
                            <button className="modal-close" onClick={() => setVisualizationModal(null)}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="visualization-container">
                                <ResponsiveContainer width="100%" height={400}>
                                    {visualizationModal.type === 'action' ? (
                                        <PieChart>
                                            <Pie
                                                data={visualizationModal.chartData}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                                outerRadius={120}
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {visualizationModal.chartData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    ) : (
                                        <BarChart data={visualizationModal.chartData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                                            <XAxis dataKey="name" stroke="#94a3b8" angle={-45} textAnchor="end" height={100} />
                                            <YAxis stroke="#94a3b8" />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="value" fill="#6366f1" name="발생 건수" />
                                        </BarChart>
                                    )}
                                </ResponsiveContainer>
                            </div>

                            <div className="chart-insight">
                                <div className="insight-title">💡 시사점</div>
                                <ul className="insight-list">
                                    {visualizationModal.insights.map((insight, idx) => (
                                        <li key={idx}>{insight}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
