# 🚀 Vercel 배포 가이드

## 📋 사전 준비

### 1. GitHub 계정 준비
- GitHub 계정이 없다면 https://github.com 에서 가입

### 2. Vercel 계정 준비
- Vercel 계정이 없다면 https://vercel.com 에서 GitHub 계정으로 가입

## 🔧 배포 단계

### Step 1: GitHub 저장소 생성

1. **GitHub에 로그인**
2. **New Repository 클릭**
3. **저장소 정보 입력:**
   - Repository name: `energyen-dashboard`
   - Description: `EnergyEn 종합 분석 대시보드`
   - Public 또는 Private 선택
   - **Initialize this repository with a README 체크 해제**
4. **Create repository 클릭**

### Step 2: 로컬 Git 초기화 및 푸시

터미널에서 다음 명령어 실행:

```bash
# Practice 폴더로 이동
cd "/Users/stefanjohn/Library/CloudStorage/OneDrive-NICONCompany/2025 닉온컴퍼니/01.국내사업/03.에너지엔/06.AI 2차 교육_15DEC/00.Practice"

# Git 초기화
git init

# 모든 파일 추가
git add .

# 첫 커밋
git commit -m "Initial commit: EnergyEn Dashboard"

# GitHub 저장소 연결 (YOUR_USERNAME을 본인의 GitHub 사용자명으로 변경)
git remote add origin https://github.com/YOUR_USERNAME/energyen-dashboard.git

# 메인 브랜치로 변경
git branch -M main

# GitHub에 푸시
git push -u origin main
```

### Step 3: Vercel 배포

#### 방법 A: Vercel 웹사이트 (권장)

1. **https://vercel.com 접속 및 로그인**

2. **"New Project" 클릭**

3. **"Import Git Repository" 섹션에서:**
   - GitHub 저장소 연결 (처음이라면 권한 승인)
   - `energyen-dashboard` 저장소 선택
   - "Import" 클릭

4. **프로젝트 설정:**
   ```
   Framework Preset: Vite
   Root Directory: frontend
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

5. **"Deploy" 클릭**

6. **배포 완료!**
   - 몇 분 후 배포 완료
   - Vercel이 자동으로 URL 생성 (예: `energyen-dashboard.vercel.app`)

#### 방법 B: Vercel CLI

```bash
# Vercel CLI 설치
npm i -g vercel

# 프론트엔드 디렉토리로 이동
cd frontend

# Vercel 로그인
vercel login

# 배포
vercel

# 프로덕션 배포
vercel --prod
```

### Step 4: 커스텀 도메인 설정 (선택사항)

1. Vercel 프로젝트 대시보드에서 **"Settings"** 클릭
2. **"Domains"** 탭 선택
3. 원하는 도메인 입력 및 설정

## 🔄 업데이트 배포

코드를 수정한 후:

```bash
# 변경사항 추가
git add .

# 커밋
git commit -m "Update: 설명"

# 푸시
git push
```

**Vercel이 자동으로 새 버전을 배포합니다!**

## ✅ 배포 확인 사항

### 빌드 성공 확인
- ✅ `npm run build` 로컬에서 성공
- ✅ `frontend/dist` 폴더 생성됨

### 필수 파일 확인
- ✅ `README.md`
- ✅ `vercel.json`
- ✅ `.gitignore`
- ✅ `frontend/package.json`
- ✅ `frontend/vite.config.js`

### 데이터 파일 확인
- ✅ `frontend/public/ncr.json`
- ✅ `frontend/public/profit.json`
- ✅ `frontend/public/financial-status.json`
- ✅ `frontend/public/projects.json`
- ✅ `frontend/public/exhibitions.json`

## 🐛 문제 해결

### 빌드 실패 시
```bash
# 의존성 재설치
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Git 푸시 실패 시
```bash
# 원격 저장소 확인
git remote -v

# 원격 저장소 재설정
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/energyen-dashboard.git
git push -u origin main
```

### Vercel 배포 실패 시
- Vercel 대시보드에서 "Deployments" 탭의 로그 확인
- Root Directory가 `frontend`로 설정되었는지 확인
- Build Command가 `npm run build`인지 확인

## 📞 지원

문제가 발생하면:
1. Vercel 대시보드의 배포 로그 확인
2. GitHub Issues에 문제 등록
3. Vercel 문서 참조: https://vercel.com/docs

---

**배포 성공을 기원합니다! 🎉**
