# EnergyEn Dashboard

에너지엔을 위한 종합 분석 대시보드

## 🌟 주요 기능

### 1. Project Visualization
- 전 세계 프로젝트 위치 지도 시각화
- 프로젝트 상세 정보 표시
- 인터랙티브 마커 및 팝업

### 2. Exhibition Map
- 전시회 위치 지도
- 전시회 정보 및 일정 관리

### 3. Financial Analysis
- **재무상태표 대시보드**: 자산, 부채, 자본 분석
- **손익계산서 대시보드**: 매출, 이익 분석
- 3개년 재무 데이터 시각화 (2022-2024)
- 각 차트별 시사점 제공

### 4. NCR Analysis
- 199건의 NCR 데이터 관리
- 실시간 검색 기능
- 페이지네이션 (10개씩)
- 상세보기 모달
- 상태별 대시보드

### 5. NCR AI Analysis
- ChatGPT API 통합 (GPT-4o)
- NCR 데이터 AI 분석
- 4가지 시각화 차트:
  - Issue 유형 분석
  - 고객사별 현황
  - 반복 문제 분석
  - 품질 개선 현황

## 🛠️ 기술 스택

- **Frontend**: React + Vite
- **Styling**: Tailwind CSS + Custom CSS
- **Charts**: Recharts
- **Maps**: React Leaflet
- **AI**: OpenAI GPT-4o API

## 📦 설치 및 실행

### 로컬 개발 환경

```bash
# 프론트엔드 디렉토리로 이동
cd frontend

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 빌드
npm run build
```

## 🚀 Vercel 배포

### 자동 배포 (권장)

1. GitHub 저장소에 코드 푸시
2. [Vercel](https://vercel.com) 접속 및 로그인
3. "New Project" 클릭
4. GitHub 저장소 연결
5. 프로젝트 설정:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. "Deploy" 클릭

### 수동 배포

```bash
# Vercel CLI 설치
npm i -g vercel

# 프론트엔드 디렉토리에서 배포
cd frontend
vercel
```

## 📁 프로젝트 구조

```
00.Practice/
├── frontend/
│   ├── public/
│   │   ├── ncr.json
│   │   ├── profit.json
│   │   ├── financial-status.json
│   │   ├── projects.json
│   │   └── exhibitions.json
│   ├── src/
│   │   ├── components/
│   │   │   ├── Map.jsx
│   │   │   ├── ExhibitionMap.jsx
│   │   │   ├── FinancialAnalysis.jsx
│   │   │   ├── NCRAnalysis.jsx
│   │   │   ├── NCRAIAnalysis.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── NCR.json
├── Profit.json
└── Financial status.json
```

## 🔑 환경 변수

NCR AI Analysis 기능을 사용하려면 OpenAI API Key가 필요합니다.
사용자가 직접 UI에서 입력하므로 별도의 환경 변수 설정은 불필요합니다.

## 📊 데이터 파일

- `ncr.json`: NCR 데이터 (199건)
- `profit.json`: 손익계산서 데이터
- `financial-status.json`: 재무상태표 데이터
- `projects.json`: 프로젝트 위치 데이터
- `exhibitions.json`: 전시회 데이터

## 🎨 디자인 특징

- 다크 테마
- 글래스모피즘 효과
- 그라데이션 디자인
- 반응형 레이아웃
- 애니메이션 효과

## 📝 라이선스

MIT License

## 👥 개발자

에너지엔 AI 교육 프로젝트

---

Made with ❤️ for EnergyEn
