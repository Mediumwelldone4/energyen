import { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart, ComposedChart } from 'recharts'

export function FinancialAnalysis() {
    const [selectedYear, setSelectedYear] = useState('overview')
    const [selectedDashboard, setSelectedDashboard] = useState('balance') // 'balance' or 'profit'
    const [financialData, setFinancialData] = useState(null)
    const [profitData, setProfitData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        Promise.all([
            fetch('/financial-status.json').then(res => res.json()),
            fetch('/profit.json').then(res => res.json())
        ])
            .then(([financial, profit]) => {
                setFinancialData(financial)
                setProfitData(profit)
                setLoading(false)
            })
            .catch(err => {
                console.error('Failed to load financial data:', err)
                setLoading(false)
            })
    }, [])

    if (loading || !financialData || !profitData) {
        return <div className="financial-analysis">Loading...</div>
    }

    // 재무상태표 데이터 추출
    const yearlyData = financialData.에너지엔_재무상태표_통합
    const profitYearlyData = profitData.에너지엔_요약_손익계산서_통합

    // 핵심 재무 지표 계산
    const calculateMetrics = () => {
        return yearlyData.map((year, idx) => {
            const assets = year.재무상태표.자산
            const liabilities = year.재무상태표.부채
            const equity = year.재무상태표.자본
            const profit = profitYearlyData[idx].주요실적

            const totalAssets = assets.자산총계 / 100000000 // 억원 단위
            const totalLiabilities = liabilities.부채총계 / 100000000
            const totalEquity = equity.자본총계 / 100000000
            const netIncome = equity.이익잉여금.당기순이익 / 100000000

            // 손익계산서 데이터
            const revenue = profit.매출액 / 100000000
            const exportRevenue = profit.수출매출 / 100000000
            const costOfSales = profit.매출원가 / 100000000
            const operatingIncome = profit.영업이익 / 100000000
            const grossProfit = revenue - costOfSales

            // 수익성 지표
            const grossMargin = (grossProfit / revenue * 100).toFixed(1)
            const operatingMargin = (operatingIncome / revenue * 100).toFixed(1)
            const netMargin = (netIncome / revenue * 100).toFixed(1)
            const exportRatio = (exportRevenue / revenue * 100).toFixed(1)

            // 유동자산, 비유동자산
            const currentAssets = assets.유동자산.합계 / 100000000
            const nonCurrentAssets = assets.비유동자산.합계 / 100000000

            // 유동부채, 비유동부채
            const currentLiabilities = liabilities.유동부채.합계 / 100000000
            const nonCurrentLiabilities = liabilities.비유동부채.합계 / 100000000

            // 차입금 총계
            const shortTermDebt = (liabilities.유동부채.단기차입금 || 0) / 100000000
            const longTermDebt = ((liabilities.비유동부채.장기차입금 || 0) +
                (liabilities.유동부채.유동성장기차입금 || 0)) / 100000000
            const totalDebt = shortTermDebt + longTermDebt

            // 재무비율 계산
            const debtRatio = (totalLiabilities / totalEquity * 100).toFixed(1)
            const currentRatio = (currentAssets / currentLiabilities * 100).toFixed(1)
            const equityRatio = (totalEquity / totalAssets * 100).toFixed(1)
            const roe = (netIncome / totalEquity * 100).toFixed(1)

            return {
                year: year.연도.replace('년', ''),
                totalAssets: parseFloat(totalAssets.toFixed(1)),
                totalLiabilities: parseFloat(totalLiabilities.toFixed(1)),
                totalEquity: parseFloat(totalEquity.toFixed(1)),
                netIncome: parseFloat(netIncome.toFixed(1)),
                revenue: parseFloat(revenue.toFixed(1)),
                exportRevenue: parseFloat(exportRevenue.toFixed(1)),
                costOfSales: parseFloat(costOfSales.toFixed(1)),
                operatingIncome: parseFloat(operatingIncome.toFixed(1)),
                grossProfit: parseFloat(grossProfit.toFixed(1)),
                grossMargin: parseFloat(grossMargin),
                operatingMargin: parseFloat(operatingMargin),
                netMargin: parseFloat(netMargin),
                exportRatio: parseFloat(exportRatio),
                currentAssets: parseFloat(currentAssets.toFixed(1)),
                nonCurrentAssets: parseFloat(nonCurrentAssets.toFixed(1)),
                currentLiabilities: parseFloat(currentLiabilities.toFixed(1)),
                nonCurrentLiabilities: parseFloat(nonCurrentLiabilities.toFixed(1)),
                totalDebt: parseFloat(totalDebt.toFixed(1)),
                debtRatio: parseFloat(debtRatio),
                currentRatio: parseFloat(currentRatio),
                equityRatio: parseFloat(equityRatio),
                roe: parseFloat(roe)
            }
        })
    }

    const metrics = calculateMetrics()
    const latest = metrics[2]
    const previous = metrics[1]

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="custom-tooltip">
                    <p className="tooltip-label">{label}년</p>
                    {payload.map((entry, index) => (
                        <p key={index} className="tooltip-value" style={{ color: entry.color }}>
                            {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
                            {entry.name.includes('비율') || entry.name.includes('률') || entry.name.includes('ROE') ? '%' : '억원'}
                        </p>
                    ))}
                </div>
            )
        }
        return null
    }

    const ChartInsight = ({ insights }) => (
        <div className="chart-insight">
            <div className="insight-title">💡 시사점</div>
            <ul className="insight-list">
                {insights.map((insight, idx) => (
                    <li key={idx}>{insight}</li>
                ))}
            </ul>
        </div>
    )

    // 재무상태표 대시보드
    const renderBalanceSheetDashboard = () => {
        const assetComposition = metrics.map(m => ({
            year: m.year,
            유동자산: m.currentAssets,
            비유동자산: m.nonCurrentAssets,
            총자산: m.totalAssets
        }))

        const capitalStructure = metrics.map(m => ({
            year: m.year,
            부채: m.totalLiabilities,
            자본: m.totalEquity,
            부채비율: m.debtRatio
        }))

        const liquidity = metrics.map(m => ({
            year: m.year,
            유동자산: m.currentAssets,
            유동부채: m.currentLiabilities,
            유동비율: m.currentRatio
        }))

        const equityTrend = metrics.map(m => ({
            year: m.year,
            자기자본: m.totalEquity,
            자기자본비율: m.equityRatio,
            ROE: m.roe
        }))

        return (
            <>
                {/* Key Metrics */}
                <div className="key-metrics-grid">
                    <div className="metric-card">
                        <div className="metric-card-header">
                            <span className="metric-icon">💼</span>
                            <span className="metric-change up">↗ +{((latest.totalAssets - previous.totalAssets) / previous.totalAssets * 100).toFixed(1)}%</span>
                        </div>
                        <h3 className="metric-title">총자산</h3>
                        <div className="metric-main-value">₩{latest.totalAssets.toFixed(0)}억</div>
                        <p className="metric-description">3년 CAGR {((Math.pow(latest.totalAssets / metrics[0].totalAssets, 1 / 2) - 1) * 100).toFixed(1)}%</p>
                    </div>

                    <div className="metric-card">
                        <div className="metric-card-header">
                            <span className="metric-icon">💰</span>
                            <span className="metric-change up">↗ +{((latest.totalEquity - previous.totalEquity) / previous.totalEquity * 100).toFixed(1)}%</span>
                        </div>
                        <h3 className="metric-title">자기자본</h3>
                        <div className="metric-main-value">₩{latest.totalEquity.toFixed(0)}억</div>
                        <p className="metric-description">자기자본비율 {latest.equityRatio}%</p>
                    </div>

                    <div className="metric-card">
                        <div className="metric-card-header">
                            <span className="metric-icon">📊</span>
                            <span className={`metric-change ${latest.debtRatio < previous.debtRatio ? 'up' : 'down'}`}>
                                {latest.debtRatio < previous.debtRatio ? '↗ 개선' : '↘ 증가'}
                            </span>
                        </div>
                        <h3 className="metric-title">부채비율</h3>
                        <div className="metric-main-value">{latest.debtRatio}%</div>
                        <p className="metric-description">전년 대비 {(latest.debtRatio - previous.debtRatio).toFixed(1)}%p</p>
                    </div>

                    <div className="metric-card">
                        <div className="metric-card-header">
                            <span className="metric-icon">💵</span>
                            <span className="metric-change up">↗ 양호</span>
                        </div>
                        <h3 className="metric-title">유동비율</h3>
                        <div className="metric-main-value">{latest.currentRatio}%</div>
                        <p className="metric-description">단기 지급능력 우수</p>
                    </div>
                </div>

                {/* Charts */}
                <div className="charts-grid">
                    <div className="chart-card">
                        <div className="chart-header">
                            <h3 className="chart-title">💼 자산 구성 추이</h3>
                            <p className="chart-subtitle">유동자산 vs 비유동자산 (단위: 억원)</p>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={300}>
                                <ComposedChart data={assetComposition}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                                    <XAxis dataKey="year" stroke="#94a3b8" />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar dataKey="유동자산" stackId="a" fill="#6366f1" />
                                    <Bar dataKey="비유동자산" stackId="a" fill="#8b5cf6" />
                                    <Line type="monotone" dataKey="총자산" stroke="#10b981" strokeWidth={3} dot={{ r: 6 }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                        <ChartInsight insights={[
                            '총자산 3년간 45.4% 증가 (679억 → 988억)',
                            '유동자산 비중 확대로 유동성 개선'
                        ]} />
                    </div>

                    <div className="chart-card">
                        <div className="chart-header">
                            <h3 className="chart-title">🏦 자본 구조 변화</h3>
                            <p className="chart-subtitle">부채 vs 자본 및 부채비율</p>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={300}>
                                <ComposedChart data={capitalStructure}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                                    <XAxis dataKey="year" stroke="#94a3b8" />
                                    <YAxis yAxisId="left" stroke="#94a3b8" />
                                    <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar yAxisId="left" dataKey="부채" fill="#ef4444" />
                                    <Bar yAxisId="left" dataKey="자본" fill="#10b981" />
                                    <Line yAxisId="right" type="monotone" dataKey="부채비율" stroke="#f59e0b" strokeWidth={3} dot={{ r: 6 }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                        <ChartInsight insights={[
                            '자기자본 지속 증가로 재무 안정성 강화',
                            '부채비율 178.5% 수준으로 관리 가능'
                        ]} />
                    </div>

                    <div className="chart-card">
                        <div className="chart-header">
                            <h3 className="chart-title">💵 유동성 분석</h3>
                            <p className="chart-subtitle">유동자산 vs 유동부채</p>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={300}>
                                <ComposedChart data={liquidity}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                                    <XAxis dataKey="year" stroke="#94a3b8" />
                                    <YAxis yAxisId="left" stroke="#94a3b8" />
                                    <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar yAxisId="left" dataKey="유동자산" fill="#6366f1" />
                                    <Bar yAxisId="left" dataKey="유동부채" fill="#ef4444" />
                                    <Line yAxisId="right" type="monotone" dataKey="유동비율" stroke="#f59e0b" strokeWidth={3} dot={{ r: 6 }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                        <ChartInsight insights={[
                            '유동비율 147.3% 유지로 단기 지급능력 우수',
                            '유동자산 808억으로 안정적 운영자금 확보'
                        ]} />
                    </div>

                    <div className="chart-card">
                        <div className="chart-header">
                            <h3 className="chart-title">📈 자기자본 수익성</h3>
                            <p className="chart-subtitle">자기자본, 자기자본비율, ROE</p>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={300}>
                                <ComposedChart data={equityTrend}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                                    <XAxis dataKey="year" stroke="#94a3b8" />
                                    <YAxis yAxisId="left" stroke="#94a3b8" />
                                    <YAxis yAxisId="right" orientation="right" stroke="#6366f1" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar yAxisId="left" dataKey="자기자본" fill="#10b981" />
                                    <Line yAxisId="right" type="monotone" dataKey="자기자본비율" stroke="#6366f1" strokeWidth={3} dot={{ r: 6 }} />
                                    <Line yAxisId="right" type="monotone" dataKey="ROE" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 6 }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                        <ChartInsight insights={[
                            'ROE 15.0% 달성으로 자본 효율성 우수',
                            '자기자본비율 35.9%로 재무구조 건전'
                        ]} />
                    </div>
                </div>
            </>
        )
    }

    // 손익계산서 대시보드
    const renderProfitLossDashboard = () => {
        const profitTrend = metrics.map(m => ({
            year: m.year,
            매출액: m.revenue,
            매출원가: m.costOfSales,
            매출총이익: m.grossProfit,
            영업이익: m.operatingIncome,
            당기순이익: m.netIncome
        }))

        const profitability = metrics.map(m => ({
            year: m.year,
            매출총이익률: m.grossMargin,
            영업이익률: m.operatingMargin,
            순이익률: m.netMargin
        }))

        const revenueComposition = metrics.map(m => ({
            year: m.year,
            수출매출: m.exportRevenue,
            내수매출: m.revenue - m.exportRevenue,
            총매출: m.revenue
        }))

        const profitGrowth = metrics.map(m => ({
            year: m.year,
            영업이익: m.operatingIncome,
            당기순이익: m.netIncome
        }))

        return (
            <>
                {/* Key Metrics */}
                <div className="key-metrics-grid">
                    <div className="metric-card">
                        <div className="metric-card-header">
                            <span className="metric-icon">💰</span>
                            <span className="metric-change up">↗ +{((latest.revenue - previous.revenue) / previous.revenue * 100).toFixed(1)}%</span>
                        </div>
                        <h3 className="metric-title">매출액</h3>
                        <div className="metric-main-value">₩{latest.revenue.toFixed(0)}억</div>
                        <p className="metric-description">수출비중 {latest.exportRatio}%</p>
                    </div>

                    <div className="metric-card">
                        <div className="metric-card-header">
                            <span className="metric-icon">📈</span>
                            <span className="metric-change up">↗ +{((latest.operatingIncome - previous.operatingIncome) / previous.operatingIncome * 100).toFixed(1)}%</span>
                        </div>
                        <h3 className="metric-title">영업이익</h3>
                        <div className="metric-main-value">₩{latest.operatingIncome.toFixed(0)}억</div>
                        <p className="metric-description">영업이익률 {latest.operatingMargin}%</p>
                    </div>

                    <div className="metric-card">
                        <div className="metric-card-header">
                            <span className="metric-icon">✨</span>
                            <span className="metric-change up">↗ +{((latest.netIncome - previous.netIncome) / previous.netIncome * 100).toFixed(1)}%</span>
                        </div>
                        <h3 className="metric-title">당기순이익</h3>
                        <div className="metric-main-value">₩{latest.netIncome.toFixed(0)}억</div>
                        <p className="metric-description">순이익률 {latest.netMargin}%</p>
                    </div>

                    <div className="metric-card">
                        <div className="metric-card-header">
                            <span className="metric-icon">🎯</span>
                            <span className="metric-change up">↗ 개선</span>
                        </div>
                        <h3 className="metric-title">매출총이익률</h3>
                        <div className="metric-main-value">{latest.grossMargin}%</div>
                        <p className="metric-description">원가율 {(100 - latest.grossMargin).toFixed(1)}%</p>
                    </div>
                </div>

                {/* Charts */}
                <div className="charts-grid">
                    <div className="chart-card chart-card-large">
                        <div className="chart-header">
                            <h3 className="chart-title">💰 손익 추이 분석</h3>
                            <p className="chart-subtitle">매출액, 원가, 이익 구조 (단위: 억원)</p>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={300}>
                                <ComposedChart data={profitTrend}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                                    <XAxis dataKey="year" stroke="#94a3b8" />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar dataKey="매출액" fill="#6366f1" />
                                    <Bar dataKey="매출원가" fill="#ef4444" />
                                    <Line type="monotone" dataKey="매출총이익" stroke="#10b981" strokeWidth={3} dot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="영업이익" stroke="#f59e0b" strokeWidth={3} dot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="당기순이익" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 6 }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                        <ChartInsight insights={[
                            '2024년 매출 회복 및 수익성 대폭 개선',
                            '당기순이익 10배 이상 증가 (5억 → 53억)'
                        ]} />
                    </div>

                    <div className="chart-card">
                        <div className="chart-header">
                            <h3 className="chart-title">📈 수익성 지표</h3>
                            <p className="chart-subtitle">이익률 추이 (단위: %)</p>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={profitability}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                                    <XAxis dataKey="year" stroke="#94a3b8" />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Line type="monotone" dataKey="매출총이익률" stroke="#10b981" strokeWidth={3} dot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="영업이익률" stroke="#f59e0b" strokeWidth={3} dot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="순이익률" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                        <ChartInsight insights={[
                            '영업이익률 2.2% → 5.2% 대폭 개선',
                            '순이익률 8.9% 달성으로 수익성 강화'
                        ]} />
                    </div>

                    <div className="chart-card">
                        <div className="chart-header">
                            <h3 className="chart-title">🌍 매출 구성</h3>
                            <p className="chart-subtitle">수출 vs 내수 매출 (단위: 억원)</p>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={300}>
                                <ComposedChart data={revenueComposition}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                                    <XAxis dataKey="year" stroke="#94a3b8" />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar dataKey="수출매출" stackId="a" fill="#6366f1" />
                                    <Bar dataKey="내수매출" stackId="a" fill="#8b5cf6" />
                                    <Line type="monotone" dataKey="총매출" stroke="#10b981" strokeWidth={3} dot={{ r: 6 }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                        <ChartInsight insights={[
                            '수출 중심 사업구조 (95.5% 수출비중)',
                            '글로벌 시장 경쟁력 확보'
                        ]} />
                    </div>

                    <div className="chart-card">
                        <div className="chart-header">
                            <h3 className="chart-title">💎 이익 성장 추이</h3>
                            <p className="chart-subtitle">영업이익 vs 당기순이익 (단위: 억원)</p>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={profitGrowth}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                                    <XAxis dataKey="year" stroke="#94a3b8" />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar dataKey="영업이익" fill="#f59e0b" />
                                    <Bar dataKey="당기순이익" fill="#8b5cf6" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <ChartInsight insights={[
                            '영업이익 181.8% 증가 (11억 → 31억)',
                            '2023년 실적 부진 극복 및 회복세 전환'
                        ]} />
                    </div>
                </div>
            </>
        )
    }

    return (
        <div className="financial-analysis">
            {/* Header Section */}
            <div className="financial-header">
                <div className="header-content-financial">
                    <h2 className="financial-title">Financial Analysis Dashboard</h2>
                    <p className="financial-subtitle">에너지엔 3개년 재무제표 종합 분석 (2022-2024)</p>
                </div>
                <div className="year-selector">
                    <button
                        className={`year-btn ${selectedDashboard === 'balance' ? 'active' : ''}`}
                        onClick={() => setSelectedDashboard('balance')}
                    >
                        재무상태표
                    </button>
                    <button
                        className={`year-btn ${selectedDashboard === 'profit' ? 'active' : ''}`}
                        onClick={() => setSelectedDashboard('profit')}
                    >
                        손익계산서
                    </button>
                </div>
            </div>

            {selectedDashboard === 'balance' ? renderBalanceSheetDashboard() : renderProfitLossDashboard()}
        </div>
    )
}
