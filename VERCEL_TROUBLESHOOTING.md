# Vercel 배포 문제 해결 가이드

## 🔧 Vercel 설정 방법

### Option 1: Vercel 대시보드에서 직접 설정 (권장)

1. **Vercel 프로젝트 설정으로 이동**
   - https://vercel.com/dashboard
   - "energyen" 프로젝트 선택
   - "Settings" 클릭

2. **Build & Development Settings 수정**
   ```
   Framework Preset: Vite
   Root Directory: frontend
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

3. **Environment Variables (필요시)**
   - 없음 (현재 프로젝트는 환경 변수 불필요)

4. **Redeploy**
   - "Deployments" 탭으로 이동
   - 최신 배포 선택
   - "..." 메뉴 클릭
   - "Redeploy" 선택

### Option 2: 프로젝트 재배포

1. **Vercel에서 프로젝트 삭제**
   - Settings → General → Delete Project

2. **새로 Import**
   - New Project 클릭
   - energyen 저장소 선택
   - 다음 설정 입력:
     ```
     Framework Preset: Vite
     Root Directory: frontend (중요!)
     Build Command: npm run build
     Output Directory: dist
     ```

### Option 3: Vercel CLI 사용

```bash
# Vercel CLI 설치
npm i -g vercel

# frontend 디렉토리로 이동
cd frontend

# Vercel 로그인
vercel login

# 배포
vercel --prod
```

## 🐛 일반적인 오류 해결

### 오류 1: "Build failed"
**원인**: Root Directory 설정 오류
**해결**: Root Directory를 `frontend`로 설정

### 오류 2: "Module not found"
**원인**: 의존성 설치 실패
**해결**: 
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

### 오류 3: "Output directory not found"
**원인**: Output Directory 설정 오류
**해결**: Output Directory를 `dist`로 설정

## ✅ 올바른 Vercel 설정

```json
{
  "Framework Preset": "Vite",
  "Root Directory": "frontend",
  "Build Command": "npm run build",
  "Output Directory": "dist",
  "Install Command": "npm install"
}
```

## 📞 추가 도움

Vercel 배포 로그를 확인하세요:
1. Vercel 대시보드 → Deployments
2. 실패한 배포 클릭
3. "Building" 섹션의 로그 확인
4. 에러 메시지 복사

에러 메시지를 알려주시면 정확한 해결 방법을 제시해드리겠습니다!
